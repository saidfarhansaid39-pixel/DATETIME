"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cities } from "@/data/cities";
import { WEATHER_CODES } from "@/lib/weather-types";

type GeoState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "denied"; message: string }
  | { status: "ready"; lat: number; lng: number };

const emptySubscribe = () => () => {};

function getBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

function getServerTimezone(): string {
  return "UTC";
}

type WeatherSnap = {
  temp: number;
  feelsLike: number;
  humidity: number;
  wind: number;
  code: number;
  sunrise?: string;
  sunset?: string;
  timezone: string;
};

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function LocalInfoPanel({ initialNowMs }: { initialNowMs: number }) {
  const locale = useLocale();
  const t = useTranslations("home");
  const [geo, setGeo] = useState<GeoState>({ status: "idle" });
  const [weather, setWeather] = useState<WeatherSnap | null>(null);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [now, setNow] = useState<Date>(() => new Date(initialNowMs));
  const browserTimezone = useSyncExternalStore(emptySubscribe, getBrowserTimezone, getServerTimezone);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  const detect = () => {
    if (!("geolocation" in navigator)) {
      setGeo({ status: "denied", message: "Geolocation is not supported by your browser." });
      return;
    }
    setGeo({ status: "loading" });
    navigator.geolocation.getCurrentPosition(
      (pos) => setGeo({ status: "ready", lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => setGeo({ status: "denied", message: err.message || "Location permission denied." }),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  useEffect(() => {
    // Defer the geolocation prompt until after hydration.
    const id = window.setTimeout(() => detect(), 0);
    return () => window.clearTimeout(id);
  }, []);

  const fallbackCity = useMemo(() => {
    return cities.find((c) => c.timezone === browserTimezone) || cities[0] || null;
  }, [browserTimezone]);

  const nearest = useMemo(() => {
    if (geo.status === "ready") {
      let best: (typeof cities)[number] | null = null;
      let bestD = Infinity;
      for (const c of cities) {
        const d = haversineKm(geo.lat, geo.lng, c.lat, c.lng);
        if (d < bestD) { bestD = d; best = c; }
      }
      return best ? { city: best, km: Math.round(bestD) } : null;
    }
    if (geo.status === "denied" || geo.status === "idle" || geo.status === "loading") {
      return fallbackCity ? { city: fallbackCity, km: 0 } : null;
    }
    return null;
  }, [geo, fallbackCity]);

  useEffect(() => {
    const lat = geo.status === "ready" ? geo.lat : nearest?.city.lat;
    const lng = geo.status === "ready" ? geo.lng : nearest?.city.lng;
    if (lat == null || lng == null) return;
    let cancelled = false;
    (async () => {
      try {
        setWeatherError(null);
        const params = new URLSearchParams({
          latitude: String(lat),
          longitude: String(lng),
          current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
          daily: "sunrise,sunset,temperature_2m_max,temperature_2m_min",
          timezone: "auto",
          forecast_days: "1",
        });
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
        if (!res.ok) throw new Error("Weather unavailable");
        const data = await res.json();
        if (cancelled) return;
        setWeather({
          temp: data.current?.temperature_2m,
          feelsLike: data.current?.apparent_temperature,
          humidity: data.current?.relative_humidity_2m,
          wind: data.current?.wind_speed_10m,
          code: data.current?.weather_code,
          sunrise: data.daily?.sunrise?.[0],
          sunset: data.daily?.sunset?.[0],
          timezone: data.timezone || nearest?.city.timezone || "UTC",
        });
      } catch (e) {
        if (!cancelled) setWeatherError(e instanceof Error ? e.message : "Weather unavailable");
      }
    })();
    return () => { cancelled = true; };
  }, [geo, nearest]);

  const tz = weather?.timezone || nearest?.city.timezone || browserTimezone;
  const timeStr = new Intl.DateTimeFormat(locale, { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now);
  const dateStr = new Intl.DateTimeFormat(locale, { timeZone: tz, weekday: "long", year: "numeric", month: "long", day: "numeric" }).format(now);
  const codeInfo = weather ? (WEATHER_CODES[weather.code] || { description: "Weather", icon: "🌤️" }) : null;
  const sunrise = weather?.sunrise ? weather.sunrise.split("T")[1]?.slice(0, 5) : null;
  const sunset = weather?.sunset ? weather.sunset.split("T")[1]?.slice(0, 5) : null;

  const label = (key: string, fallback: string) => {
    try { return t.has(key) ? t(key) : fallback; } catch { return fallback; }
  };

  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold sm:text-3xl">{label("yourLocation", "Your location")}</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {nearest ? `${nearest.city.name}, ${nearest.city.countryName}` : label("detectingLocation", "Detecting your location...")}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={detect}>{label("useMyLocation", "Use my location")}</Button>
        </div>

        {geo.status === "denied" && (
          <p className="mb-4 text-sm text-muted-foreground">{geo.message} {label("locationDenied", "Showing local browser time.")}</p>
        )}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">{label("localTime", "Local time")}</p>
              <p className="mt-2 text-3xl font-mono font-bold tabular-nums" suppressHydrationWarning>{timeStr}</p>
              <p className="mt-2 text-sm text-muted-foreground" suppressHydrationWarning>{dateStr}</p>
              <p className="mt-1 text-xs text-muted-foreground" suppressHydrationWarning>{tz}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">{label("temperature", "Temperature")}</p>
              {weather ? (
                <>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="text-3xl">{codeInfo?.icon}</span>
                    <p className="text-3xl font-bold">{Math.round(weather.temp)}°C</p>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{codeInfo?.description}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{label("feelsLike", "Feels like")} {Math.round(weather.feelsLike)}°C</p>
                </>
              ) : weatherError ? (
                <p className="mt-3 text-sm text-muted-foreground">{weatherError}</p>
              ) : (
                <div className="mt-3 animate-pulse space-y-2" aria-label={label("detectingLocation", "Loading weather")}>
                  <div className="h-9 w-28 rounded-lg bg-muted" />
                  <div className="h-4 w-36 rounded bg-muted" />
                  <div className="h-3 w-24 rounded bg-muted" />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">{label("conditions", "Conditions")}</p>
              {weather ? (
                <div className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">{label("humidity", "Humidity")}</span><span className="font-medium">{weather.humidity}%</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">{label("wind", "Wind")}</span><span className="font-medium">{Math.round(weather.wind)} km/h</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">{label("sunrise", "Sunrise")}</span><span className="font-medium">{sunrise || "—"}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">{label("sunset", "Sunset")}</span><span className="font-medium">{sunset || "—"}</span></div>
                </div>
              ) : (
                <div className="mt-3 animate-pulse space-y-2" aria-label={label("detectingLocation", "Loading conditions")}>
                  <div className="h-3 w-full rounded bg-muted" />
                  <div className="h-3 w-4/5 rounded bg-muted" />
                  <div className="h-3 w-3/4 rounded bg-muted" />
                  <div className="h-3 w-2/3 rounded bg-muted" />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">{label("quickLinks", "Quick links")}</p>
              <div className="mt-3 flex flex-col gap-2 text-sm">
                {nearest && (
                  <>
                    <Link href={`/time/city/${nearest.city.slug}`} className="text-primary hover:underline">{label("fullCityTime", "Full city time")} →</Link>
                    <Link href={`/weather/${nearest.city.slug}`} className="text-primary hover:underline">{label("fullWeather", "Full weather")} →</Link>
                    <Link href={`/cities/${nearest.city.slug}`} className="text-primary hover:underline">{label("cityDetails", "City details")} →</Link>
                  </>
                )}
                <Link href="/time/world-clock" className="text-primary hover:underline">{label("worldClock", "World clock")} →</Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
