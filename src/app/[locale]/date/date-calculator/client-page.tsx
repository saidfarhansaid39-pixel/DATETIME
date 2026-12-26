"use client";
import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { countries } from "@/lib/data";
import { addDaysISO, addMonthsISO, addYearsISO, countBusinessDays, diffCalendarDays, diffYMD, formatDurationSummary, isWeekendISO, isValidISODate } from "@/lib/date-math";

type Mode = "between" | "add" | "age" | "business";
const COUNTRY_OPTIONS = [...countries].sort((a,b)=>a.name.localeCompare(b.name));

function addBusinessDaysISO(startISO: string, days: number, holidays: string[]) {
  let cur = startISO.slice(0, 10);
  if (!isValidISODate(cur)) return "";
  let remaining = Math.min(4000, Math.max(0, Math.floor(days) || 0));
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

export default function DateCalcClient(){
  const t = useTranslations("toolExtras");
  const common = useTranslations("common");
  const locale = useLocale();
  const [mode,setMode]=useState<Mode>("between");
  const [start,setStart]=useState("2024-01-01");
  const [end,setEnd]=useState("");
  const [base,setBase]=useState("");
  const [days,setDays]=useState(0); const [weeks,setWeeks]=useState(0); const [months,setMonths]=useState(0); const [years,setYears]=useState(0);
  const [op,setOp]=useState<1|-1>(1);
  const [birth,setBirth]=useState("1990-01-01");
  const [ageAsOf,setAgeAsOf]=useState("");
  const [country,setCountry]=useState("US");
  const [excludeHolidays,setExcludeHolidays]=useState(true);
  const [holidays,setHolidays]=useState<string[]>([]);
  const [holidayStatus,setHolidayStatus]=useState<"idle"|"loading"|"error"|"ready">("idle");

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setEnd((prev) => prev || today);
      setBase((prev) => prev || today);
      setAgeAsOf((prev) => prev || today);
    });
    return () => { cancelled = true; };
  }, []);

  const yearsRange = useMemo(()=>{
    const dates = [start,end,base,ageAsOf].filter((d) => isValidISODate(d));
    const ys = dates.map(d=>Number(d.slice(0,4))).filter(n=>Number.isFinite(n) && n > 1900 && n < 2200);
    if (!ys.length) return [new Date().getFullYear()];
    const minY=Math.min(...ys); const maxY=Math.max(...ys);
    const out:number[]=[]; for(let y=minY;y<=maxY && out.length<4;y++) out.push(y); return out.length?out:[new Date().getFullYear()];
  },[start,end,base,ageAsOf]);

  useEffect(()=>{
    if(!excludeHolidays) return;
    let cancelled=false;
    (async()=>{ setHolidayStatus("loading"); try { const res=await Promise.all(yearsRange.map(async(y)=>{ const r=await fetch(`/api/holidays?country=${encodeURIComponent(country)}&year=${y}`); if(!r.ok) throw new Error(); const d=await r.json(); return (d.holidays||[]).map((h: { date?: unknown })=>String(h.date).slice(0,10)); })); if(cancelled) return; setHolidays(Array.from(new Set(res.flat()))); setHolidayStatus("ready"); } catch { if(!cancelled){ setHolidays([]); setHolidayStatus("error"); } } })();
    return ()=>{cancelled=true;};
  },[country,yearsRange,excludeHolidays]);

  const fmt = (iso: string) => {
    if (!isValidISODate(iso)) return "—";
    try { return new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`)); }
    catch { return "—"; }
  };
  const between = useMemo(()=>{
    const totalDays = diffCalendarDays(start,end);
    const absDays = Math.abs(totalDays);
    const sign = totalDays===0?0: totalDays>0?1:-1;
    const ymd = diffYMD(start,end);
    const weeksRem = formatDurationSummary(absDays);
    const biz = countBusinessDays(start,end,{holidays: excludeHolidays?holidays:[], excludeWeekends:true, includeStart:false, includeEnd:true});
    const totalMonths = ymd.years*12 + ymd.months;
    return { totalDays, absDays, sign, ymd, weeksRem, biz, totalMonths };
  },[start,end,holidays,excludeHolidays]);

  const added = useMemo(()=>{ const d1=addDaysISO(base, op*(days + weeks*7)); const d2=addMonthsISO(d1, op*months); return addYearsISO(d2, op*years); },[base,days,weeks,months,years,op]);
  const age = useMemo(()=>{ const ymd=diffYMD(birth, ageAsOf); const totalDays=Math.abs(diffCalendarDays(birth, ageAsOf)); const weeksRem=formatDurationSummary(totalDays); return { ymd, totalDays, weeksRem }; },[birth,ageAsOf]);
  const bizOnly = useMemo(()=>countBusinessDays(start,end,{holidays: excludeHolidays?holidays:[], excludeWeekends:true, includeStart:false, includeEnd:true}),[start,end,holidays,excludeHolidays]);
  const bizAdd = useMemo(()=>addBusinessDaysISO(base, Math.abs(days)+(Math.abs(weeks)*7), excludeHolidays?holidays:[]),[base,days,weeks,holidays,excludeHolidays]);

  const modeBtn = (m:Mode, label:string) => <Button variant={mode===m?"default":"outline"} size="sm" onClick={()=>setMode(m)}>{label}</Button>;

  return (<div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
    <Breadcrumbs items={[{label:common("nav.date"),href:"/date"},{label:t("smartDateCalculator")}]} className="mb-6" />
    <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t("smartDateCalculator")}</h1>
    <p className="text-muted-foreground mb-6">{t("smartDateCalculatorDesc")}</p>

    <div className="flex flex-wrap gap-2 mb-6">
      {modeBtn("between", t("betweenDates"))}
      {modeBtn("add", t("addSubtract"))}
      {modeBtn("age", t("ageCalculator"))}
      {modeBtn("business", t("businessDaysMode"))}
    </div>

    <Card className="mb-6">
      <CardContent className="p-4 sm:p-5 flex flex-wrap gap-4 items-end">
        <label className="text-sm block min-w-[220px]">{t("country")}
          <select value={country} onChange={(e)=>setCountry(e.target.value)} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
            {COUNTRY_OPTIONS.map((c)=><option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm pb-2"><input type="checkbox" checked={excludeHolidays} onChange={(e)=>setExcludeHolidays(e.target.checked)} /> {t("excludePublicHolidays")}</label>
        <div className="text-xs text-muted-foreground pb-2">{excludeHolidays ? (holidayStatus==="loading"?t("loading"): holidayStatus==="error"?t("holidayLoadError") : `${holidays.length} ${t("holidaysLoaded")} (${t("holidaysSource")}: Nager.Date)`) : t("weekendsOnly")}</div>
      </CardContent>
    </Card>

    {mode==="between" && <Card><CardContent className="p-4 sm:p-8 space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="text-sm font-medium block">{t("startDate")}<Input type="date" value={start} onChange={e=>setStart(e.target.value)} className="mt-1.5" /></label>
        <label className="text-sm font-medium block">{t("endDate")}<Input type="date" value={end} onChange={e=>setEnd(e.target.value)} className="mt-1.5" /></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border p-4"><div className="text-sm text-muted-foreground">{t("totalCalendarDays")}</div><div className="text-2xl font-bold">{between.absDays}</div></div>
        <div className="rounded-xl border p-4"><div className="text-sm text-muted-foreground">{t("weeksAndDays")}</div><div className="text-2xl font-bold">{between.weeksRem.weeks}w {between.weeksRem.remainingDays}d</div></div>
        <div className="rounded-xl border p-4"><div className="text-sm text-muted-foreground">{t("monthsAndDays")}</div><div className="text-2xl font-bold">{between.totalMonths}m {between.ymd.days}d</div></div>
        <div className="rounded-xl border p-4"><div className="text-sm text-muted-foreground">{t("businessDaysResult")}</div><div className="text-2xl font-bold">{between.biz.businessDays}</div></div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
        <div className="rounded-lg border p-3"><div className="text-muted-foreground">{t("yearsMonthsDays")}</div><div className="font-semibold">{between.ymd.years}y {between.ymd.months}m {between.ymd.days}d</div></div>
        <div className="rounded-lg border p-3"><div className="text-muted-foreground">{t("weekendDays")}</div><div className="font-semibold">{between.biz.weekendDays}</div></div>
        <div className="rounded-lg border p-3"><div className="text-muted-foreground">{t("publicHolidaysExcluded")}</div><div className="font-semibold">{between.biz.holidayDays}</div></div>
        <div className="rounded-lg border p-3"><div className="text-muted-foreground">{t("direction")}</div><div className="font-semibold">{between.sign>=0?t("forward"):t("backward")}</div></div>
      </div>
      <p className="text-xs text-muted-foreground">{t("betweenExplain")} {t("startLabel")}: {fmt(start)}. {t("endLabel")}: {fmt(end)}.</p>
    </CardContent></Card>}

    {mode==="add" && <Card><CardContent className="p-4 sm:p-8 space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="text-sm font-medium block">{t("startDate")}<Input type="date" value={base} onChange={e=>setBase(e.target.value)} className="mt-1.5" /></label>
        <div className="flex gap-2 items-end"><Button variant={op===1?"default":"outline"} onClick={()=>setOp(1)}>{t("add")}</Button><Button variant={op===-1?"default":"outline"} onClick={()=>setOp(-1)}>{t("subtract")}</Button></div>
      </div>
      <div className="grid sm:grid-cols-4 gap-3">{([{label:t("daysLabel"),v:days,s:setDays},{label:t("weeksLabel"),v:weeks,s:setWeeks},{label:t("monthsLabel"),v:months,s:setMonths},{label:t("yearsLabel"),v:years,s:setYears}] as const).map((f)=>(<label key={f.label} className="text-sm block">{f.label}<Input type="number" min={0} value={f.v} onChange={e=>f.s(Number(e.target.value)||0)} className="mt-1.5" /></label>))}</div>
      <div className="rounded-2xl bg-primary/5 border border-primary/10 p-6 text-center"><p className="text-sm text-muted-foreground mb-1">{t("resultDate")}</p><p className="text-3xl font-bold">{added}</p><p className="text-sm text-muted-foreground mt-1">{fmt(added)}</p></div>
      <p className="text-xs text-muted-foreground">{t("addExplain")}</p>
    </CardContent></Card>}

    {mode==="age" && <Card><CardContent className="p-4 sm:p-8 space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="text-sm font-medium block">{t("birthDate")}<Input type="date" value={birth} onChange={e=>setBirth(e.target.value)} className="mt-1.5" /></label>
        <label className="text-sm font-medium block">{t("asOfDate")}<Input type="date" value={ageAsOf} onChange={e=>setAgeAsOf(e.target.value)} className="mt-1.5" /></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border p-4"><div className="text-sm text-muted-foreground">{t("age")}</div><div className="text-2xl font-bold">{age.ymd.years}y {age.ymd.months}m {age.ymd.days}d</div></div>
        <div className="rounded-xl border p-4"><div className="text-sm text-muted-foreground">{t("totalCalendarDays")}</div><div className="text-2xl font-bold">{age.totalDays}</div></div>
        <div className="rounded-xl border p-4"><div className="text-sm text-muted-foreground">{t("weeksAndDays")}</div><div className="text-2xl font-bold">{age.weeksRem.weeks}w {age.weeksRem.remainingDays}d</div></div>
        <div className="rounded-xl border p-4"><div className="text-sm text-muted-foreground">{t("totalMonths")}</div><div className="text-2xl font-bold">{age.ymd.years*12 + age.ymd.months}</div></div>
      </div>
      <p className="text-xs text-muted-foreground">{t("ageExplain")}</p>
    </CardContent></Card>}

    {mode==="business" && <Card><CardContent className="p-4 sm:p-8 space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="text-sm font-medium block">{t("startDate")}<Input type="date" value={start} onChange={e=>setStart(e.target.value)} className="mt-1.5" /></label>
        <label className="text-sm font-medium block">{t("endDate")}<Input type="date" value={end} onChange={e=>setEnd(e.target.value)} className="mt-1.5" /></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border p-4"><div className="text-sm text-muted-foreground">{t("businessDaysResult")}</div><div className="text-2xl font-bold">{bizOnly.businessDays}</div></div>
        <div className="rounded-xl border p-4"><div className="text-sm text-muted-foreground">{t("totalCalendarDays")}</div><div className="text-2xl font-bold">{bizOnly.totalCalendarDays}</div></div>
        <div className="rounded-xl border p-4"><div className="text-sm text-muted-foreground">{t("weekendDays")}</div><div className="text-2xl font-bold">{bizOnly.weekendDays}</div></div>
        <div className="rounded-xl border p-4"><div className="text-sm text-muted-foreground">{t("publicHolidaysExcluded")}</div><div className="text-2xl font-bold">{bizOnly.holidayDays}</div></div>
      </div>
      <div className="border-t pt-4">
        <h2 className="text-base font-semibold mb-3">{t("addBusinessDays")}</h2>
        <div className="grid sm:grid-cols-3 gap-3 items-end">
          <label className="text-sm block">{t("startDate")}<Input type="date" value={base} onChange={e=>setBase(e.target.value)} className="mt-1.5" /></label>
          <label className="text-sm block">{t("businessDaysToAdd")}<Input type="number" min={0} value={days} onChange={e=>setDays(Number(e.target.value)||0)} className="mt-1.5" /></label>
          <div className="rounded-xl border p-3"><div className="text-xs text-muted-foreground">{t("resultDate")}</div><div className="font-semibold">{bizAdd}</div></div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{t("businessDaysExplain")}</p>
    </CardContent></Card>}
  </div>);
}
