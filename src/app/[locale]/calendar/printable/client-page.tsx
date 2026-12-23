"use client";
import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { MonthGrid, type CalendarEvent } from "@/components/shared/month-grid";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { countries } from "@/lib/data";
import { Download, Printer } from "lucide-react";

type Holiday = { date: string; name: string; localName?: string; countryCode?: string; type?: string };
type View = "year" | "month" | "week" | "range";
type Design = "minimal" | "professional" | "colorful";

const PAPER_SIZES: Record<string, { label: string; w: string; h: string }> = {
  A4: { label: "A4", w: "210mm", h: "297mm" },
  A5: { label: "A5", w: "148mm", h: "210mm" },
  Letter: { label: "Letter", w: "8.5in", h: "11in" },
  Legal: { label: "Legal", w: "8.5in", h: "14in" },
};

const COUNTRY_OPTIONS = [...countries].sort((a,b)=>a.name.localeCompare(b.name));
const EVENTS_KEY = "utilityhub_calendar_events";

function readStoredEvents(): CalendarEvent[] {
  try {
    const raw = localStorage.getItem(EVENTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((e): e is CalendarEvent =>
      Boolean(e && typeof e === "object" && typeof (e as CalendarEvent).date === "string" && typeof (e as CalendarEvent).title === "string")
    );
  } catch {
    return [];
  }
}

function iso(d: Date) { return d.toISOString().slice(0,10); }
function startOfWeek(date: Date, firstDay: number) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const diff = (d.getUTCDay() - firstDay + 7) % 7;
  d.setUTCDate(d.getUTCDate() - diff);
  return d;
}
function addDays(d: Date, n: number) { const x = new Date(d); x.setUTCDate(x.getUTCDate()+n); return x; }

export default function Client() {
  const locale = useLocale();
  const t = useTranslations("toolExtras");
  const common = useTranslations("common");
  const now = new Date();
  const [view, setView] = useState<View>("year");
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [weekDate, setWeekDate] = useState(iso(now));
  const [rangeStart, setRangeStart] = useState(`${now.getFullYear()}-01-01`);
  const [rangeEnd, setRangeEnd] = useState(`${now.getFullYear()}-03-31`);
  const [country, setCountry] = useState("US");
  const localeMap: Record<string,string> = {"en":"en-US","en-us":"en-US","en-gb":"en-GB","en-au":"en-AU","en-ca":"en-CA","en-in":"en-IN","fr":"fr-FR","fr-fr":"fr-FR","ar":"ar-SA","ar-sa":"ar-SA","de-de":"de-DE","es-es":"es-ES","it-it":"it-IT","pt-br":"pt-BR","ja-jp":"ja-JP"};
  const [calLocale, setCalLocale] = useState(localeMap[locale] || locale);
  const [firstDay, setFirstDay] = useState<0|1>(locale === "en-us" ? 0 : 1);
  const [weekNumbers, setWeekNumbers] = useState(true);
  const [showHolidays, setShowHolidays] = useState(true);
  const [orientation, setOrientation] = useState<"portrait"|"landscape">("portrait");
  const [paper, setPaper] = useState<keyof typeof PAPER_SIZES>("A4");
  const [design, setDesign] = useState<Design>("professional");
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [holidayStatus, setHolidayStatus] = useState<"idle"|"loading"|"error"|"ready">("idle");
  const [holidaySource, setHolidaySource] = useState<string>("");
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [eventDate, setEventDate] = useState(iso(now));
  const [eventName, setEventName] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setEvents(readStoredEvents());
    });
    return () => { cancelled = true; };
  }, []);

  const saveEvents = (next: CalendarEvent[]) => {
    setEvents(next);
    try { localStorage.setItem(EVENTS_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
  };
  const addEvent = () => {
    const name = eventName.trim();
    if (!name || !eventDate) return;
    saveEvents([...events, { date: eventDate, title: name }]);
    setEventName("");
  };
  const removeEvent = (index: number) => saveEvents(events.filter((_, i) => i !== index));

  const yearsToLoad = useMemo(() => {
    if (view === "range") {
      const ys = Number(rangeStart.slice(0,4)); const ye = Number(rangeEnd.slice(0,4));
      const arr:number[]=[]; for(let y=ys;y<=ye && arr.length<3;y++) arr.push(y); return arr;
    }
    return [year];
  }, [view, year, rangeStart, rangeEnd]);

  useEffect(() => {
    if (!showHolidays) return;
    let cancelled = false;
    Promise.resolve().then(async () => {
      setHolidayStatus("loading");
      try {
        const results = await Promise.all(yearsToLoad.map(async (y) => {
          const r = await fetch(`/api/holidays?country=${encodeURIComponent(country)}&year=${y}`);
          if (!r.ok) throw new Error("holiday fetch failed");
          const data = (await r.json()) as { holidays?: Array<{ date: string; name?: string; localName?: string; type?: string }> };
          return data.holidays || [];
        }));
        if (cancelled) return;
        const flat: Holiday[] = results.flat().map((h) => ({ date: h.date, name: h.name || h.localName || "", localName: h.localName || h.name || "", countryCode: country, type: h.type || "Public" }));
        setHolidays(flat);
        setHolidaySource(`Nager.Date (date.nager.at), ${yearsToLoad.join(", ")}`);
        setHolidayStatus("ready");
      } catch {
        if (!cancelled) { setHolidays([]); setHolidayStatus("error"); }
      }
    });
    return () => { cancelled = true; };
  }, [country, yearsToLoad, showHolidays]);

  const visibleHolidays = showHolidays ? holidays : [];
  const monthHolidays = (y:number, m:number) => visibleHolidays.filter((h) => { const d=h.date.slice(0,10); return d.startsWith(`${y}-${String(m+1).padStart(2,"0")}-`); });

  const isLandscape = orientation === "landscape";

  const title = useMemo(() => {
    if (view === "month") return new Intl.DateTimeFormat(calLocale, { month:"long", year:"numeric" }).format(new Date(year, month, 1));
    if (view === "week") {
      const s = startOfWeek(isNaN(new Date(`${weekDate}T00:00:00Z`).getTime()) ? new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) : new Date(`${weekDate}T00:00:00Z`), firstDay);
      const e = addDays(s,6);
      return `${new Intl.DateTimeFormat(calLocale,{dateStyle:"medium", timeZone:"UTC"}).format(s)} – ${new Intl.DateTimeFormat(calLocale,{dateStyle:"medium", timeZone:"UTC"}).format(e)}`;
    }
    if (view === "range") return `${rangeStart || "—"} – ${rangeEnd || "—"}`;
    return String(year);
  }, [view, year, month, calLocale, weekDate, firstDay, rangeStart, rangeEnd]);

  const printNow = () => window.print();

  const downloadHtml = () => {
    const node = document.getElementById("print-calendar-root");
    if (!node) return;
    const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]')).map((n) => n.outerHTML).join("\n");
    const safeTitle = title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const html = `<!doctype html><html lang="${calLocale}" dir="${calLocale.startsWith("ar") ? "rtl" : "ltr"}"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${safeTitle}</title>${styles}<style>@page{size:${paper} ${orientation};margin:10mm}body{margin:0;padding:10mm;font-family:system-ui,-apple-system,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}.no-print{display:none!important}</style></head><body>${node.outerHTML}</body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `calendar-${title.replace(/[^a-z0-9]+/gi,'-').toLowerCase()}.html`; a.click(); URL.revokeObjectURL(a.href);
  };

  const rangeMonths = useMemo(() => {
    if (view !== "range") return [] as {y:number;m:number}[];
    const a = new Date(rangeStart+"T00:00:00Z"); const b = new Date(rangeEnd+"T00:00:00Z");
    if (isNaN(a.getTime()) || isNaN(b.getTime()) || a>b) return [];
    const out:{y:number;m:number}[] = [];
    let y=a.getUTCFullYear(), m=a.getUTCMonth();
    const endY=b.getUTCFullYear(), endM=b.getUTCMonth();
    while ((y<endY || (y===endY && m<=endM)) && out.length<24) { out.push({y,m}); m++; if(m>11){m=0;y++;} }
    return out;
  }, [view, rangeStart, rangeEnd]);

  const weekDays = useMemo(() => {
    const s = startOfWeek(isNaN(new Date(`${weekDate}T00:00:00Z`).getTime()) ? new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) : new Date(`${weekDate}T00:00:00Z`), firstDay);
    return Array.from({length:7}, (_,i)=>addDays(s,i));
  }, [weekDate, firstDay]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <style>{`@media print { @page { size: ${paper} ${orientation}; margin: 10mm; } body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } .no-print { display: none !important; } .print-only-root { box-shadow: none !important; } }`}</style>
      <Breadcrumbs items={[{ label: common("nav.calendar"), href: "/calendar" }, { label: t("printableCalendar") }]} className="mb-6 no-print" />
      <div className="no-print flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t("printableCalendar")}</h1>
          <p className="text-muted-foreground">{t("printableCalendarDesc")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={printNow}><Printer className="h-4 w-4 me-1" />{t("printSavePdf")}</Button>
          <Button variant="outline" onClick={downloadHtml}><Download className="h-4 w-4 me-1" />{t("downloadHtml")}</Button>
        </div>
      </div>

      <Card className="mb-6 no-print">
        <CardContent className="p-4 sm:p-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm block">{t("view")}
            <select value={view} onChange={(e)=>setView(e.target.value as View)} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
              <option value="year">{t("yearly")}</option><option value="month">{t("monthly")}</option><option value="week">{t("weekly")}</option><option value="range">{t("customRange")}</option>
            </select>
          </label>
          <label className="text-sm block">{t("yearLabel")}<Input type="number" min={1900} max={2100} value={year} onChange={(e)=>setYear(Number(e.target.value)||now.getFullYear())} className="mt-1.5" /></label>
          {view==="month" && <label className="text-sm block">{t("monthLabel")}
            <select value={month} onChange={(e)=>setMonth(Number(e.target.value))} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
              {Array.from({length:12},(_,i)=><option key={i} value={i}>{new Intl.DateTimeFormat(calLocale,{month:"long"}).format(new Date(2024,i,1))}</option>)}
            </select>
          </label>}
          {view==="week" && <label className="text-sm block">{t("weekOf")}<Input type="date" value={weekDate} onChange={(e)=>setWeekDate(e.target.value)} className="mt-1.5" /></label>}
          {view==="range" && <label className="text-sm block">{t("startDate")}<Input type="date" value={rangeStart} onChange={(e)=>setRangeStart(e.target.value)} className="mt-1.5" /></label>}
          {view==="range" && <label className="text-sm block">{t("endDate")}<Input type="date" value={rangeEnd} onChange={(e)=>setRangeEnd(e.target.value)} className="mt-1.5" /></label>}
          <label className="text-sm block">{t("country")}
            <select value={country} onChange={(e)=>setCountry(e.target.value)} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
              {COUNTRY_OPTIONS.map((c)=><option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </label>
          <label className="text-sm block">{t("languageLabel")}
            <select value={calLocale} onChange={(e)=>setCalLocale(e.target.value)} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
              {["en-US","en-GB","fr-FR","ar-SA","de-DE","es-ES","it-IT","pt-BR","ja-JP"].map((l)=><option key={l} value={l}>{l}</option>)}
            </select>
          </label>
          <label className="text-sm block">{t("firstDayOfWeek")}
            <select value={firstDay} onChange={(e)=>setFirstDay(Number(e.target.value) as 0|1)} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
              <option value={0}>{t("sunday")}</option><option value={1}>{t("monday")}</option>
            </select>
          </label>
          <label className="text-sm block">{t("paperSize")}
            <select value={paper} onChange={(e)=>setPaper(e.target.value)} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
              {Object.keys(PAPER_SIZES).map((k)=><option key={k} value={k}>{PAPER_SIZES[k].label}</option>)}
            </select>
          </label>
          <label className="text-sm block">{t("orientation")}
            <select value={orientation} onChange={(e)=>setOrientation(e.target.value as "portrait" | "landscape")} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
              <option value="portrait">{t("portrait")}</option><option value="landscape">{t("landscape")}</option>
            </select>
          </label>
          <label className="text-sm block">{t("design")}
            <select value={design} onChange={(e)=>setDesign(e.target.value as Design)} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
              <option value="minimal">{t("minimal")}</option><option value="professional">{t("professional")}</option><option value="colorful">{t("colorful")}</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm pt-6"><input type="checkbox" checked={weekNumbers} onChange={(e)=>setWeekNumbers(e.target.checked)} /> {t("weekNumbers")}</label>
          <label className="flex items-center gap-2 text-sm pt-6"><input type="checkbox" checked={showHolidays} onChange={(e)=>setShowHolidays(e.target.checked)} /> {t("showHolidays")}</label>
        </CardContent>
      </Card>

      <Card className="mb-6 no-print">
        <CardContent className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">{t("calEventTitle")}</h2>
            <span className="text-xs text-muted-foreground">{t("calEventNote")}</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-[14rem_1fr_auto] items-end">
            <label className="text-sm block">{t("calEventDate")}<Input type="date" value={eventDate} onChange={(e)=>setEventDate(e.target.value)} className="mt-1" /></label>
            <label className="text-sm block">{t("calEventName")}<Input type="text" value={eventName} onChange={(e)=>setEventName(e.target.value)} onKeyDown={(e)=>{ if(e.key==="Enter"){ e.preventDefault(); addEvent(); } }} className="mt-1" /></label>
            <Button onClick={addEvent} disabled={!eventName.trim() || !eventDate}>{t("calEventAdd")}</Button>
          </div>
          {events.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("calEventEmpty")}</p>
          ) : (
            <ul className="divide-y divide-border text-sm max-h-40 overflow-y-auto">
              {events.map((ev, idx) => (
                <li key={`${ev.date}-${ev.title}-${idx}`} className="flex items-center justify-between gap-2 py-1.5">
                  <span><span className="font-mono text-muted-foreground me-2">{ev.date}</span>{ev.title}</span>
                  <button type="button" onClick={()=>removeEvent(idx)} className="text-xs text-destructive hover:underline">{t("calEventRemove")}</button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <div id="print-calendar-root" className="print-only-root bg-background rounded-xl" style={{ maxWidth: "100%" }}>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className="text-sm text-muted-foreground">{t("country")}: {countries.find(c=>c.code===country)?.name || country} · {t("firstDayOfWeek")}: {firstDay===0?t("sunday"):t("monday")}</p>
          </div>
          {showHolidays && <p className="text-xs text-muted-foreground">{holidayStatus==="loading"?t("loading") : holidayStatus==="error"?t("holidayLoadError") : holidays.length>0?`${t("holidaysSource")}: ${holidaySource}`:""}</p>}
        </div>

        {view === "year" && (
          <div className={isLandscape ? "grid gap-4 md:grid-cols-3 xl:grid-cols-4" : "grid gap-4 md:grid-cols-2 xl:grid-cols-3"}>
            {Array.from({length:12},(_,i)=><MonthGrid key={i} year={year} month={i} compact locale={calLocale} firstDayOfWeek={firstDay} weekNumbers={weekNumbers} holidays={showHolidays?monthHolidays(year,i):[]} events={events} design={design} />)}
          </div>
        )}
        {view === "month" && (
          <div className="max-w-4xl">
            <MonthGrid year={year} month={month} locale={calLocale} firstDayOfWeek={firstDay} weekNumbers={weekNumbers} holidays={showHolidays?monthHolidays(year,month):[]} events={events} design={design} />
            {showHolidays && monthHolidays(year,month).length>0 && (
              <div className="mt-4 text-sm">
                <p className="font-medium mb-2">{t("holidaysInMonth")}</p>
                <ul className="space-y-1 text-muted-foreground">{monthHolidays(year,month).map((h)=><li key={h.date+h.name}><span className="font-medium text-foreground">{h.date}:</span> {h.localName||h.name}</li>)}</ul>
              </div>
            )}
          </div>
        )}
        {view === "week" && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-border text-sm">
              <thead><tr>{weekDays.map((d)=><th key={d.toISOString()} className="border border-border p-2 bg-accent/20 text-left">{new Intl.DateTimeFormat(calLocale,{weekday:"long",month:"short",day:"numeric",timeZone:"UTC"}).format(d)}</th>)}</tr></thead>
              <tbody><tr>{weekDays.map((d)=>{ const ds=iso(d); const hs=visibleHolidays.filter(h=>h.date.slice(0,10)===ds); const evs=events.filter(e=>e.date.slice(0,10)===ds); return <td key={ds} className="border border-border p-3 align-top h-32"><div className="font-semibold mb-2">{d.getUTCDate()}</div>{showHolidays && hs.map(h=><div key={h.name} className="text-xs text-rose-600 dark:text-rose-300 mb-1">• {h.localName||h.name}</div>)}{evs.map((ev,i)=><div key={`${ev.date}-${i}`} className="text-xs text-blue-600 dark:text-blue-300 mb-1">• {ev.title}</div>)}</td>; })}</tr></tbody>
            </table>
          </div>
        )}
        {view === "range" && (
          <div className={isLandscape ? "grid gap-4 md:grid-cols-3 xl:grid-cols-4" : "grid gap-4 md:grid-cols-2 xl:grid-cols-3"}>
            {rangeMonths.map(({y,m})=><MonthGrid key={`${y}-${m}`} year={y} month={m} compact locale={calLocale} firstDayOfWeek={firstDay} weekNumbers={weekNumbers} holidays={showHolidays?monthHolidays(y,m):[]} events={events} design={design} />)}
            {rangeMonths.length===0 && <p className="text-muted-foreground">{t("invalidRange")}</p>}
          </div>
        )}

        {showHolidays && visibleHolidays.length>0 && (view==="year" || view==="range") && (
          <div className="mt-6 text-xs text-muted-foreground break-inside-avoid">
            <p className="font-medium text-foreground mb-1">{t("holidays")}</p>
            <p>{t("holidaysSource")}: {holidaySource}. {t("holidayYearNote")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
