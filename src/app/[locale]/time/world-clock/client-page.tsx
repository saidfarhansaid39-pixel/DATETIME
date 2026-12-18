"use client";

import { useTranslations } from "next-intl";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cities } from "@/lib/data";
import { useState, useEffect } from "react";
import { Link } from "@/i18n/navigation";
import { Search, Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const TOP_CITIES = [...cities].sort((a, b) => b.population - a.population).slice(0, 20).map((c) => c.slug);
const ADDABLE_CITIES = [...cities].sort((a, b) => b.population - a.population).slice(0, 120);
const STORAGE_KEY = "uh_world_clock_cities";

function getCurrentUtcOffset(timeZone: string): number {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const values: Record<string, number> = {};
  for (const { type, value } of parts) {
    if (type !== "literal") values[type] = parseInt(value, 10);
  }
  const localEpoch = Date.UTC(
    values.year,
    values.month - 1,
    values.day,
    values.hour,
    values.minute,
    values.second,
  );
  return Math.round(((localEpoch - now.getTime()) / 3_600_000) * 100) / 100;
}

export default function WorldClockClient() {
  const t = useTranslations("time");
  const commonT = useTranslations("common");
  const [times, setTimes] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(TOP_CITIES);
  const [sort, setSort] = useState<"time" | "name" | "offset">("offset");
  const [showTimezone, setShowTimezone] = useState(true);
  const [showDate, setShowDate] = useState(false);
  const [toAdd, setToAdd] = useState(ADDABLE_CITIES[20]?.slug ?? "");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed) && parsed.length > 0) setSelectedSlugs(parsed);
      }
    } catch { /* ignore malformed storage */ }
  }, []);

  useEffect(() => {
    const update = () => {
      const newTimes: Record<string, string> = {};
      cities.forEach((city) => {
        newTimes[city.slug] = new Date().toLocaleTimeString("en-US", {
          timeZone: city.timezone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        });
      });
      setTimes(newTimes);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  const save = (next: string[]) => {
    setSelectedSlugs(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
  };
  const addCity = () => {
    if (!toAdd || selectedSlugs.includes(toAdd)) return;
    save([...selectedSlugs, toAdd]);
  };
  const removeCity = (slug: string) => save(selectedSlugs.filter((s) => s !== slug));

  const base = query
    ? cities.filter((c) =>
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.countryName.toLowerCase().includes(query.toLowerCase()))
    : cities.filter((c) => selectedSlugs.includes(c.slug));

  const filtered = [...base].sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name);
    if (sort === "offset") return getCurrentUtcOffset(a.timezone) - getCurrentUtcOffset(b.timezone);
    return (times[a.slug] ?? "").localeCompare(times[b.slug] ?? "");
  });

  const dates: Record<string, string> = {};
  filtered.forEach((c) => {
    dates[c.slug] = new Intl.DateTimeFormat("en-US", {
      timeZone: c.timezone, weekday: "short", month: "short", day: "numeric",
    }).format(new Date());
  });

  const chartData = [...filtered]
    .map((city) => ({ name: city.name, offset: getCurrentUtcOffset(city.timezone) }))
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
      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t("worldClock")}</h1>
      <p className="text-lg text-muted-foreground mb-8">{t("worldClockDesc")}</p>

      <Card className="mb-6">
        <CardContent className="p-4 sm:p-5">
          <div className="flex flex-wrap items-end gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input type="search" placeholder="Search all cities..." value={query}
                onChange={(e) => setQuery(e.target.value)} className="pl-10 rounded-xl" />
            </div>
            <label className="text-sm block">Sort by
              <select value={sort} onChange={(e) => setSort(e.target.value as "time" | "name" | "offset")}
                className="mt-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm">
                <option value="offset">UTC offset</option>
                <option value="time">Local time</option>
                <option value="name">City name</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm pb-2">
              <input type="checkbox" checked={showTimezone} onChange={(e) => setShowTimezone(e.target.checked)} /> Timezone
            </label>
            <label className="flex items-center gap-2 text-sm pb-2">
              <input type="checkbox" checked={showDate} onChange={(e) => setShowDate(e.target.checked)} /> Local date
            </label>
          </div>
          {!query && (
            <div className="flex flex-wrap items-end gap-3 mt-4 pt-4 border-t border-border">
              <label className="text-sm block flex-1 min-w-[200px]">Add a city to your clock
                <select value={toAdd} onChange={(e) => setToAdd(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
                  {ADDABLE_CITIES.filter((c) => !selectedSlugs.includes(c.slug)).map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}, {c.countryName}</option>
                  ))}
                </select>
              </label>
              <Button onClick={addCity} size="sm"><Plus className="h-4 w-4 mr-1" /> Add</Button>
              <Button onClick={() => save(TOP_CITIES)} size="sm" variant="outline">Reset</Button>
              <span className="text-xs text-muted-foreground pb-2">{selectedSlugs.length} cities saved in this browser</span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardContent className="p-4 sm:p-5">
          <CardTitle className="text-lg mb-4">🌐 UTC Offset Comparison</CardTitle>
          <div style={{ height: Math.max(256, chartData.length * 24) }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={chartData} margin={{ top: 5, right: 12, left: 4, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" width={84} tick={{ fontSize: 10 }} tickFormatter={(v: string) => (v.length > 12 ? v.slice(0, 11) + "…" : v)} />
                <Tooltip formatter={(value) => { const v = Number(value ?? 0); return [`UTC${v >= 0 ? "+" : ""}${v.toFixed(1)}`, "Offset"]; }} />
                <Bar dataKey="offset" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((city) => (
          <Card key={city.slug} className="h-full hover:border-primary/20 hover:shadow-lg transition-all group">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <Link href={`/time/city/${city.slug}`} className="font-semibold hover:text-primary transition-colors">
                    {city.name}
                  </Link>
                  <p className="text-xs text-muted-foreground mt-0.5">{city.countryName}</p>
                </div>
                {!query && (
                  <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => removeCity(city.slug)} aria-label={`Remove ${city.name}`}>
                    <X className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
              <p className="text-2xl font-bold tabular-nums tracking-tight">{times[city.slug] || "--:--:--"}</p>
              {showDate && <p className="text-xs text-muted-foreground mt-1">{dates[city.slug]}</p>}
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <Badge variant="outline" className="text-xs">UTC{getCurrentUtcOffset(city.timezone) >= 0 ? "+" : ""}{getCurrentUtcOffset(city.timezone)}</Badge>
                {showTimezone && <Badge variant="secondary" className="text-xs">{city.timezone.split("/").pop()?.replace(/_/g, " ")}</Badge>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {filtered.length === 0 && <p className="text-center text-muted-foreground py-12">No cities to show. Add one above or clear your search.</p>}
    </div>
    </ErrorBoundary>
  );
}
