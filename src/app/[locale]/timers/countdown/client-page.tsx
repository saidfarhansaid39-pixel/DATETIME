"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNow } from "@/hooks/use-now";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { copyToClipboard, decodeSharePayload, encodeSharePayload } from "@/lib/share-state";
import { formatUtcOffset, getTimeZoneOffsetMinutes, zonedDateTimeToUtcMs } from "@/lib/time-utils";
import { Check, Copy, Download, Pencil, Plus, Share2, Trash2 } from "lucide-react";

type Theme = "slate" | "ocean" | "sunset" | "forest" | "rose";
type CountdownEvent = { id: string; name: string; date: string; time: string; timezone: string; description: string; theme: Theme; createdAt: string };

const STORAGE_KEY = "uh_saved_countdowns";
const THEMES: Record<Theme, { key: string; bg: string; fg: string; accent: string; soft: string }> = {
  slate: { key: "slate", bg: "bg-slate-900", fg: "text-white", accent: "text-slate-200", soft: "bg-white/10" },
  ocean: { key: "ocean", bg: "bg-cyan-900", fg: "text-white", accent: "text-cyan-100", soft: "bg-white/10" },
  sunset: { key: "sunset", bg: "bg-orange-700", fg: "text-white", accent: "text-orange-100", soft: "bg-white/10" },
  forest: { key: "forest", bg: "bg-emerald-900", fg: "text-white", accent: "text-emerald-100", soft: "bg-white/10" },
  rose: { key: "rose", bg: "bg-rose-800", fg: "text-white", accent: "text-rose-100", soft: "bg-white/10" },
};

function uid() { return Math.random().toString(36).slice(2, 10); }
function defaultDateTime(daysAhead = 7) { const d = new Date(); d.setDate(d.getDate() + daysAhead); d.setSeconds(0,0); const pad=(n:number)=>String(n).padStart(2,"0"); return { date: `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`, time: `${pad(d.getHours())}:${pad(d.getMinutes())}` }; }
function browserTz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch { return "UTC"; } }
function allTimeZones(): string[] {
  try { const intl = Intl as typeof Intl & { supportedValuesOf?: (key: string) => string[] }; if (typeof intl.supportedValuesOf === "function") { const vals = intl.supportedValuesOf("timeZone"); if (Array.isArray(vals) && vals.length) return ["UTC", ...vals.filter((v)=>v!=="UTC")]; } } catch {}
  return ["UTC","America/New_York","America/Chicago","America/Denver","America/Los_Angeles","America/Toronto","America/Sao_Paulo","Europe/London","Europe/Paris","Europe/Berlin","Europe/Madrid","Europe/Rome","Africa/Cairo","Asia/Dubai","Asia/Riyadh","Asia/Kolkata","Asia/Singapore","Asia/Tokyo","Asia/Shanghai","Australia/Sydney","Pacific/Auckland"];
}
const ZONES = allTimeZones();

function isValidTimeZone(tz: string): boolean {
  try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); return true; } catch { return false; }
}

function parseEvent(raw: string | null): CountdownEvent | null {
  if (!raw) return null;
  const p = decodeSharePayload<Record<string, unknown>>(raw);
  if (!p || typeof p !== "object" || typeof p.name !== "string" || typeof p.date !== "string" || typeof p.time !== "string" || typeof p.timezone !== "string") return null;
  const date = p.date.slice(0, 10);
  const time = p.time.slice(0, 5);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(`${date}T00:00:00Z`)) || !/^\d{1,2}:\d{2}$/.test(time)) return null;
  const timezone = isValidTimeZone(p.timezone) ? p.timezone : "UTC";
  const theme: Theme = typeof p.theme === "string" && (["slate","ocean","sunset","forest","rose"] as string[]).includes(p.theme) ? p.theme as Theme : "ocean";
  return { id: typeof p.id === "string" ? p.id : uid(), name: p.name.slice(0,100), date, time, timezone, description: typeof p.description === "string" ? p.description.slice(0,280) : "", theme, createdAt: typeof p.createdAt === "string" ? p.createdAt : new Date().toISOString() };
}

function safeOffsetLabel(date: Date, timezone: string): string {
  try { return formatUtcOffset(getTimeZoneOffsetMinutes(date, timezone)); } catch { return "UTC+00:00"; }
}

function parts(targetMs: number, nowMs: number) {
  const diff = targetMs - nowMs;
  const abs = Math.max(0, diff);
  const s = Math.floor(abs / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60, done: diff <= 0, totalMs: diff };
}

export default function CountdownClient() {
  const t = useTranslations("toolExtras");
  const common = useTranslations("common");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const [name, setName] = useState("My event");
  const [date, setDate] = useState("2027-01-01");
  const [time, setTime] = useState("12:00");
  const [timezone, setTimezone] = useState("UTC");
  const [description, setDescription] = useState("");
  const [theme, setTheme] = useState<Theme>("ocean");
  const now = useNow(1000);
  const [saved, setSaved] = useState<CountdownEvent[]>(() => {
    if (typeof window === "undefined") return [];
    try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) { const arr = JSON.parse(raw); if (Array.isArray(arr)) return arr.filter((x): x is CountdownEvent => Boolean(x && typeof x === "object" && "id" in x && typeof (x as {id:unknown}).id === "string")); } } catch {}
    return [];
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sharedMode, setSharedMode] = useState(false);
  const previewRef = useRef<HTMLDivElement | null>(null);





  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      const ev = parseEvent(searchParams.get("event"));
      if (ev) { setName(ev.name); setDate(ev.date); setTime(ev.time); setTimezone(ev.timezone); setDescription(ev.description); setTheme(ev.theme); setSharedMode(true); setEditingId(null); }
      else { const d = defaultDateTime(7); setDate(d.date); setTime(d.time); setTimezone(browserTz()); }
    });
    return () => { cancelled = true; };
  }, [searchParams]);

  const persistSaved = (next: CountdownEvent[]) => { setSaved(next); try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {} };

  const target = useMemo(() => {
    try {
      const r = zonedDateTimeToUtcMs(date, time, timezone);
      if (!Number.isFinite(r.utcMs)) return { utcMs: 0, offsetMinutes: 0 };
      return r;
    } catch { return { utcMs: 0, offsetMinutes: 0 }; }
  }, [date, time, timezone]);
  const p = parts(target.utcMs, now.getTime());
  const themeCfg = THEMES[theme];

  const eventLocalString = useMemo(() => {
    try {
      const dt = new Date(target.utcMs);
      return new Intl.DateTimeFormat(locale, { timeZone: timezone, dateStyle: "full", timeStyle: "short" }).format(dt);
    } catch { return `${date} ${time}`; }
  }, [target.utcMs, timezone, locale, date, time]);

  const currentEvent: CountdownEvent = { id: editingId || "draft", name, date, time, timezone, description, theme, createdAt: new Date().toISOString() };
  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("event", encodeSharePayload({ name, date, time, timezone, description, theme }));
    return url.toString();
  }, [name, date, time, timezone, description, theme]);

  const copyLink = async () => { const ok = await copyToClipboard(shareUrl); if (ok) { setCopied(true); setTimeout(() => setCopied(false), 1500); } };

  const saveCountdown = () => {
    const ev: CountdownEvent = { ...currentEvent, id: editingId || uid(), createdAt: new Date().toISOString() };
    const next = editingId ? saved.map((s)=>s.id===editingId?ev:s) : [ev, ...saved].slice(0,20);
    persistSaved(next); setEditingId(ev.id); setSharedMode(false);
  };
  const editSaved = (ev: CountdownEvent) => { setName(ev.name); setDate(ev.date); setTime(ev.time); setTimezone(ev.timezone); setDescription(ev.description); setTheme(ev.theme); setEditingId(ev.id); setSharedMode(false); window.scrollTo({top:0,behavior:"smooth"}); };
  const deleteSaved = (id: string) => { persistSaved(saved.filter(s=>s.id!==id)); if (editingId===id) setEditingId(null); };
  const newCountdown = () => { const nd = defaultDateTime(7); setName(t("myEvent")); setDate(nd.date); setTime(nd.time); setTimezone(browserTz()); setDescription(""); setTheme("ocean"); setEditingId(null); setSharedMode(false); };

  const downloadImage = async () => {
    const W = 1200, H = 630;
    const canvas = document.createElement("canvas"); canvas.width=W; canvas.height=H;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const palettes: Record<Theme,[string,string]> = { slate:["#0f172a","#334155"], ocean:["#164e63","#0e7490"], sunset:["#c2410c","#ea580c"], forest:["#064e3b","#065f46"], rose:["#9f1239","#be123c"] };
    const [c1,c2] = palettes[theme];
    const g = ctx.createLinearGradient(0,0,W,H); g.addColorStop(0,c1); g.addColorStop(1,c2); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.fillStyle="rgba(255,255,255,0.12)"; for(let i=0;i<4;i++){ ctx.fillRect(90+i*260,300,220,170); }
    ctx.fillStyle="#fff"; ctx.font="bold 54px system-ui,Segoe UI,sans-serif"; ctx.fillText((name||t("countdownTitle")).slice(0,40), 90, 120);
    ctx.font="28px system-ui,Segoe UI,sans-serif"; ctx.fillStyle="rgba(255,255,255,0.9)"; ctx.fillText(eventLocalString.slice(0,70), 90, 170);
    if (description) { ctx.font="24px system-ui,Segoe UI,sans-serif"; ctx.fillStyle="rgba(255,255,255,0.8)"; ctx.fillText(description.slice(0,80), 90, 215); }
    const labels = [t("daysUpper"),t("hoursUpper"),t("minutesUpper"),t("secondsUpper")]; const vals = [p.days,p.hours,p.minutes,p.seconds];
    vals.forEach((v,i)=>{ const x=90+i*260; ctx.fillStyle="#fff"; ctx.font="bold 72px system-ui,Segoe UI,sans-serif"; ctx.fillText(String(v).padStart(2,"0"), x+55, 405); ctx.font="20px system-ui,Segoe UI,sans-serif"; ctx.fillStyle="rgba(255,255,255,0.85)"; ctx.fillText(labels[i], x+60, 445); });
    ctx.font="22px system-ui,Segoe UI,sans-serif"; ctx.fillStyle="rgba(255,255,255,0.75)"; ctx.fillText("DateTime", 90, 560);
    const a=document.createElement("a"); a.href=canvas.toDataURL("image/png"); a.download=`countdown-${(name||"event").replace(/[^a-z0-9]+/gi,'-').toLowerCase()}.png`; a.click();
  };

  const fmtNum = (n:number) => String(n).padStart(2,"0");

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.timers"), href: "/timers" }, { label: t("countdownTitle") }]} className="mb-6" />
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t("countdownTitle")}</h1>
          <p className="text-muted-foreground">{t("countdownLead")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={copyLink}>{copied ? <Check className="h-4 w-4 me-1" /> : <Share2 className="h-4 w-4 me-1" />}{copied ? t("copied") : t("copyLink")}</Button>
          <Button variant="outline" size="sm" onClick={downloadImage}><Download className="h-4 w-4 me-1" />{t("downloadImage")}</Button>
          <Button variant="outline" size="sm" onClick={newCountdown}><Plus className="h-4 w-4 me-1" />{t("newCountdown")}</Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardContent className="p-4 sm:p-6 space-y-4">
            <CardTitle className="text-lg">{editingId ? t("editCountdown") : t("createCountdown")}</CardTitle>
            <label className="text-sm block">{t("eventName")}<Input value={name} onChange={e=>setName(e.target.value)} maxLength={100} className="mt-1.5" /></label>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="text-sm block">{t("date")}<Input type="date" value={date} onChange={e=>setDate(e.target.value)} className="mt-1.5" /></label>
              <label className="text-sm block">{t("time")}<Input type="time" value={time} onChange={e=>setTime(e.target.value)} className="mt-1.5" /></label>
            </div>
            <label className="text-sm block">{t("timezoneLabel")}
              <select value={timezone} onChange={e=>setTimezone(e.target.value)} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
                {ZONES.map(z=><option key={z} value={z}>{z}</option>)}
              </select>
            </label>
            <label className="text-sm block">{t("description")}<textarea value={description} onChange={e=>setDescription(e.target.value)} maxLength={280} rows={3} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" /></label>
            <label className="text-sm block">{t("theme")}
              <div className="mt-2 flex flex-wrap gap-2">
                {(Object.keys(THEMES) as Theme[]).map(k=>(
                  <button key={k} type="button" onClick={()=>setTheme(k)} className={`px-3 py-1.5 rounded-lg border text-sm ${theme===k?"border-primary bg-primary/10":"border-border"}`}>{t(THEMES[k].key)}</button>
                ))}
              </div>
            </label>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button onClick={saveCountdown}>{editingId ? t("saveChanges") : t("saveCountdown")}</Button>
              {sharedMode && <Badge variant="secondary">{t("sharedView")}</Badge>}
            </div>
            <p className="text-xs text-muted-foreground">{t("countdownPrivacyNote")}</p>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <div ref={previewRef} className={`rounded-2xl p-6 sm:p-8 ${themeCfg.bg} ${themeCfg.fg} shadow-lg`}>
            <p className="text-sm uppercase tracking-wide opacity-80 mb-2">{t("countdownPreview")}</p>
            <h2 className="text-2xl sm:text-3xl font-bold mb-2 break-words">{name || t("countdownTitle")}</h2>
            <p className={`text-sm sm:text-base ${themeCfg.accent} mb-1`}>{eventLocalString}</p>
            <p className={`text-xs ${themeCfg.accent} mb-6`}>{timezone} · {safeOffsetLabel(new Date(target.utcMs), timezone)}</p>
            {description && <p className={`mb-6 ${themeCfg.accent}`}>{description}</p>}
            {p.done ? (
              <div className={`rounded-xl ${themeCfg.soft} p-6 text-center`}>
                <p className="text-2xl font-bold">{t("eventArrived")}</p>
                <p className={`mt-2 text-sm ${themeCfg.accent}`}>{t("eventArrivedDesc")}</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {([ [t("days"),p.days],[t("hoursShort"),p.hours],[t("minutesShort"),p.minutes],[t("secondsShort"),p.seconds] ] as const).map(([label,val])=> (
                  <div key={label} className={`rounded-xl ${themeCfg.soft} p-4 text-center`}>
                    <div className="text-3xl sm:text-4xl font-bold tabular-nums">{fmtNum(val)}</div>
                    <div className={`text-xs mt-1 uppercase tracking-wide ${themeCfg.accent}`}>{label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Card>
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <CardTitle className="text-lg">{t("savedCountdowns")}</CardTitle>
                <span className="text-xs text-muted-foreground">{saved.length}/20</span>
              </div>
              {saved.length===0 ? <p className="text-sm text-muted-foreground">{t("noSavedCountdowns")}</p> : (
                <div className="space-y-2">
                  {saved.map((ev)=> (
                    <div key={ev.id} className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
                      <button type="button" className="text-left min-w-0" onClick={()=>editSaved(ev)}>
                        <div className="font-medium truncate">{ev.name}</div>
                        <div className="text-xs text-muted-foreground truncate">{ev.date} {ev.time} · {ev.timezone}</div>
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={()=>editSaved(ev)} aria-label={t("edit")}><Pencil className="h-4 w-4" /></Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={()=>deleteSaved(ev.id)} aria-label={t("delete")}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-3">{t("savedLocallyCountdowns")}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
