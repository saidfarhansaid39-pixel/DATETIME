"use client";

import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, useEffect, useRef } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCity } from "@/lib/use-city-data";
import { notFound } from "next/navigation";
import type { WeatherData, OpenMeteoResponse } from "@/lib/weather-types";
import { mapWeatherData } from "@/lib/weather-types";
import { LineChart, Line, BarChart, Bar, ComposedChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "@/components/charts/lazy-recharts";
import type { City } from "@/lib/types";

const CACHE_KEY_PREFIX = "weather_cache_";
const CACHE_TTL_MS = 10 * 60 * 1000;

type InitialCity = Pick<City, "name" | "countryName" | "slug" | "lat" | "lng" | "timezone" | "countryCode" | "region" | "population" | "elevation">;

export default function CityWeatherClient({ initialWeather, initialCity }: { initialWeather?: WeatherData | null; initialCity?: InitialCity }) {
  const te = useTranslations("toolExtras");
  const params = useParams();
  const slug = params.city as string;
  const t = useTranslations("weather");
  const x = useTranslations("toolExtras");
  const { city: lookedUpCity, loading: cityLoading } = useCity(slug);
  const city = lookedUpCity ?? initialCity ?? null;
  const [weather, setWeather] = useState<WeatherData | null>(initialWeather ?? null);
  const [weatherLoading, setWeatherLoading] = useState(!initialWeather);
  const [error, setError] = useState<string | null>(null);
  const retryCount = useRef(0);

  useEffect(() => {
    if (!city) return;

    const cacheKey = CACHE_KEY_PREFIX + slug;

    const fetchWeather = async (retries: number, silent = false): Promise<void> => {
      if (!silent) setWeatherLoading(true);
      setError(null);

      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed?.data && typeof parsed.time === "number" && Date.now() - parsed.time < CACHE_TTL_MS) {
            setWeather(parsed.data);
            if (!silent) setWeatherLoading(false);
            return;
          }
          sessionStorage.removeItem(cacheKey);
        } catch {
          sessionStorage.removeItem(cacheKey);
        }
      }

      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lng}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto&forecast_days=16`;

      try {
        const r = await fetch(url, { cache: "no-store" });
        if (!r.ok) throw new Error("Fetch failed");
        const raw: OpenMeteoResponse = await r.json();
        const data = mapWeatherData(raw);

        setWeather(data);
        sessionStorage.setItem(cacheKey, JSON.stringify({ data, time: Date.now() }));
      } catch (err) {
        if (retries > 0) {
          await fetchWeather(retries - 1, silent);
          return;
        } else {
          setError(t("loadError"));
        }
      } finally {
        if (!silent) setWeatherLoading(false);
      }
    };

    retryCount.current = 2;
    const refreshTimer = setInterval(() => {
      void fetchWeather(1, true);
    }, CACHE_TTL_MS);
    if (initialWeather) void fetchWeather(1, true);
    else void fetchWeather(retryCount.current);

    return () => clearInterval(refreshTimer);
  }, [city, slug, initialWeather]);

  if (!city && cityLoading) return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: t("nav.weather"), href: "/weather" }, { label: slug }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t("inCity", { city: slug })}</h1>
      <p className="text-muted-foreground">{x("loadingCity")}</p>
    </div>
  );
  if (!city) notFound();

  const windDir = (deg: number) => {
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return dirs[Math.round(deg / 45) % 8];
  };

  const hourlyChartData = (weather?.hourly ?? []).map((h, i) => ({
    time: `${String(Math.floor(i * 24 / (weather?.hourly?.length || 24))).padStart(2, "0")}:00`,
    temp: h.temp,
    humidity: h.humidity,
    precip: h.precip,
  }));

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dailyChartData = (weather?.daily ?? []).map((d) => ({
    day: dayNames[new Date(d.date).getDay()],
    high: d.tempMax,
    low: d.tempMin,
    uv: d.uvIndex,
  }));

  return (
    <ErrorBoundary type="weather">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: t("nav.weather"), href: "/weather" }, { label: city.name }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t("inCity", { city: city.name })}</h1>
      <p className="text-lg text-muted-foreground mb-8">{city.countryName}</p>

      {weatherLoading && (
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"><Skeleton className="h-24 rounded-xl" /><Skeleton className="h-24 rounded-xl" /><Skeleton className="h-24 rounded-xl" /><Skeleton className="h-24 rounded-xl" /></div>
        </div>
      )}
      {error && <p className="text-destructive text-center p-8">{error}</p>}
      {weather && !weatherLoading && (
        <>
          <Card className="mb-6">
            <CardContent className="p-5 text-center sm:p-8">
              <p className="mb-2 text-5xl sm:text-6xl">{weather.current.icon}</p>
              <p className="mb-1 text-4xl font-bold sm:text-5xl">{Math.round(weather.current.temp)}°C</p>
              <p className="mb-4 text-base text-muted-foreground sm:text-lg">{weather.current.description}</p>
              <p className="text-sm text-muted-foreground">{t("feelsLike", { temp: Math.round(weather.current.feelsLike) })}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm text-muted-foreground sm:gap-6">
                <span>💨 {weather.current.windSpeed} km/h {windDir(weather.current.windDir)}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardContent className="p-4 sm:p-6">
              <h2 className="text-lg font-semibold mb-4">24-Hour Temperature Trend</h2>
              <ResponsiveContainer width="100%" height={256}>
                <LineChart data={hourlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="temp" stroke="#2563eb" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardContent className="p-4 sm:p-6">
              <h2 className="text-lg font-semibold mb-4">{t("humidityPrecip")}</h2>
              <ResponsiveContainer width="100%" height={256}>
                <ComposedChart data={hourlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" minTickGap={24} tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} width={32} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar yAxisId="right" dataKey="precip" fill="#f59e0b" name="Precip %" />
                  <Line yAxisId="left" type="monotone" dataKey="humidity" stroke="#10b981" strokeWidth={2} dot={false} name={t("humidityPct")} />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardContent className="p-4 sm:p-6">
              <h2 className="text-lg font-semibold mb-4">16-Day Temperature Outlook</h2>
              <ResponsiveContainer width="100%" height={256}>
                <BarChart data={dailyChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" minTickGap={16} tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="high" fill="#ef4444" name="High °C" />
                  <Bar dataKey="low" fill="#3b82f6" name="Low °C" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <Card><CardContent className="p-3 text-center sm:p-4"><p className="text-xs text-muted-foreground">{t("humidity")}</p><p className="text-lg font-semibold sm:text-xl">{weather.hourly[0]?.humidity ?? "—"}%</p></CardContent></Card>
            <Card><CardContent className="p-3 text-center sm:p-4"><p className="text-xs text-muted-foreground">{te("precipitation")}</p><p className="text-lg font-semibold sm:text-xl">{weather.hourly[0]?.precip ?? "—"}%</p></CardContent></Card>
            <Card><CardContent className="p-3 text-center sm:p-4"><p className="text-xs text-muted-foreground">{t("uvIndex")}</p><p className="text-lg font-semibold sm:text-xl">{weather.daily[0]?.uvIndex ?? "—"}</p></CardContent></Card>
            <Card><CardContent className="p-3 text-center sm:p-4"><p className="text-xs text-muted-foreground">{t("wind")}</p><p className="text-lg font-semibold sm:text-xl break-words">{weather.current.windSpeed} km/h</p></CardContent></Card>
          </div>

          {weather.daily.length > 0 && (
            <Card>
              <CardContent className="p-4 sm:p-6">
                <h2 className="text-lg font-semibold mb-4">Daily outlook — next 16 days</h2>
                <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-8">
                  {weather.daily.map((d) => (
                    <div key={d.date} className="rounded-xl bg-muted/50 p-2.5 text-center sm:p-3">
                      <p className="text-sm font-medium">{new Date(d.date).toLocaleDateString("en", { weekday: "short" })}</p>
                      <p className="text-lg font-semibold mt-1">{Math.round(d.tempMax)}° / {Math.round(d.tempMin)}°</p>
                      <p className="mt-1 whitespace-nowrap text-[11px] text-muted-foreground sm:text-xs">↑{d.sunrise.split("T")[1]?.slice(0, 5)} ↓{d.sunset.split("T")[1]?.slice(0, 5)}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-4">{x("weather16Note")}</p>
              </CardContent>
            </Card>
          )}

          <div className="mt-6 text-center">
            <Link href={`/weather/${slug}/history`} className="text-primary hover:underline text-sm font-medium">
              {te("histWeatherTitle")} →
            </Link>
          </div>
        </>
      )}
    </div>
    </ErrorBoundary>
  );
}
