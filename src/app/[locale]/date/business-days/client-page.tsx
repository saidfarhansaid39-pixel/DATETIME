"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { countries } from "@/lib/data";
import { addDaysISO, countBusinessDays, isWeekendISO, isValidISODate } from "@/lib/date-math";

const COUNTRY_OPTIONS = [...countries].sort((a,b)=>a.name.localeCompare(b.name));

function addBusinessDaysISO(startISO: string, days: number, holidays: string[]) {
  let cur = startISO.slice(0, 10);
  if (!isValidISODate(cur)) return "";
  let remaining = Math.min(100000, Math.max(0, Math.floor(days) || 0));
  const h = new Set(holidays);
  let guard = 0;
  while (remaining > 0 && guard < 400000) {
    cur = addDaysISO(cur, 1);
    if (!cur) return "";
    if (!isWeekendISO(cur) && !h.has(cur)) remaining--;
    guard++;
  }
  return cur;
}

export default function DateBusinessDaysClient() {
  const t = useTranslations("date");
  const commonT = useTranslations("common");
  const x = useTranslations("toolExtras");
  const locale = useLocale();
  const [startDate, setStartDate] = useState("2026-01-01");
  const [endDate, setEndDate] = useState("2026-12-31");
  const [businessDaysToAdd, setBusinessDaysToAdd] = useState("10");
  const [country, setCountry] = useState("US");
  const [excludeHolidays, setExcludeHolidays] = useState(true);
  const [holidays, setHolidays] = useState<string[]>([]);
  const [holidayStatus, setHolidayStatus] = useState<"idle"|"loading"|"error"|"ready">("idle");

  const years = useMemo(() => {
    const ys = isValidISODate(startDate) ? Number(startDate.slice(0, 4)) : NaN;
    const ye = isValidISODate(endDate) ? Number(endDate.slice(0, 4)) : NaN;
    if (!Number.isFinite(ys) || !Number.isFinite(ye)) return [new Date().getFullYear()];
    const out: number[] = [];
    for (let y = Math.min(ys, ye); y <= Math.max(ys, ye) && out.length < 3; y++) out.push(y);
    return out.length ? out : [new Date().getFullYear()];
  }, [startDate, endDate]);

  useEffect(() => {
    if (!excludeHolidays) { setHolidays([]); setHolidayStatus("idle"); return; }
    let cancelled=false;
    (async()=>{
      setHolidayStatus("loading");
      try {
        const res = await Promise.all(years.map(async (y)=>{ const r=await fetch(`/api/holidays?country=${encodeURIComponent(country)}&year=${y}`); if(!r.ok) throw new Error(); const d=await r.json(); return (d.holidays||[]).map((h:any)=>String(h.date).slice(0,10)); }));
        if(cancelled) return;
        setHolidays(Array.from(new Set(res.flat())));
        setHolidayStatus("ready");
      } catch { if(!cancelled){ setHolidays([]); setHolidayStatus("error"); } }
    })();
    return ()=>{cancelled=true;};
  }, [country, years, excludeHolidays]);

  const result = useMemo(() => countBusinessDays(startDate, endDate, { holidays: excludeHolidays ? holidays : [], excludeWeekends: true, includeStart:false, includeEnd:true }), [startDate,endDate,holidays,excludeHolidays]);
  const resultDate = useMemo(() => addBusinessDaysISO(startDate, parseInt(businessDaysToAdd||"0",10)||0, excludeHolidays ? holidays : []), [startDate,businessDaysToAdd,holidays,excludeHolidays]);
  const fmt = (iso: string) => {
    if (!isValidISODate(iso)) return "—";
    try { return new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`)); }
    catch { return "—"; }
  };

  return (
    <ErrorBoundary type="calculator">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.date"), href: "/date" }, { label: t("businessDays") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("businessDays")}</h1>
      <p className="text-lg text-muted-foreground mb-6">{t("businessDaysDesc")}</p>

      <Card className="mb-6">
        <CardContent className="p-4 sm:p-5 flex flex-wrap gap-4 items-end">
          <label className="text-sm block min-w-[220px]">{x("country")}
            <select value={country} onChange={(e)=>setCountry(e.target.value)} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
              {COUNTRY_OPTIONS.map((c)=><option key={c.code} value={c.code}>{c.name}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm pb-2"><input type="checkbox" checked={excludeHolidays} onChange={(e)=>setExcludeHolidays(e.target.checked)} /> {x("excludePublicHolidays")}</label>
          <div className="text-xs text-muted-foreground pb-2">{excludeHolidays ? (holidayStatus==="loading"?x("loading"): holidayStatus==="error"?x("holidayLoadError") : `${holidays.length} ${x("holidaysLoaded")} (${x("holidaysSource")}: Nager.Date, ${years.join(", ")})`) : x("weekendsOnly")}</div>
        </CardContent>
      </Card>

      <div className="grid sm:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-4 sm:p-8 space-y-6">
            <h2 className="text-lg font-semibold">{x("countBusinessDays")}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2"><label className="text-sm font-medium">{x("startDate")}</label><Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></div>
              <div className="space-y-2"><label className="text-sm font-medium">{x("endDate")}</label><Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></div>
            </div>
            <div className="rounded-2xl bg-primary/5 border border-primary/10 p-6 text-center">
              <p className="text-sm text-muted-foreground mb-1">{x("businessDaysResult")}</p>
              <p className="text-3xl font-bold">{result.businessDays}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border p-3"><div className="text-muted-foreground">{x("totalCalendarDays")}</div><div className="font-semibold">{result.totalCalendarDays}</div></div>
              <div className="rounded-lg border p-3"><div className="text-muted-foreground">{x("weekendDays")}</div><div className="font-semibold">{result.weekendDays}</div></div>
              <div className="rounded-lg border p-3"><div className="text-muted-foreground">{x("publicHolidaysExcluded")}</div><div className="font-semibold">{result.holidayDays}</div></div>
              <div className="rounded-lg border p-3"><div className="text-muted-foreground">{x("country")}</div><div className="font-semibold">{country}</div></div>
            </div>
            <p className="text-xs text-muted-foreground">{x("businessDaysExplain")}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-8 space-y-6">
            <h2 className="text-lg font-semibold">{x("addBusinessDays")}</h2>
            <div className="space-y-2"><label className="text-sm font-medium">{x("startDate")}</label><Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></div>
            <div className="space-y-2"><label className="text-sm font-medium">{x("businessDaysToAdd")}</label><Input type="number" min="0" value={businessDaysToAdd} onChange={(e) => setBusinessDaysToAdd(e.target.value)} /></div>
            <div className="rounded-2xl bg-primary/5 border border-primary/10 p-6 text-center">
              <p className="text-sm text-muted-foreground mb-1">{x("resultDate")}</p>
              <p className="text-2xl font-bold">{resultDate}</p>
              <p className="text-sm text-muted-foreground mt-1">{fmt(resultDate)}</p>
            </div>
            <p className="text-xs text-muted-foreground">{x("addBusinessDaysExplain")}</p>
          </CardContent>
        </Card>
      </div>
    </div>
    </ErrorBoundary>
  );
}
