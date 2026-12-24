"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Link } from "@/i18n/navigation";
import { useCity } from "@/lib/use-city-data";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "@/components/charts/lazy-recharts";
import type { HistoricalWeatherDay, HistoricalWeatherSummary } from "@/lib/weather-history";
import type { City } from "@/lib/types";

type InitialCity = Pick<City, "name" | "countryName" | "slug" | "lat" | "lng" | "timezone" | "countryCode" | "region" | "population" | "elevation">;

interface HistoryClientProps {
  initialDays: HistoricalWeatherDay[];
  initialSummary: HistoricalWeatherSummary | null;
  initialStart: string;
  initialEnd: string;
  maxDate: string;
  initialCity?: InitialCity;
}

export default function CityWeatherHistoryClient({
  initialDays,
  initialSummary,
  initialStart,
  initialEnd,
  maxDate,
  initialCity,
}: HistoryClientProps) {
  const te = useTranslations("toolExtras");
  const t = useTranslations("weather");
  const params = useParams();
  const slug = params.city as string;
  const { city: lookedUpCity, loading: cityLoading } = useCity(slug);
  const city = lookedUpCity ?? initialCity ?? null;

  const [start, setStart] = useState(initialStart);
  const [end, setEnd] = useState(initialEnd);
  const [days, setDays] = useState<HistoricalWeatherDay[]>(initialDays);
  const [summary, setSummary] = useState<HistoricalWeatherSummary | null>(initialSummary);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!city) return;
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        lat: String(city.lat),
        lng: String(city.lng),
        start,
        end,
      });
      const res = await fetch(`/api/weather/history?${qs.toString()}`);
      if (!res.ok) throw new Error("fetch failed");
      const data = (await res.json()) as {
        days: HistoricalWeatherDay[];
        summary: HistoricalWeatherSummary | null;
      };
      setDays(data.days);
      setSummary(data.summary);
    } catch {
      setError(te("histWeatherError"));
    } finally {
      setLoading(false);
    }
  };

  if (!city && cityLoading) return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: t("nav.weather"), href: "/weather" },
          { label: slug, href: `/weather/${slug}` },
          { label: te("histWeatherTitle") },
        ]}
        className="mb-6"
      />
      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{te("histWeatherTitle")} — {slug}</h1>
      <p className="text-muted-foreground">{te("loadingCity")}</p>
    </div>
  );
  if (!city) notFound();

  const chartData = days.map((d) => ({
    date: d.date.slice(5),
    high: Math.round(d.tempMax),
    low: Math.round(d.tempMin),
    precip: Math.round(d.precipitation * 10) / 10,
  }));

  return (
    <ErrorBoundary type="weather">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: t("nav.weather"), href: "/weather" },
            { label: city.name, href: `/weather/${slug}` },
            { label: te("histWeatherTitle") },
          ]}
          className="mb-6"
        />
        <h1 className="text-3xl sm:text-4xl font-bold mb-3">
          {te("histWeatherTitle")} — {city.name}, {city.countryName}
        </h1>
        <p className="text-lg text-muted-foreground mb-8 max-w-3xl">{te("histWeatherDesc")}</p>

        <Card className="mb-8">
          <CardContent className="p-4 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 items-end">
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="hist-start">{te("histWeatherStart")}</label>
                <Input id="hist-start" type="date" min="1940-01-01" max={maxDate} value={start} onChange={(e) => setStart(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="hist-end">{te("histWeatherEnd")}</label>
                <Input id="hist-end" type="date" min="1940-01-01" max={maxDate} value={end} onChange={(e) => setEnd(e.target.value)} />
              </div>
              <Button onClick={() => void load()} disabled={loading || !start || !end || start > end} className="sm:col-span-2 lg:col-span-1">
                {te("histWeatherLoad")}
              </Button>
              <div className="text-sm lg:text-right">
                <Link href={`/weather/${slug}`} className="text-primary hover:underline">
                  {te("histWeatherBack")}
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {loading && <Skeleton className="h-56 w-full rounded-2xl mb-6" />}
        {error && <p className="text-destructive text-center p-8">{error}</p>}
        {!loading && summary && (
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-5 mb-8">
            {[
              [te("histWeatherAvgTemp"), `${summary.avgTemp.toFixed(1)}°C`],
              [te("histWeatherMaxTemp"), `${summary.maxTemp.toFixed(1)}°C`],
              [te("histWeatherMinTemp"), `${summary.minTemp.toFixed(1)}°C`],
              [te("histWeatherPrecip"), `${summary.totalPrecipitation.toFixed(1)} mm`],
              [te("histWeatherMaxWind"), `${summary.maxWind.toFixed(0)} km/h`],
            ].map(([label, value]) => (
              <Card key={label}>
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="text-xl font-bold mt-1" dir="ltr">{value}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!loading && days.length === 0 && !error && (
          <Card><CardContent className="p-8 text-center text-muted-foreground">{te("histWeatherNoData")}</CardContent></Card>
        )}

        {!loading && days.length > 0 && (
          <>
            <Card className="mb-6">
              <CardContent className="p-4 sm:p-6">
                <h2 className="text-lg font-semibold mb-4">{te("histWeatherChart")}</h2>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" minTickGap={20} tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line type="monotone" dataKey="high" stroke="#ef4444" strokeWidth={2} dot={false} name={te("histWeatherMaxTemp")} />
                    <Line type="monotone" dataKey="low" stroke="#3b82f6" strokeWidth={2} dot={false} name={te("histWeatherMinTemp")} />
                  </LineChart>
                </ResponsiveContainer>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" minTickGap={20} tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="precip" fill="#10b981" name={te("histWeatherPrecip")} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 sm:p-6">
                <h2 className="text-lg font-semibold mb-4">{te("histWeatherTitle")} — {start} … {end}</h2>
                <div className="overflow-x-auto max-h-[32rem] overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-left sticky top-0">
                      <tr>
                        <th className="p-2 font-medium">{te("histWeatherDate")}</th>
                        <th className="p-2 font-medium">{te("histWeatherCondition")}</th>
                        <th className="p-2 font-medium text-right">{te("histWeatherMaxTemp")}</th>
                        <th className="p-2 font-medium text-right">{te("histWeatherMinTemp")}</th>
                        <th className="p-2 font-medium text-right">{te("histWeatherPrecip")}</th>
                        <th className="p-2 font-medium text-right">{te("histWeatherWind")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {days.map((d) => (
                        <tr key={d.date} className="border-t border-border">
                          <td className="p-2 font-mono whitespace-nowrap">{d.date}</td>
                          <td className="p-2"><span aria-hidden="true" className="mr-1.5">{d.icon}</span>{d.description}</td>
                          <td className="p-2 text-right font-mono">{d.tempMax.toFixed(1)}°</td>
                          <td className="p-2 text-right font-mono">{d.tempMin.toFixed(1)}°</td>
                          <td className="p-2 text-right font-mono">{d.precipitation.toFixed(1)} mm</td>
                          <td className="p-2 text-right font-mono">{d.windSpeedMax.toFixed(0)} km/h</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-muted-foreground mt-4">{te("histWeatherNote")}</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </ErrorBoundary>
  );
}
