"use client";

import { useTranslations } from "next-intl";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cities } from "@/lib/data";
import { useState, useEffect } from "react";
import { Link } from "@/i18n/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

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

  const TOP_CITIES = [...cities].sort((a, b) => b.population - a.population).slice(0, 20).map(c => c.slug);

  const filtered = query
    ? cities.filter(
        (c) =>
          c.name.toLowerCase().includes(query.toLowerCase()) ||
          c.countryName.toLowerCase().includes(query.toLowerCase())
      )
    : cities.filter(c => TOP_CITIES.includes(c.slug));

  const chartData = [...filtered]
    .map((city) => ({
      name: city.name,
      offset: getCurrentUtcOffset(city.timezone),
    }))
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
      <p className="text-lg text-muted-foreground mb-8">{t("worldClockDesc")}</p>

      <div className="relative mb-8 max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search cities..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 rounded-xl"
        />
      </div>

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
        {filtered.map((city, index) => (
          <Link key={`${city.slug}-${index}`} href={`/time/city/${city.slug}`}>
            <Card className="h-full hover:border-primary/20 hover:shadow-lg transition-all group">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <CardTitle className="text-base group-hover:text-primary transition-colors">
                      {city.name}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {city.countryName}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {city.timezone.split("/").pop()?.replace("_", " ")}
                  </Badge>
                </div>
                <p className="text-2xl font-bold tabular-nums tracking-tight">
                  {times[city.slug] || "--:--:--"}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
    </ErrorBoundary>
  );
}
