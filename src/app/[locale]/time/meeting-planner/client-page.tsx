"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cities } from "@/lib/data";
import { copyToClipboard, decodeSharePayload, encodeSharePayload } from "@/lib/share-state";
import { detectLocalTimeIssue, formatUtcOffset, getTimeZoneOffsetMinutes, getTimeZoneParts } from "@/lib/time-utils";
import { Check, Copy, Download, Plus, Share2, Trash2 } from "lucide-react";

type Participant = { id: string; citySlug: string; workStart: number; workEnd: number; workDays: number[] };
type PlanState = { date: string; duration: number; participants: Participant[]; slot?: number };

const CITY_OPTIONS = [...cities].sort((a, b) => b.population - a.population).slice(0, 250);
const CITY_BY_SLUG = new Map(cities.map((c) => [c.slug, c]));
const DEFAULT_WORK_DAYS = [1, 2, 3, 4, 5];
const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function uid() { return Math.random().toString(36).slice(2, 9); }
function clamp(n: number, min: number, max: number, fallback: number) { return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback; }
function isISODate(s: string) { return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(`${s}T00:00:00Z`)); }

function defaultParticipants(): Participant[] {
  return [
    { id: "p-new-york", citySlug: "new-york", workStart: 9, workEnd: 17, workDays: [...DEFAULT_WORK_DAYS] },
    { id: "p-london", citySlug: "london", workStart: 9, workEnd: 17, workDays: [...DEFAULT_WORK_DAYS] },
    { id: "p-tokyo", citySlug: "tokyo", workStart: 9, workEnd: 17, workDays: [...DEFAULT_WORK_DAYS] },
  ];
}

function parsePlan(raw: string | null): PlanState | null {
  if (!raw) return null;
  const p = decodeSharePayload<Record<string, unknown>>(raw);
  if (!p || typeof p !== "object") return null;
  if (typeof p.date !== "string" || !Array.isArray(p.participants)) return null;
  const participants: Participant[] = p.participants.map((x: unknown, i: number) => {
    const item = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
    return {
      id: typeof item.id === "string" ? item.id : `p-${i}`,
      citySlug: typeof item.citySlug === "string" && CITY_BY_SLUG.has(item.citySlug) ? item.citySlug : "london",
      workStart: clamp(Number(item.workStart ?? 9), 0, 23, 9),
      workEnd: clamp(Number(item.workEnd ?? 17), 1, 24, 17),
      workDays: Array.isArray(item.workDays) ? item.workDays.map(Number).filter((d: number) => Number.isInteger(d) && d >= 0 && d <= 6) : [...DEFAULT_WORK_DAYS],
    };
  }).slice(0, 8);
  if (participants.length < 2) return null;
  return {
    date: isISODate(p.date) ? p.date : new Date().toISOString().slice(0, 10),
    duration: clamp(Number(p.duration ?? 60), 15, 480, 60),
    participants,
    slot: typeof p.slot === "number" && Number.isFinite(p.slot) ? clamp(p.slot, 0, 23, 14) : undefined,
  };
}

function localInfoAtUtc(utc: Date, timeZone: string) {
  const parts = getTimeZoneParts(utc, timeZone);
  const offset = getTimeZoneOffsetMinutes(utc, timeZone);
  const localDate = `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
  const localTime = `${String(parts.hour).padStart(2, "0")}:${String(parts.minute).padStart(2, "0")}`;
  const issue = detectLocalTimeIssue(localDate, localTime, timeZone);
  return { parts, offset, localDate, localTime, issue };
}

function formatLocal(parts: { hour: number; minute: number }, hour12: boolean) {
  const h = parts.hour;
  const m = String(parts.minute).padStart(2, "0");
  if (!hour12) return `${String(h).padStart(2, "0")}:${m}`;
  const ap = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${m} ${ap}`;
}

export default function TimeMeetingPlannerClient() {
  const commonT = useTranslations("common");
  const tTime = useTranslations("time");
  const x = useTranslations("toolExtras");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const [date, setDate] = useState("2000-01-01");
  const [duration, setDuration] = useState(60);
  const [participants, setParticipants] = useState<Participant[]>(defaultParticipants());
  const [userSlot, setSelectedSlot] = useState<number>(14);
  const [copied, setCopied] = useState(false);
  const [hour12, setHour12] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      const plan = parsePlan(searchParams.get("plan"));
      if (plan) {
        setDate(plan.date);
        setDuration(plan.duration);
        setParticipants(plan.participants);
        if (typeof plan.slot === "number") setSelectedSlot(plan.slot);
      } else {
        setDate(new Date().toISOString().slice(0, 10));
      }
    });
    return () => { cancelled = true; };
  }, [searchParams]);

  const slots = useMemo(() => Array.from({ length: 24 }, (_, h) => h), []);

  const evaluation = useMemo(() => {
    const safeDate = isISODate(date) ? date : "2000-01-01";
    return slots.map((utcHour) => {
      const startUtc = new Date(`${safeDate}T${String(utcHour).padStart(2, "0")}:00:00Z`);
      const endUtc = new Date(startUtc.getTime() + duration * 60000);
      const per = participants.map((p) => {
        const city = CITY_BY_SLUG.get(p.citySlug)!;
        const start = localInfoAtUtc(startUtc, city.timezone);
        const end = localInfoAtUtc(endUtc, city.timezone);
        const localHour = start.parts.hour + start.parts.minute / 60;
        const endHour = end.parts.hour + end.parts.minute / 60;
        const workEnd = p.workEnd;
        const withinHours = localHour >= p.workStart && endHour <= workEnd && endHour >= localHour;
        const workDay = p.workDays.includes(new Date(Date.UTC(start.parts.year, start.parts.month - 1, start.parts.day)).getUTCDay());
        const inconvenient = !withinHours && localHour >= Math.max(0, p.workStart - 2) && endHour <= Math.min(24, workEnd + 2) && workDay;
        const issue = start.issue !== "ok" ? start.issue : end.issue;
        return { p, city, start, end, withinHours: withinHours && workDay && issue === "ok", workDay, inconvenient, issue };
      });
      const allOk = per.every((x) => x.withinHours);
      const okCount = per.filter((x) => x.withinHours).length;
      return { utcHour, startUtc, endUtc, per, allOk, okCount };
    });
  }, [slots, date, duration, participants]);

  const bestSlot = useMemo(() => {
    const good = evaluation.filter((s) => s.allOk);
    if (good.length === 0) return null;
    // prefer 14:00 UTC-ish then closest to middle of day
    good.sort((a, b) => Math.abs(a.utcHour - 14) - Math.abs(b.utcHour - 14));
    return good[0];
  }, [evaluation]);

  const selectedSlot = bestSlot && !evaluation.some((s) => s.utcHour === userSlot && s.allOk)
    ? bestSlot.utcHour
    : userSlot;

  const selected = evaluation.find((s) => s.utcHour === selectedSlot) || evaluation[0];

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("plan", encodeSharePayload({ date, duration, participants, slot: selectedSlot } satisfies PlanState));
    return url.toString();
  }, [date, duration, participants, selectedSlot]);

  const copyLink = async () => { const ok = await copyToClipboard(shareUrl); if (ok) { setCopied(true); setTimeout(() => setCopied(false), 1500); } };

  const exportCsv = () => {
    const rows = [["City", "Timezone", "Local start", "Local end", "UTC offset", "Status", "Note"]];
    for (const r of selected.per) {
      rows.push([r.city.name, r.city.timezone, formatLocal(r.start.parts, hour12), formatLocal(r.end.parts, hour12), formatUtcOffset(r.start.offset), r.withinHours ? "Working hours" : r.inconvenient ? "Inconvenient" : "Outside hours", r.issue !== "ok" ? r.issue : r.workDay ? "" : "Non-working day"]);
    }
    const csv = rows.map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `meeting-plan-${date}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const exportIcs = () => {
    const dt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const start = selected.startUtc;
    const end = selected.endUtc;
    const summary = `Meeting (${participants.map((p) => CITY_BY_SLUG.get(p.citySlug)?.name).join(", ")})`;
    const desc = selected.per.map((r) => `${r.city.name}: ${formatLocal(r.start.parts, false)}-${formatLocal(r.end.parts, false)} (${formatUtcOffset(r.start.offset)}) ${r.withinHours ? "OK" : "Outside hours"}`).join("\\n");
    const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//TimeDate//Meeting Planner//EN","BEGIN:VEVENT",`UID:${uid()}@timedate.online`,`DTSTAMP:${dt(new Date())}`,`DTSTART:${dt(start)}`,`DTEND:${dt(end)}`,`SUMMARY:${summary}`,`DESCRIPTION:${desc}`,"END:VEVENT","END:VCALENDAR"].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `meeting-${date}.ics`; a.click(); URL.revokeObjectURL(a.href);
  };

  const updateParticipant = (id: string, patch: Partial<Participant>) => setParticipants((prev) => prev.map((p) => p.id === id ? { ...p, ...patch } : p));
  const removeParticipant = (id: string) => setParticipants((prev) => prev.length <= 2 ? prev : prev.filter((p) => p.id !== id));
  const addParticipant = () => {
    const used = new Set(participants.map((p) => p.citySlug));
    const next = CITY_OPTIONS.find((c) => !used.has(c.slug))?.slug || "paris";
    setParticipants((prev) => [...prev, { id: uid(), citySlug: next, workStart: 9, workEnd: 17, workDays: [...DEFAULT_WORK_DAYS] }].slice(0, 8));
  };

  return (
    <ErrorBoundary type="time">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.time"), href: "/time" }, { label: tTime("meetingPlanner") }]} className="mb-6" />
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">{tTime("meetingPlanner")}</h1>
          <p className="text-lg text-muted-foreground">{x("meetingPlannerLead")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setHour12((v) => !v)}>{hour12 ? "12h" : "24h"}</Button>
          <Button variant="outline" size="sm" onClick={copyLink}>{copied ? <Check className="h-4 w-4 me-1" /> : <Share2 className="h-4 w-4 me-1" />}{copied ? x("copied") : x("copyLink")}</Button>
          <Button variant="outline" size="sm" onClick={exportCsv}><Download className="h-4 w-4 me-1" />CSV</Button>
          <Button variant="outline" size="sm" onClick={exportIcs}><Download className="h-4 w-4 me-1" />ICS</Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] mb-6">
        <Card>
          <CardContent className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap gap-4 items-end">
              <label className="text-sm block">{x("meetingDate")}<Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1.5" /></label>
              <label className="text-sm block">{x("duration")}
                <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="mt-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm">
                  {[15,30,45,60,90,120].map((m) => <option key={m} value={m}>{m} min</option>)}
                </select>
              </label>
              <div className="text-sm text-muted-foreground pb-2">{x("utcSlot")}: <span className="font-medium text-foreground">{String(selectedSlot).padStart(2,"0")}:00 UTC</span></div>
            </div>

            <div className="space-y-3">
              {participants.map((p, idx) => {
                const city = CITY_BY_SLUG.get(p.citySlug)!;
                return (
                  <div key={p.id} className="rounded-xl border border-border p-3 space-y-3">
                    <div className="flex flex-wrap items-center gap-2 justify-between">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="text-xs text-muted-foreground shrink-0">#{idx+1}</span>
                        <select value={p.citySlug} onChange={(e) => updateParticipant(p.id, { citySlug: e.target.value })} className="rounded-lg border border-border bg-background px-3 py-2 text-sm min-w-0 w-full sm:w-auto sm:min-w-[180px]">
                          {CITY_OPTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.name}, {c.countryName}</option>)}
                        </select>
                        <span className="text-xs text-muted-foreground hidden sm:inline">{city.timezone}</span>
                      </div>
                      <Button variant="ghost" size="icon" className="h-11 w-11 sm:h-9 sm:w-9 shrink-0" onClick={() => removeParticipant(p.id)} disabled={participants.length <= 2} aria-label={x("remove")}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                    <div className="flex flex-wrap gap-3 items-end">
                      <label className="text-xs block">{x("workStart")}
                        <select value={p.workStart} onChange={(e) => updateParticipant(p.id, { workStart: Number(e.target.value) })} className="mt-1 rounded-lg border border-border bg-background px-2 py-2.5 sm:py-1.5 text-sm">
                          {Array.from({length:24},(_,i)=><option key={i} value={i}>{String(i).padStart(2,"0")}:00</option>)}
                        </select>
                      </label>
                      <label className="text-xs block">{x("workEnd")}
                        <select value={p.workEnd} onChange={(e) => updateParticipant(p.id, { workEnd: Number(e.target.value) })} className="mt-1 rounded-lg border border-border bg-background px-2 py-2.5 sm:py-1.5 text-sm">
                          {Array.from({length:24},(_,i)=>i+1).map((i)=><option key={i} value={i}>{String(i).padStart(2,"0")}:00</option>)}
                        </select>
                      </label>
                      <div className="text-xs">
                        <div className="mb-1">{x("workDays")}</div>
                        <div className="flex flex-wrap gap-1">
                          {DAY_LABELS.map((label, d) => {
                            const active = p.workDays.includes(d);
                            return <button key={d} type="button" onClick={() => updateParticipant(p.id, { workDays: active ? p.workDays.filter(x=>x!==d) : [...p.workDays,d].sort() })} className={`inline-flex items-center justify-center min-h-10 sm:min-h-7 min-w-10 sm:min-w-0 px-2.5 sm:px-2 py-1 rounded border text-xs ${active ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground"}`}>{label}</button>;
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <Button variant="outline" size="sm" onClick={addParticipant} disabled={participants.length >= 8}><Plus className="h-4 w-4 me-1" />{x("addParticipant")}</Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-5">
            <h2 className="text-lg font-semibold leading-tight tracking-tight mb-3">{x("bestTimes")}</h2>
            {bestSlot ? (
              <div className="mb-4 rounded-xl bg-green-500/10 border border-green-500/20 p-3">
                <p className="font-medium text-green-700 dark:text-green-400">{x("recommended")}: {String(bestSlot.utcHour).padStart(2,"0")}:00 UTC</p>
                <p className="text-sm text-muted-foreground mt-1">{x("allWithinWorkingHours")}</p>
              </div>
            ) : (
              <div className="mb-4 rounded-xl bg-amber-500/10 border border-amber-500/20 p-3">
                <p className="font-medium text-amber-700 dark:text-amber-400">{x("noPerfectSlot")}</p>
                <p className="text-sm text-muted-foreground mt-1">{x("noPerfectSlotDesc")}</p>
              </div>
            )}
            <div className="space-y-2 max-h-[420px] overflow-auto pe-1">
              {evaluation.map((s) => {
                const isBest = bestSlot?.utcHour === s.utcHour;
                const isSelected = selectedSlot === s.utcHour;
                return (
                  <button key={s.utcHour} type="button" onClick={() => setSelectedSlot(s.utcHour)} className={`w-full text-left rounded-lg border px-3 py-2 text-sm transition-colors ${isSelected ? "border-primary bg-primary/5" : "border-border hover:bg-accent/40"}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">{String(s.utcHour).padStart(2,"0")}:00 UTC</span>
                      <div className="flex items-center gap-2">
                        {isBest && <Badge className="bg-green-600">{x("best")}</Badge>}
                        <span className={s.allOk ? "text-green-600" : s.okCount > 0 ? "text-amber-600" : "text-red-500"}>{s.okCount}/{s.per.length}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4 sm:p-5">
          <h2 className="text-lg font-semibold leading-tight tracking-tight mb-4">{x("meetingTimeline")}</h2>
          <div className="overflow-x-auto">
            <div className="min-w-[760px]">
              <div className="grid" style={{ gridTemplateColumns: `180px repeat(24, minmax(28px, 1fr))` }}>
                <div className="text-xs font-medium text-muted-foreground p-2">{x("participant")}</div>
                {slots.map((h) => <div key={h} className={`text-[10px] text-center p-1 border-s border-border/50 ${h===selectedSlot?"bg-primary/10 font-semibold":""}`}>{String(h).padStart(2,"0")}</div>)}
                {participants.map((p) => {
                  const city = CITY_BY_SLUG.get(p.citySlug)!;
                  const row = evaluation;
                  return (
                    <div key={p.id} className="contents">
                      <div className="p-2 border-t border-border text-sm">
                        <div className="font-medium truncate">{city.name}</div>
                        <div className="text-[11px] text-muted-foreground truncate">{city.timezone}</div>
                      </div>
                      {row.map((s) => {
                        const r = s.per.find((x) => x.p.id === p.id)!;
                        const cls = r.withinHours ? "bg-green-500/70" : r.inconvenient ? "bg-amber-400/70" : "bg-slate-300/60 dark:bg-slate-700/60";
                        const title = `${city.name} ${formatLocal(r.start.parts, hour12)} (${formatUtcOffset(r.start.offset)})${r.issue !== "ok" ? ` — ${r.issue}` : ""}${!r.workDay ? " — non-working day" : ""}`;
                        return <button key={s.utcHour} type="button" onClick={() => setSelectedSlot(s.utcHour)} title={title} className={`h-10 border-t border-s border-border/40 ${cls} ${s.utcHour===selectedSlot?"ring-2 ring-primary ring-inset":""}`} aria-label={title} />;
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded bg-green-500/70" />{x("workingHours")}</span>
            <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded bg-amber-400/70" />{x("inconvenient")}</span>
            <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded bg-slate-300/80 dark:bg-slate-700/80" />{x("outsideHours")}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 sm:p-5">
          <h2 className="text-lg font-semibold leading-tight tracking-tight mb-4">{x("selectedSlotDetails")}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {selected.per.map((r) => (
              <div key={r.p.id} className={`rounded-xl border p-3 ${r.withinHours ? "border-green-500/30 bg-green-500/5" : r.inconvenient ? "border-amber-500/30 bg-amber-500/5" : "border-border bg-muted/20"}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">{r.city.name}</p>
                  <Badge variant={r.withinHours ? "default" : "secondary"} className={r.withinHours ? "bg-green-600" : ""}>{r.withinHours ? "OK" : r.inconvenient ? x("inconvenient") : x("outsideHours")}</Badge>
                </div>
                <p className="text-xl font-semibold mt-2 tabular-nums">{formatLocal(r.start.parts, hour12)} <span className="text-sm font-normal text-muted-foreground">→ {formatLocal(r.end.parts, hour12)}</span></p>
                <p className="text-xs text-muted-foreground mt-1">{new Intl.DateTimeFormat(locale, { timeZone: r.city.timezone, weekday: "short", month: "short", day: "numeric" }).format(selected.startUtc)}</p>
                <p className="text-xs text-muted-foreground mt-1">{r.city.timezone} · {formatUtcOffset(r.start.offset)} {r.start.offset !== r.end.offset ? `→ ${formatUtcOffset(r.end.offset)} (DST change)` : ""}</p>
                {r.issue !== "ok" && <p className="text-xs text-amber-600 mt-1">{r.issue === "nonexistent" ? x("nonexistentTime") : x("ambiguousTime")}</p>}
                {!r.workDay && <p className="text-xs text-muted-foreground mt-1">{x("nonWorkingDay")}</p>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
    </ErrorBoundary>
  );
}
