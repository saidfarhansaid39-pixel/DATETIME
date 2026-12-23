"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cities } from "@/lib/data";
import { calculateSolarPosition, calculateSunTimesUTC, calculateTwilightTimesUTC } from "@/lib/solar-position";
import { formatTimeInZone, getTimeZoneOffsetMinutes } from "@/lib/time-utils";

const sortedCities = [...cities].sort((a, b) => a.name.localeCompare(b.name));

function formatDuration(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

export default function SunCalculatorClient() {
  const te = useTranslations("toolExtras");
  const commonT = useTranslations("common");
  const [selectedCity, setSelectedCity] = useState("new-york");
  const [dateStr, setDateStr] = useState("2026-06-21");

  const city = useMemo(() => cities.find((c) => c.slug === selectedCity) ?? cities[0], [selectedCity]);
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = useMemo(() => new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1, 12)), [y, m, d]);
  const tz = city.timezone;

  const times = useMemo(
    () => calculateSunTimesUTC(city.lat, city.lng, date),
    [city.lat, city.lng, date]
  );
  const twilight = useMemo(
    () => calculateTwilightTimesUTC(city.lat, city.lng, date),
    [city.lat, city.lng, date]
  );

  const at = (value: Date | null) => (value ? formatTimeInZone(value, tz, { showSeconds: false }) : "—");
  const windowRange = (pair: [Date, Date] | null) =>
    pair ? `${at(pair[0])} – ${at(pair[1])}` : "—";

  const hourly = useMemo(() => {
    const dayUtc = Date.UTC(y, m - 1, d, 12);
    const offset = getTimeZoneOffsetMinutes(new Date(dayUtc), tz);
    const result: Array<{ hour: number; altitude: number; azimuth: number }> = [];
    for (let hour = 0; hour <= 24; hour++) {
      const instant = new Date(Date.UTC(y, m - 1, d, hour) - offset * 60000);
      const pos = calculateSolarPosition(city.lat, city.lng, instant);
      result.push({ hour, altitude: pos.altitude, azimuth: pos.azimuth });
    }
    return result;
  }, [y, m, d, tz, city.lat, city.lng]);

  const monthly = useMemo(() => {
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const rows: Array<{ day: number; sunrise: Date | null; sunset: Date | null; dayLength: number; maxAltitude: number }> = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const t = calculateSunTimesUTC(city.lat, city.lng, new Date(Date.UTC(y, m - 1, day, 12)));
      rows.push({ day, sunrise: t.sunrise, sunset: t.sunset, dayLength: t.dayLengthHours, maxAltitude: t.maxAltitude });
    }
    return rows;
  }, [y, m, city.lat, city.lng]);

  const W = 720;
  const H = 220;
  const xOf = (hour: number) => (hour / 24) * W;
  const yOf = (alt: number) => H - ((Math.max(-20, Math.min(90, alt)) + 20) / 110) * H;
  const points = hourly.map((p) => `${xOf(p.hour).toFixed(1)},${yOf(p.altitude).toFixed(1)}`).join(" ");
  const horizonY = yOf(0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: commonT("nav.home"), href: "/" },
          { label: commonT("nav.astronomy"), href: "/astronomy" },
          { label: te("sunCalTitle") },
        ]}
        className="mb-6"
      />
      <h1 className="text-3xl sm:text-4xl font-bold mb-3">{te("sunCalTitle")}</h1>
      <p className="text-lg text-muted-foreground mb-8 max-w-3xl">{te("sunCalDesc")}</p>

      <Card className="mb-8">
        <CardContent className="p-4 sm:p-6 grid gap-4 sm:grid-cols-2 max-w-2xl">
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="sun-city">{te("sunCalCity")}</label>
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger id="sun-city"><SelectValue /></SelectTrigger>
              <SelectContent>
                {sortedCities.map((c) => (
                  <SelectItem key={c.slug} value={c.slug}>{c.name}, {c.countryName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {city.lat.toFixed(4)}°, {city.lng.toFixed(4)}° · {city.timezone}
            </p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="sun-date">{te("sunCalDate")}</label>
            <Input id="sun-date" type="date" value={dateStr} onChange={(e) => setDateStr(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {times.dayLengthHours === 24 && (
        <p className="mb-6 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 p-4 font-medium">
          ☀️ {te("sunCalPolarDay")}
        </p>
      )}
      {times.dayLengthHours === 0 && (
        <p className="mb-6 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800 p-4 font-medium">
          🌌 {te("sunCalPolarNight")}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {[
          { label: te("sunCalSunrise"), value: at(times.sunrise), icon: "🌅" },
          { label: te("sunCalSolarNoon"), value: at(times.solarNoon), icon: "☀️" },
          { label: te("sunCalSunset"), value: at(times.sunset), icon: "🌇" },
          { label: te("sunCalDayLength"), value: formatDuration(times.dayLengthHours), icon: "⏱️" },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{item.icon} {item.label}</p>
              <p className="text-2xl font-bold mt-1" dir="ltr">{item.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mb-8">
        <CardContent className="p-4 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold">{te("sunCalSunPath")}</h2>
          <div className="overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[540px] h-auto" role="img" aria-label={te("sunCalSunPath")}>
              <defs>
                <linearGradient id="sunSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <rect width={W} height={H} fill="url(#sunSky)" rx="8" />
              <line x1="0" y1={horizonY} x2={W} y2={horizonY} stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 4" />
              <text x="6" y={horizonY - 5} fontSize="11" fill="#64748b">0°</text>
              <polyline points={points} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinejoin="round" />
              {hourly.filter((p) => p.hour % 3 === 0).map((p) => (
                <circle key={p.hour} cx={xOf(p.hour)} cy={yOf(p.altitude)} r="3" fill="#f59e0b" />
              ))}
              {[0, 6, 12, 18, 24].map((h) => (
                <text key={h} x={xOf(h)} y={H - 6} fontSize="11" fill="#64748b" textAnchor={h === 0 ? "start" : h === 24 ? "end" : "middle"}>
                  {String(h).padStart(2, "0")}:00
                </text>
              ))}
            </svg>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 text-sm">
            <p>{te("sunCalMaxAltitude")}: <strong>{times.maxAltitude.toFixed(1)}°</strong></p>
            <p>{te("sunCalSunrise")} {te("sunCalAzimuth")}: <strong>{times.sunriseAzimuth !== null ? `${times.sunriseAzimuth.toFixed(0)}°` : "—"}</strong></p>
            <p>{te("sunCalSunset")} {te("sunCalAzimuth")}: <strong>{times.sunsetAzimuth !== null ? `${times.sunsetAzimuth.toFixed(0)}°` : "—"}</strong></p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        <Card>
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-4">{te("sunCalTwilight")}</h2>
            <dl className="divide-y divide-border text-sm">
              {[
                [te("sunCalAstronomical"), at(twilight.dawn.astronomical), at(twilight.dusk.astronomical)],
                [te("sunCalNautical"), at(twilight.dawn.nautical), at(twilight.dusk.nautical)],
                [te("sunCalCivil"), at(twilight.dawn.civil), at(twilight.dusk.civil)],
                [te("sunCalGoldenHour"), windowRange(twilight.golden.morning), windowRange(twilight.golden.evening)],
              ].map(([label, morning, evening]) => (
                <div key={label} className="grid grid-cols-3 gap-2 py-2">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right font-mono" dir="ltr">{morning}</dd>
                  <dd className="text-right font-mono" dir="ltr">{evening}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-4">{te("sunCalHourly")}</h2>
            <div className="overflow-x-auto max-h-72 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left sticky top-0">
                  <tr>
                    <th className="p-2 font-medium">{te("sunCalTime")}</th>
                    <th className="p-2 font-medium">{te("sunCalAltitude")}</th>
                    <th className="p-2 font-medium">{te("sunCalAzimuth")}</th>
                  </tr>
                </thead>
                <tbody>
                  {hourly.slice(0, 24).map((p) => (
                    <tr key={p.hour} className="border-t border-border">
                      <td className="p-2 font-mono" dir="ltr">{String(p.hour).padStart(2, "0")}:00</td>
                      <td className="p-2 font-mono">{p.altitude.toFixed(1)}°</td>
                      <td className="p-2 font-mono">{p.azimuth.toFixed(1)}°</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold mb-4">{te("sunCalMonthly")} — {date.toLocaleString("en-US", { month: "long", timeZone: "UTC" })} {y}</h2>
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left sticky top-0">
                <tr>
                  <th className="p-2 font-medium">{te("sunCalDay")}</th>
                  <th className="p-2 font-medium">{te("sunCalSunrise")}</th>
                  <th className="p-2 font-medium">{te("sunCalSunset")}</th>
                  <th className="p-2 font-medium">{te("sunCalDayLength")}</th>
                  <th className="p-2 font-medium">{te("sunCalMaxAltitude")}</th>
                </tr>
              </thead>
              <tbody>
                {monthly.map((row) => (
                  <tr key={row.day} className={`border-t border-border ${row.day === d ? "bg-primary/5 font-semibold" : ""}`}>
                    <td className="p-2 font-mono">{row.day}</td>
                    <td className="p-2 font-mono" dir="ltr">{at(row.sunrise)}</td>
                    <td className="p-2 font-mono" dir="ltr">{at(row.sunset)}</td>
                    <td className="p-2 font-mono">{formatDuration(row.dayLength)}</td>
                    <td className="p-2 font-mono">{row.maxAltitude.toFixed(1)}°</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
