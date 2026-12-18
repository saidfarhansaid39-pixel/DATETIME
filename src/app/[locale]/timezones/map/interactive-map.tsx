"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";

export type MapCity = {
  slug: string;
  name: string;
  lat: number;
  lng: number;
  timezone: string;
  countryName: string;
};

const W = 720;
const H = 360;

function offsetAt(tz: string, date: Date): number {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    }).formatToParts(date);
    const v: Record<string, number> = {};
    for (const p of parts) if (p.type !== "literal") v[p.type] = parseInt(p.value, 10);
    const local = Date.UTC(v.year, v.month - 1, v.day, v.hour, v.minute, v.second);
    return Math.round(((local - date.getTime()) / 3_600_000) * 100) / 100;
  } catch {
    return 0;
  }
}

function bandColor(offset: number): string {
  const hue = Math.round(((offset + 12) / 26) * 300);
  return `hsl(${hue} 65% 55% / 0.35)`;
}

export default function InteractiveTimezoneMap({ cities }: { cities: MapCity[] }) {
  const [now, setNow] = useState(() => new Date());
  const [selected, setSelected] = useState(cities[0]?.slug ?? "");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const city = cities.find((c) => c.slug === selected) ?? cities[0];
  const filtered = query
    ? cities.filter((c) => `${c.name} ${c.countryName}`.toLowerCase().includes(query.toLowerCase()))
    : cities;

  const info = useMemo(() => {
    if (!city) return null;
    const current = offsetAt(city.timezone, now);
    const jan = offsetAt(city.timezone, new Date(Date.UTC(now.getUTCFullYear(), 0, 15, 12)));
    const jul = offsetAt(city.timezone, new Date(Date.UTC(now.getUTCFullYear(), 6, 15, 12)));
    const time = new Intl.DateTimeFormat("en-US", {
      timeZone: city.timezone,
      weekday: "short", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    }).format(now);
    return { current, observesDst: Math.abs(jan - jul) >= 0.5, time };
  }, [city, now]);

  return (
    <Card className="mb-8">
      <CardContent className="p-5 sm:p-6">
        <CardTitle className="text-xl mb-2">Interactive time zone map</CardTitle>
        <p className="text-sm text-muted-foreground mb-5">
          Click a city marker to see its current local time and UTC offset. Coloured bands show standard UTC offsets;
          boundaries are approximate and political borders can shift them.
        </p>

        <div className="grid lg:grid-cols-[1fr_280px] gap-5">
          <div className="overflow-x-auto rounded-xl border border-border bg-muted/20 p-2">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[520px]" role="img" aria-label="World time zone map with city markers">
              {Array.from({ length: 27 }, (_, i) => i - 12).map((offset) => {
                const x = ((offset * 15 - 7.5 + 180) / 360) * W;
                return <rect key={offset} x={x} y={0} width={(15 / 360) * W} height={H} fill={bandColor(offset)} />;
              })}
              {Array.from({ length: 11 }, (_, i) => -90 + i * 18).map((lat) => {
                const y = ((90 - lat) / 180) * H;
                return <line key={`lat${lat}`} x1={0} y1={y} x2={W} y2={y} stroke="currentColor" strokeOpacity={0.12} strokeWidth={1} />;
              })}
              {Array.from({ length: 13 }, (_, i) => -180 + i * 30).map((lng) => {
                const x = ((lng + 180) / 360) * W;
                return <line key={`lng${lng}`} x1={x} y1={0} x2={x} y2={H} stroke="currentColor" strokeOpacity={0.12} strokeWidth={1} />;
              })}
              <line x1={W / 2} y1={0} x2={W / 2} y2={H} stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 4" />
              {cities.map((c) => {
                const x = ((c.lng + 180) / 360) * W;
                const y = ((90 - c.lat) / 180) * H;
                const active = c.slug === city?.slug;
                return (
                  <g key={c.slug} onClick={() => setSelected(c.slug)} className="cursor-pointer" role="button" aria-label={`Select ${c.name}`}>
                    <circle cx={x} cy={y} r={active ? 6 : 3.5} fill={active ? "#ef4444" : "#22c55e"} stroke="white" strokeWidth={active ? 2 : 1} />
                    {active && <text x={x + 9} y={y + 4} fontSize={11} fill="currentColor" className="font-medium">{c.name}</text>}
                  </g>
                );
              })}
              <text x={6} y={H - 8} fontSize={10} fill="currentColor" opacity={0.6}>180°W</text>
              <text x={W / 2 - 12} y={H - 8} fontSize={10} fill="currentColor" opacity={0.6}>0°</text>
              <text x={W - 42} y={H - 8} fontSize={10} fill="currentColor" opacity={0.6}>180°E</text>
            </svg>
          </div>

          <div className="space-y-4">
            <Input type="search" placeholder="Find a city..." value={query} onChange={(e) => setQuery(e.target.value)} />
            <div className="max-h-52 overflow-y-auto rounded-lg border border-border divide-y divide-border">
              {filtered.slice(0, 40).map((c) => (
                <button key={c.slug} type="button" onClick={() => setSelected(c.slug)}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-accent ${c.slug === city?.slug ? "bg-accent font-medium" : ""}`}>
                  {c.name} <span className="text-muted-foreground text-xs">· {c.countryName}</span>
                </button>
              ))}
              {filtered.length === 0 && <p className="p-3 text-sm text-muted-foreground">No matching city on the map.</p>}
            </div>
            {city && info && (
              <div className="rounded-xl border border-border p-4 space-y-2">
                <p className="font-semibold">{city.name}, {city.countryName}</p>
                <p className="text-2xl font-bold tabular-nums">{info.time}</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">UTC{info.current >= 0 ? "+" : ""}{info.current}</Badge>
                  <Badge variant="outline">{info.observesDst ? "Observes DST" : "No DST"}</Badge>
                </div>
                <Link href={`/time/city/${city.slug}`} className="inline-block text-sm text-primary hover:underline">Full city time info →</Link>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
