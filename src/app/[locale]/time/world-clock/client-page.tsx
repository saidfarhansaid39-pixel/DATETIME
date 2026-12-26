"use client";

import { useTranslations, useLocale } from "next-intl";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cities } from "@/lib/data";
import { Link } from "@/i18n/navigation";
import { Search, Plus, X, ArrowUp, ArrowDown, Check, Share2, Sun, Moon, Clock } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useNow } from "@/hooks/use-now";
import { useSearchParams } from "next/navigation";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "@/components/charts/lazy-recharts";
import { formatUtcOffset, getTimeZoneOffsetMinutes, isDSTActive, isDayTimeInZone, getTimeZoneParts } from "@/lib/time-utils";
import { getNextTimeZoneTransition, type TimeZoneTransition } from "@/lib/dst-transitions";
import { copyToClipboard } from "@/lib/share-state";

const TOP_CITIES = [...cities].sort((a, b) => b.population - a.population).slice(0, 20).map((c) => c.slug);
const ADDABLE_CITIES = Array.from(new Map([...cities].sort((a, b) => b.population - a.population).map((c) => [c.slug, c])).values()).slice(0, 160);
const STORAGE_KEY = "uh_world_clock_cities";
const PREF_KEY = "uh_world_clock_prefs";
const CITY_BY_SLUG = new Map(cities.map((c) => [c.slug, c]));

function parseCityList(raw: string | null): string[] {
  if (!raw) return [];
  return raw.split(",").map((s) => s.trim()).filter((s) => CITY_BY_SLUG.has(s));
}

export default function WorldClockClient() {
  const t = useTranslations("time");
  const commonT = useTranslations("common");
  const x = useTranslations("toolExtras");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const now = useNow(1000);
  const [query, setQuery] = useState("");
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(TOP_CITIES);
  const [sort, setSort] = useState<"time" | "name" | "offset">("offset");
  const [showTimezone, setShowTimezone] = useState(true);
  const [showDate, setShowDate] = useState(true);
  const [hour12, setHour12] = useState(false);
  const [toAdd, setToAdd] = useState(ADDABLE_CITIES[20]?.slug ?? "");
  const [copied, setCopied] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const urlCities = parseCityList(searchParams.get("cities") || searchParams.get("c"));
    const urlHour = searchParams.get("h");
    Promise.resolve().then(() => {
      if (cancelled) return;
      let nextHour12 = false;
      let nextSlugs = TOP_CITIES;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as string[];
          if (Array.isArray(parsed) && parsed.length > 0) nextSlugs = parsed.filter((s) => CITY_BY_SLUG.has(s));
        }
        const prefs = JSON.parse(localStorage.getItem(PREF_KEY) || "{}") as { hour12?: boolean; sort?: "time" | "name" | "offset"; showTimezone?: boolean; showDate?: boolean };
        if (typeof prefs.hour12 === "boolean") nextHour12 = prefs.hour12;
        if (prefs.sort) setSort(prefs.sort);
        if (typeof prefs.showTimezone === "boolean") setShowTimezone(prefs.showTimezone);
        if (typeof prefs.showDate === "boolean") setShowDate(prefs.showDate);
      } catch { /* ignore */ }
      if (urlCities.length > 0) nextSlugs = urlCities;
      if (urlHour === "12") nextHour12 = true;
      if (urlHour === "24") nextHour12 = false;
      setSelectedSlugs(nextSlugs.length > 0 ? nextSlugs : TOP_CITIES);
      setHour12(nextHour12);
      setHydrated(true);
    });
    return () => { cancelled = true; };
  }, [searchParams]);



  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedSlugs));
      localStorage.setItem(PREF_KEY, JSON.stringify({ hour12, sort, showTimezone, showDate }));
    } catch { /* ignore */ }
  }, [selectedSlugs, hour12, sort, showTimezone, showDate, hydrated]);

  const shareUrl = useMemo(() => {
    if (!hydrated || typeof window === "undefined") return "";
    const url = new URL(window.location.href);
    url.search = "";
    if (selectedSlugs.length > 0) url.searchParams.set("cities", selectedSlugs.join(","));
    url.searchParams.set("h", hour12 ? "12" : "24");
    return url.toString();
  }, [selectedSlugs, hour12, hydrated]);

  const save = (next: string[]) => setSelectedSlugs(next.filter((s) => CITY_BY_SLUG.has(s)));

  const addCity = () => {
    if (!toAdd || selectedSlugs.includes(toAdd)) return;
    save([...selectedSlugs, toAdd]);
  };
  const removeCity = (slug: string) => save(selectedSlugs.filter((s) => s !== slug));
  const move = (slug: string, dir: -1 | 1) => {
    const idx = selectedSlugs.indexOf(slug);
    if (idx < 0) return;
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= selectedSlugs.length) return;
    const next = [...selectedSlugs];
    [next[idx], next[nextIdx]] = [next[nextIdx], next[idx]];
    save(next);
  };

  const copyLink = async () => {
    const ok = await copyToClipboard(shareUrl);
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 1500); }
  };

  const base = query
    ? cities.filter((c) =>
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.countryName.toLowerCase().includes(query.toLowerCase()) ||
        c.countryCode.toLowerCase().includes(query.toLowerCase()))
    : selectedSlugs.map((s) => CITY_BY_SLUG.get(s)).filter(Boolean) as typeof cities;

  // Transition lists are cached per timezone in dst-transitions.ts, so this is map lookups only.
  const nextChanges = new Map<string, TimeZoneTransition | null>();
  for (const city of base) {
    if (!nextChanges.has(city.timezone)) {
      nextChanges.set(city.timezone, getNextTimeZoneTransition(city.timezone, now));
    }
  }

  const enriched = base.map((city) => {
    const parts = getTimeZoneParts(now, city.timezone);
    const offsetMinutes = getTimeZoneOffsetMinutes(now, city.timezone);
    const time = new Intl.DateTimeFormat(locale, { timeZone: city.timezone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12 }).format(now);
    const date = new Intl.DateTimeFormat(locale, { timeZone: city.timezone, weekday: "short", year: "numeric", month: "short", day: "numeric" }).format(now);
    const dst = isDSTActive(now, city.timezone);
    const day = isDayTimeInZone(now, city.timezone);
    const nextChange = nextChanges.get(city.timezone) ?? null;
    return { city, parts, offsetMinutes, time, date, dst, day, nextChange };
  });

  const filtered = [...enriched].sort((a, b) => {
    if (sort === "name") return a.city.name.localeCompare(b.city.name);
    if (sort === "offset") return a.offsetMinutes - b.offsetMinutes || a.city.name.localeCompare(b.city.name);
    // sort by local time: compare hour/min/sec in zone
    const ka = a.parts.hour * 3600 + a.parts.minute * 60 + a.parts.second;
    const kb = b.parts.hour * 3600 + b.parts.minute * 60 + b.parts.second;
    return ka - kb || a.city.name.localeCompare(b.city.name);
  });

  const chartData = [...filtered]
    .map((r) => ({ name: r.city.name, offset: r.offsetMinutes / 60 }))
    .sort((a, b) => a.offset - b.offset);

  return (
    <ErrorBoundary type="time">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: commonT("nav.time"), href: "/time" },
          { label: t("worldClock") },
        ]}
        className="mb-6"
      />
      <div className="flex flex-wrap items-start justify-between gap-4 mb-2">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t("worldClock")}</h1>
          <p className="text-lg text-muted-foreground">{t("worldClockDesc")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setHour12((v) => !v)} aria-pressed={hour12}>
            <Clock className="h-4 w-4 me-1" /> {hour12 ? "12h" : "24h"}
          </Button>
          <Button variant="outline" size="sm" onClick={copyLink} disabled={!hydrated || !shareUrl}>
            {copied ? <Check className="h-4 w-4 me-1" /> : <Share2 className="h-4 w-4 me-1" />}
            {copied ? (x("copied")) : (x("copyLink"))}
          </Button>
        </div>
      </div>

      <Card className="mb-6 mt-6">
        <CardContent className="p-4 sm:p-5">
          <div className="flex flex-wrap items-end gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute start-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input type="search" placeholder={x("worldSearchAll")} value={query}
                onChange={(e) => setQuery(e.target.value)} className="ps-10 rounded-xl" />
            </div>
            <label className="text-sm block">{x("sortBy")}
              <select value={sort} onChange={(e) => setSort(e.target.value as "time" | "name" | "offset")}
                className="mt-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm">
                <option value="offset">{x("utcOffset")}</option>
                <option value="time">{x("localTime")}</option>
                <option value="name">{x("cityName")}</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm pb-2">
              <input type="checkbox" checked={showTimezone} onChange={(e) => setShowTimezone(e.target.checked)} /> {x("timezone")}
            </label>
            <label className="flex items-center gap-2 text-sm pb-2">
              <input type="checkbox" checked={showDate} onChange={(e) => setShowDate(e.target.checked)} /> {x("localDate")}
            </label>
          </div>
          {!query && (
            <div className="flex flex-wrap items-end gap-3 mt-4 pt-4 border-t border-border">
              <label className="text-sm block flex-1 min-w-[200px]">{x("addCity")}
                <select value={toAdd} onChange={(e) => setToAdd(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
                  {ADDABLE_CITIES.filter((c) => !selectedSlugs.includes(c.slug)).map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}, {c.countryName}</option>
                  ))}
                </select>
              </label>
              <Button onClick={addCity} size="sm"><Plus className="h-4 w-4 me-1" /> {x("add")}</Button>
              <Button onClick={() => save(TOP_CITIES)} size="sm" variant="outline">{x("reset")}</Button>
              <span className="text-xs text-muted-foreground pb-2">{selectedSlugs.length} {x("savedCities")}</span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardContent className="p-4 sm:p-5">
          <h2 className="text-lg font-semibold leading-tight tracking-tight mb-4">{x("utcOffsetComparison")}</h2>
          <div style={{ height: Math.max(256, chartData.length * 24) }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={chartData} margin={{ top: 5, right: 12, left: 4, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" width={84} tick={{ fontSize: 10 }} tickFormatter={(v: string) => (v.length > 12 ? v.slice(0, 11) + "…" : v)} />
                <Tooltip formatter={(value: unknown) => { const v = Number(value ?? 0); return [`UTC${v >= 0 ? "+" : ""}${v.toFixed(1)}`, "UTC"]; }} />
                <Bar dataKey="offset" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map(({ city, offsetMinutes, time, date, dst, day, nextChange }, index) => (
          <Card key={city.slug} className="h-full hover:border-primary/20 hover:shadow-lg transition-all group">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="min-w-0">
                  <Link href={`/time/city/${city.slug}`} className="font-semibold hover:text-primary transition-colors">
                    {city.name}
                  </Link>
                  <p className="text-xs text-muted-foreground mt-0.5">{city.countryName}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-muted-foreground" aria-label={day ? x("daytime") : x("nighttime")} title={day ? x("daytime") : x("nighttime")}>
                    {day ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-indigo-400" />}
                  </span>
                  {!query && (
                    <>
                      <Button size="icon" variant="ghost" className="h-11 w-11 sm:h-7 sm:w-7" onClick={() => move(city.slug, -1)} disabled={index === 0} aria-label={`${x("moveUp")} ${city.name}`}>
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-11 w-11 sm:h-7 sm:w-7" onClick={() => move(city.slug, 1)} disabled={index === filtered.length - 1} aria-label={`${x("moveDown")} ${city.name}`}>
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-11 w-11 sm:h-7 sm:w-7" onClick={() => removeCity(city.slug)} aria-label={`${x("remove")} ${city.name}`}>
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
              <p className="text-2xl font-bold tabular-nums tracking-tight">{time}</p>
              {showDate && <p className="text-xs text-muted-foreground mt-1">{date}</p>}
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <Badge variant="outline" className="text-xs">{formatUtcOffset(offsetMinutes)}</Badge>
                {dst && <Badge variant="secondary" className="text-xs">DST</Badge>}
                {showTimezone && <Badge variant="secondary" className="text-xs">{city.timezone}</Badge>}
              </div>
              {nextChange && nextChange.utcMs - now.getTime() < 120 * 86400000 && (
                <p className="text-[11px] text-muted-foreground mt-2">
                  ⏩ <Link href="/time/changes" className="hover:text-primary hover:underline">{x("wcNextChange")}: {nextChange.localDate}</Link>
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      {filtered.length === 0 && <p className="text-center text-muted-foreground py-12">{x("noCities")}</p>}
    </div>
    </ErrorBoundary>
  );
}
