import { PrismaClient } from "@prisma/client";
import { readFile, mkdir, writeFile } from "fs/promises";
import { createReadStream, existsSync } from "fs";
import { join } from "path";
import { execSync } from "child_process";
import os from "os";
import readline from "readline";

const prisma = new PrismaClient();

const CITIES_URL = "https://download.geonames.org/export/dump/cities5000.zip";
const ALT_NAMES_URL = "https://download.geonames.org/export/dump/alternateNames.zip";
const TMP_DIR = join(os.tmpdir(), "geonames-import");

const FALLBACK_COUNTRY_NAMES: Record<string, string> = {
  AX: "\u00c5land Islands", BL: "Saint Barth\u00e9lemy", BQ: "Bonaire",
  CW: "Cura\u00e7ao", GF: "French Guiana", GG: "Guernsey", GI: "Gibraltar",
  GL: "Greenland", GP: "Guadeloupe", GT: "Guatemala", GU: "Guam",
  HK: "Hong Kong", IM: "Isle of Man", JE: "Jersey", KP: "North Korea",
  KY: "Cayman Islands", LI: "Liechtenstein", MC: "Monaco", MF: "Saint Martin",
  MO: "Macau", MQ: "Martinique", NC: "New Caledonia", PF: "French Polynesia",
  PM: "Saint Pierre and Miquelon", PR: "Puerto Rico", RE: "R\u00e9union",
  SJ: "Svalbard", SM: "San Marino", SX: "Sint Maarten",
  TF: "French Southern Territories", VA: "Vatican City",
  WF: "Wallis and Futuna", YT: "Mayotte",
};

interface GeoCity {
  geonameId: number;
  name: string;
  asciiName: string;
  countryCode: string;
  admin1Code: string;
  latitude: number;
  longitude: number;
  population: number;
  timezone: string;
}

async function download(url: string, dest: string): Promise<void> {
  console.log(`Downloading ${url}...`);
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`HTTP ${resp.status} for ${url}`);
  const buffer = Buffer.from(await resp.arrayBuffer());
  await writeFile(dest, buffer);
  console.log(`  Saved ${dest} (${(buffer.length / 1024 / 1024).toFixed(1)} MB)`);
}

async function extract(zipPath: string, destDir: string): Promise<void> {
  console.log(`Extracting ${zipPath}...`);
  execSync(
    `PowerShell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${destDir}' -Force"`,
    { stdio: "pipe" }
  );
}

function parseCityLine(line: string): GeoCity | null {
  const parts = line.split("\t");
  if (parts.length < 19) return null;
  const pop = parseInt(parts[14], 10);
  if (!pop) return null;
  return {
    geonameId: parseInt(parts[0], 10),
    name: parts[1],
    asciiName: parts[2],
    countryCode: parts[8],
    admin1Code: parts[10],
    latitude: parseFloat(parts[4]),
    longitude: parseFloat(parts[5]),
    population: pop,
    timezone: parts[17],
  };
}

function slugify(name: string, countryCode: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .replace(/-+/g, "-");
  return `${base}-${countryCode.toLowerCase()}`;
}

async function ensureCountry(cc: string): Promise<void> {
  const exists = await prisma.country.findUnique({ where: { code: cc } });
  if (exists) return;
  const fallbackName = FALLBACK_COUNTRY_NAMES[cc] || cc;
  await prisma.country.create({
    data: {
      code: cc, name: fallbackName, nativeName: fallbackName,
      flag: "", capital: "", currency: "", phoneCode: "",
    },
  });
}

async function main() {
  await mkdir(TMP_DIR, { recursive: true });

  // Download & extract
  const citiesZip = join(TMP_DIR, "cities5000.zip");
  if (!existsSync(citiesZip)) await download(CITIES_URL, citiesZip);
  await extract(citiesZip, TMP_DIR);

  const altZip = join(TMP_DIR, "alternateNames.zip");
  if (!existsSync(altZip)) await download(ALT_NAMES_URL, altZip);
  await extract(altZip, TMP_DIR);

  // Parse cities, group by country, top 100 per country
  console.log("Parsing cities5000.txt...");
  const content = await readFile(join(TMP_DIR, "cities5000.txt"), "utf-8");
  const lines = content.trim().split("\n");
  const byCountry = new Map<string, GeoCity[]>();
  for (const line of lines) {
    const city = parseCityLine(line);
    if (!city || !city.countryCode) continue;
    if (!byCountry.has(city.countryCode)) byCountry.set(city.countryCode, []);
    byCountry.get(city.countryCode)!.push(city);
  }
  const selected: GeoCity[] = [];
  for (const [cc, cities] of byCountry) {
    cities.sort((a, b) => b.population - a.population);
    for (const c of cities.slice(0, 100)) selected.push(c);
  }
  console.log(`Selected ${selected.length} cities across ${byCountry.size} countries`);

  // Build slugs
  const slugCounter = new Map<string, number>();
  const slugByGid = new Map<number, string>();
  for (const city of selected) {
    const base = slugify(city.asciiName || city.name, city.countryCode);
    const n = slugCounter.get(base) || 0;
    slugCounter.set(base, n + 1);
    slugByGid.set(city.geonameId, n === 0 ? base : `${base}-${n}`);
  }

  // Ensure Country records
  console.log("Ensuring Country records...");
  for (const cc of new Set(selected.map(c => c.countryCode))) {
    await ensureCountry(cc).catch(() => {});
  }

  // Load alternate names for selected cities
  console.log("Loading alternate names...");
  const selectedIds = new Set(selected.map(c => c.geonameId));
  const altNames = new Map<number, Map<string, string>>();
  const altPath = join(TMP_DIR, "alternateNames.txt");
  if (existsSync(altPath)) {
    const rl = readline.createInterface({
      input: createReadStream(altPath, "utf-8"), crlfDelay: Infinity,
    });
    for await (const line of rl) {
      const parts = line.split("\t");
      if (parts.length < 4) continue;
      const gid = parseInt(parts[0], 10);
      if (!selectedIds.has(gid)) continue;
      const lang = parts[2], name = parts[3];
      if (!lang || !name || lang.length > 10 || name.length > 200) continue;
      if (["post", "iata", "link", "unlc"].includes(lang)) continue;
      if (!altNames.has(gid)) altNames.set(gid, new Map());
      const map = altNames.get(gid)!;
      if (!map.has(lang)) map.set(lang, name);
    }
    console.log(`  Loaded alt names for ${altNames.size} cities`);
  }

  // 1. Disable FK enforcement temporarily
  // 2. Clear existing cities
  // 3. Bulk insert using raw SQL
  console.log("Clearing existing cities...");
  await prisma.$executeRawUnsafe("PRAGMA foreign_keys = OFF");
  await prisma.$executeRawUnsafe("DELETE FROM City");

  const BATCH = 500;
  const totalBatches = Math.ceil(selected.length / BATCH);

  for (let b = 0; b < totalBatches; b++) {
    const batch = selected.slice(b * BATCH, (b + 1) * BATCH);
    process.stdout.write(`\r  Inserting batch ${b + 1}/${totalBatches} (${batch.length} rows)`);

    // Build VALUES clauses
    const placeholders = batch.map(() => `(?,?,?,?,?,?,?,?,?,?,datetime('now'),datetime('now'))`).join(",\n");

    const params: (string | number | null)[] = [];
    for (const city of batch) {
      const slug = slugByGid.get(city.geonameId)!;
      const altMap = altNames.get(city.geonameId);
      const trans: Record<string, string> = {};
      if (altMap) for (const [l, n] of altMap) trans[l] = n;
      params.push(
        slug, city.asciiName || city.name, city.countryCode,
        city.admin1Code || null, city.timezone, city.latitude, city.longitude,
        city.population, city.geonameId, JSON.stringify(trans)
      );
    }

    await prisma.$executeRawUnsafe(
      `INSERT INTO City (id, name, countryCode, regionCode, timezone, lat, lng, population, geonameId, translations, createdAt, updatedAt) VALUES ${placeholders}`,
      ...params
    );
  }

  console.log("\n  Re-enabling FK checks...");
  await prisma.$executeRawUnsafe("PRAGMA foreign_keys = ON");

  const total = await prisma.city.count();
  console.log(`\n=== Import Complete ===`);
  console.log(`  Total cities in DB: ${total}`);
  console.log(`  Expected: ${selected.length}`);
}

main()
  .catch((err) => { console.error("Fatal:", err); process.exit(1); })
  .finally(() => prisma.$disconnect());
