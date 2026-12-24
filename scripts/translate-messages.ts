import fs from "fs";
import path from "path";

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
type JsonObject = { [k: string]: Json };

const ROOT = process.cwd();
const MESSAGES_DIR = path.join(ROOT, "messages");
const EN_FILE = path.join(MESSAGES_DIR, "en.json");

function loadDotEnv() {
  if (process.env.GROQ_API_KEY) return;
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return;
  const text = fs.readFileSync(envPath, "utf8");
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

function flatten(obj: unknown, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return out;
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) Object.assign(out, flatten(v, key));
    else if (typeof v === "string") out[key] = v;
  }
  return out;
}

function getAt(obj: unknown, key: string): unknown {
  return key.split(".").reduce<unknown>((o, p) => (o && typeof o === "object" ? (o as Record<string, unknown>)[p] : undefined), obj);
}

function setAt(obj: JsonObject, key: string, value: string) {
  const parts = key.split(".");
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    const next = cur[p];
    if (!next || typeof next !== "object" || Array.isArray(next)) cur[p] = {};
    cur = cur[p] as JsonObject;
  }
  cur[parts[parts.length - 1]] = value;
}

function parseArgs(argv: string[]) {
  const args = new Set(argv);
  const get = (name: string) => {
    const i = argv.findIndex((a) => a === name || a.startsWith(name + "="));
    if (i === -1) return undefined;
    const v = argv[i];
    if (v.includes("=")) return v.slice(v.indexOf("=") + 1);
    return argv[i + 1];
  };
  return {
    locales: (get("--locales") || "").split(",").map((s) => s.trim()).filter(Boolean),
    includeSame: args.has("--include-same"),
    includeEnglishVariants: args.has("--include-english-variants"),
    dryRun: args.has("--dry-run"),
    model: get("--model") || process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    batchSize: Math.max(1, Number(get("--batch-size") || 40)),
    maxKeys: Math.max(1, Number(get("--max-keys") || 5000)),
  };
}

async function groqTranslate(model: string, locale: string, entries: Record<string, string>) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("Missing GROQ_API_KEY. Set it in .env or environment (do not commit it).");

  const localeName: Record<string, string> = {
    fr: "French", "fr-fr": "French (France)", ar: "Arabic", "ar-sa": "Arabic (Saudi Arabia)",
    "de-de": "German (Germany)", "es-es": "Spanish (Spain)", "it-it": "Italian (Italy)",
    "pt-br": "Portuguese (Brazil)", "ja-jp": "Japanese (Japan)",
    "en-us": "English (US)", "en-gb": "English (UK)", "en-ca": "English (Canada)",
    "en-au": "English (Australia)", "en-in": "English (India)",
  };
  const target = localeName[locale] || locale;

  const system = [
    "You are a precise UI/localization translator.",
    `Translate the JSON values from English to ${target}.`,
    "Rules:",
    "- Return ONLY valid JSON object with the exact same keys.",
    "- Keep placeholders unchanged (e.g. {name}, {year}, {count}, {city}, {country}, {date}).",
    "- Keep brand names/product names/URLs unchanged (UtilityHub, datetimefrom.com).",
    "- Keep punctuation/meaning natural for UI.",
    "- Do not add or remove keys.",
  ].join("\n");

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: JSON.stringify(entries) },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Groq API error ${res.status}: ${text.slice(0,500)}`);
  }
  const data = (await res.json()) as { choices?: { message?: { content?: unknown } }[] };
  const content = data?.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") throw new Error("Groq API returned no content");
  let parsed: unknown;
  try { parsed = JSON.parse(content); } catch { throw new Error("Groq API returned invalid JSON"); }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Groq API returned non-object JSON");
  return parsed as Record<string, string>;
}

async function main() {
  loadDotEnv();
  const opts = parseArgs(process.argv.slice(2));

  if (!fs.existsSync(EN_FILE)) throw new Error(`Missing ${EN_FILE}`);
  const en = JSON.parse(fs.readFileSync(EN_FILE, "utf8"));
  const enFlat = flatten(en);

  const allLocaleFiles = fs.readdirSync(MESSAGES_DIR).filter((f) => f.endsWith(".json")).sort();
  const selected = opts.locales.length
    ? allLocaleFiles.filter((f) => opts.locales.includes(f.replace(/\.json$/, "")))
    : allLocaleFiles;

  let totalUpdated = 0;
  for (const file of selected) {
    const locale = file.replace(/\.json$/, "");
    if (locale === "en") continue;
    if (locale.startsWith("en-") && !opts.includeEnglishVariants) {
      console.log(`[skip] ${locale} (English variant; use --include-english-variants to include)`);
      continue;
    }

    const full = path.join(MESSAGES_DIR, file);
    const json = JSON.parse(fs.readFileSync(full, "utf8"));
    const flat = flatten(json);

    const keys: string[] = [];
    for (const [k, enVal] of Object.entries(enFlat)) {
      const cur = flat[k];
      if (typeof cur !== "string") { keys.push(k); continue; }
      if (opts.includeSame && cur === enVal && enVal.length > 20 && !locale.startsWith("en-")) keys.push(k);
    }

    const limited = keys.slice(0, opts.maxKeys);
    if (limited.length === 0) {
      console.log(`[ok] ${locale}: nothing to translate`);
      continue;
    }

    console.log(`[work] ${locale}: ${limited.length} keys to translate${keys.length > limited.length ? ` (capped at ${opts.maxKeys})` : ""}`);
    let updated = 0;
    for (let i = 0; i < limited.length; i += opts.batchSize) {
      const batchKeys = limited.slice(i, i + opts.batchSize);
      const batch: Record<string, string> = {};
      for (const k of batchKeys) batch[k] = enFlat[k];

      if (opts.dryRun) {
        console.log(`  [dry-run] ${locale} batch ${Math.floor(i / opts.batchSize) + 1}: ${batchKeys.length} keys`);
        continue;
      }

      const out = await groqTranslate(opts.model, locale, batch);
      for (const k of batchKeys) {
        const v = out[k];
        if (typeof v === "string" && v.trim()) {
          setAt(json, k, v);
          updated++;
        } else {
          // fallback: keep existing or use EN (missing-key case only)
          if (getAt(json, k) === undefined) setAt(json, k, enFlat[k]);
        }
      }
      console.log(`  [done] ${locale} ${Math.min(i + opts.batchSize, limited.length)}/${limited.length}`);
    }

    if (!opts.dryRun) {
      fs.writeFileSync(full, JSON.stringify(json, null, 2) + "\n", "utf8");
      console.log(`[saved] ${locale}: updated ${updated} keys`);
      totalUpdated += updated;
    }
  }

  console.log(opts.dryRun ? "[dry-run] complete" : `[complete] total updated keys: ${totalUpdated}`);
}

main().catch((err) => {
  console.error(String(err?.message || err));
  process.exit(1);
});
