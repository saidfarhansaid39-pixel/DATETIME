"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

type MapCity = {
  slug: string;
  name: string;
  lat: number;
  lng: number;
  timezone: string;
  countryName: string;
};

const W = 720;
const H = 360;
const RAD = Math.PI / 180;

function normalize(lng: number): number {
  return ((((lng + 180) % 360) + 360) % 360) - 180;
}

function declination(date: Date): number {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start) / 86_400_000);
  return -23.44 * Math.cos((2 * Math.PI * (day + 10)) / 365);
}

function elevation(lat: number, lng: number, delta: number, subsolar: number): number {
  const h = normalize(lng - subsolar) * RAD;
  return Math.asin(
    Math.sin(lat * RAD) * Math.sin(delta * RAD) +
    Math.cos(lat * RAD) * Math.cos(delta * RAD) * Math.cos(h)
  ) / RAD;
}

function daylightHours(lat: number, delta: number): number | null {
  const cosH = -Math.tan(lat * RAD) * Math.tan(delta * RAD);
  if (cosH > 1) return 0;
  if (cosH < -1) return 24;
  return (2 * Math.acos(cosH)) / RAD / 15;
}

export default function InteractiveDayNightMap({ cities }: { cities: MapCity[] }) {
  const te = useTranslations("toolExtras");
  const t = useTranslations("toolExtras");
  const [live, setLive] = useState(true);
  const [now, setNow] = useState(() => new Date(Date.UTC(2026, 0, 1, 0, 0, 0)));
  const [manualMinutes, setManualMinutes] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [selected, setSelected] = useState(cities[0]?.slug ?? "");

  useEffect(() => {
    const real = new Date();
    setNow(real);
    setManualMinutes(real.getUTCHours() * 60);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!live || !mounted) return;
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, [live, mounted]);

  const viewDate = useMemo(() => {
    if (live) return now;
    const d = new Date(now);
    d.setUTCHours(Math.floor(manualMinutes / 60), manualMinutes % 60, 0, 0);
    return d;
  }, [live, now, manualMinutes]);

  const delta = declination(viewDate);
  const subsolar = normalize(180 - (viewDate.getUTCHours() * 60 + viewDate.getUTCMinutes()) / 4);
  const city = cities.find((c) => c.slug === selected) ?? cities[0];

  const cells = useMemo(() => {
    const out: { x: number; y: number; lit: boolean }[] = [];
    for (let lat = -90; lat < 90; lat += 10) {
      for (let lng = -180; lng < 180; lng += 10) {
        const lit = elevation(lat + 5, lng + 5, delta, subsolar) > 0;
        out.push({ x: ((lng + 180) / 360) * W, y: ((90 - lat) / 180) * H, lit });
      }
    }
    return out;
  }, [delta, subsolar]);

  const cityInfo = useMemo(() => {
    if (!city) return null;
    const alt = elevation(city.lat, city.lng, delta, subsolar);
    const hours = daylightHours(city.lat, delta);
    const time = new Intl.DateTimeFormat("en-US", {
      timeZone: city.timezone, hour: "2-digit", minute: "2-digit", hour12: false,
    }).format(viewDate);
    let rise = null;
    let set = null;
    if (hours !== null && hours > 0 && hours < 24) {
      const midday = 12 - subsolar / 15;
      rise = ((midday - hours / 2) % 24 + 24) % 24;
      set = ((midday + hours / 2) % 24 + 24) % 24;
    }
    return { alt, hours, time, rise, set };
  }, [city, delta, subsolar, viewDate]);

  const fmtHour = (h: number | null) => h === null ? "—" : `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;

  return (
    <Card className="mb-8">
      <CardContent className="p-5 sm:p-6">
        <CardTitle className="text-xl mb-2">{t("dayNightTitle")}</CardTitle>
        <p className="text-sm text-muted-foreground mb-5">{t("dayNightDesc")}</p>

        <div className="flex flex-wrap items-center gap-3 mb-5">
          <Button size="sm" variant={live ? "default" : "outline"} onClick={() => setLive(true)}>{t("dayNightLive")}</Button>
          <Button size="sm" variant={!live ? "default" : "outline"} onClick={() => setLive(false)}>{t("chooseTime")}</Button>
          <Input
            type="range" min={0} max={1439} step={15}
            value={live ? viewDate.getUTCHours() * 60 + viewDate.getUTCMinutes() : manualMinutes}
            onChange={(e) => { setLive(false); setManualMinutes(Number(e.target.value)); }}
            className="flex-1 min-w-[200px]"
          />
          <span className="font-mono text-sm tabular-nums">
            {String(viewDate.getUTCHours()).padStart(2, "0")}:{String(viewDate.getUTCMinutes()).padStart(2, "0")} UTC
          </span>
        </div>

        <div className="grid lg:grid-cols-[1fr_280px] gap-5">
          <div className="overflow-x-auto rounded-xl border border-border p-2 bg-slate-900">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[520px]" role="img" aria-label={te("dayNightMapAria")}>
              {cells.map((c, i) => (
                <rect key={i} x={c.x} y={c.y} width={W / 36 + 0.5} height={H / 18 + 0.5}
                  fill={c.lit ? "#facc15" : "#1e3a8a"} fillOpacity={c.lit ? 0.55 : 0.72} />
              ))}
              {Array.from({ length: 7 }, (_, i) => -60 + i * 20).map((lat) => {
                const y = ((90 - lat) / 180) * H;
                return <line key={`lat${lat}`} x1={0} y1={y} x2={W} y2={y} stroke="white" strokeOpacity={0.2} />;
              })}
              {Array.from({ length: 13 }, (_, i) => -180 + i * 30).map((lng) => {
                const x = ((lng + 180) / 360) * W;
                return <line key={`lng${lng}`} x1={x} y1={0} x2={x} y2={H} stroke="white" strokeOpacity={0.2} />;
              })}
              {cities.map((c) => {
                const x = ((c.lng + 180) / 360) * W;
                const y = ((90 - c.lat) / 180) * H;
                const lit = elevation(c.lat, c.lng, delta, subsolar) > 0;
                const active = c.slug === city?.slug;
                return (
                  <g key={c.slug} onClick={() => setSelected(c.slug)} className="cursor-pointer" role="button" aria-label={`Select ${c.name}`}>
                    <circle cx={x} cy={y} r={active ? 6 : 3} fill={lit ? "#fbbf24" : "#e2e8f0"} stroke={active ? "#ef4444" : "none"} strokeWidth={active ? 2 : 0} />
                    {active && <text x={x + 9} y={y + 4} fontSize={11} fill="white">{c.name}</text>}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="space-y-4">
            <select value={selected} onChange={(e) => setSelected(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
              {cities.map((c) => <option key={c.slug} value={c.slug}>{c.name}, {c.countryName}</option>)}
            </select>
            {city && cityInfo && (
              <div className="rounded-xl border border-border p-4 space-y-2">
                <p className="font-semibold">{city.name}</p>
                <p className="text-2xl font-bold tabular-nums">{cityInfo.time}</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant={cityInfo.alt > 0 ? "secondary" : "outline"}>
                    {cityInfo.alt > 0 ? t("daylight") : t("night")}
                  </Badge>
                  <Badge variant="outline">Sun {cityInfo.alt.toFixed(1)}°</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{t("dayLength")}: <strong>{cityInfo.hours?.toFixed(1) ?? "—"} h</strong></p>
                <p className="text-sm text-muted-foreground">{t("sunriseApprox")}: {fmtHour(cityInfo.rise)} · {fmtHour(cityInfo.set)}</p>
                <Link href={`/astronomy/sunrise-sunset`} className="inline-block text-sm text-primary hover:underline">Sunrise &amp; sunset details →</Link>
              </div>
            )}
            <p className="text-xs text-muted-foreground">{t("solarDeclination")}: {delta.toFixed(1)}° · {t("subsolarLongitude")}: {subsolar.toFixed(1)}°</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
