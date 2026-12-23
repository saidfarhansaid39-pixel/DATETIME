import { prisma } from "@/lib/prisma";
import { WEATHER_CODES } from "@/lib/weather-types";

const WEATHER_API_BASE = "https://weatherapi.com/v1";
const CACHE_TTL_MS = 60 * 60 * 1000;

export interface WeatherResult {
  tempC: number;
  condition: string;
  icon: string;
  humidity: number;
  windKph: number;
  location?: string;
}

async function readCache(citySlug: string): Promise<{ updatedAt: Date; tempC: number; condition: string; icon: string; humidity: number; windKph: number } | null> {
  try {
    return await prisma.weatherData.findUnique({ where: { citySlug } });
  } catch {
    return null;
  }
}

async function writeCache(citySlug: string, fresh: Omit<WeatherResult, "location">): Promise<void> {
  try {
    await prisma.weatherData.upsert({
      where: { citySlug },
      update: fresh,
      create: { citySlug, ...fresh },
    });
  } catch {
    // Cache write is best-effort.
  }
}

/** Free Open-Meteo fallback used when WeatherAPI key or database cache is unavailable. */
async function fetchOpenMeteo(query: string): Promise<WeatherResult | null> {
  try {
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!geoRes.ok) return null;
    const geo = await geoRes.json();
    const place = geo?.results?.[0];
    if (!place || typeof place.latitude !== "number" || typeof place.longitude !== "number") return null;

    const params = new URLSearchParams({
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      current: "temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m,apparent_temperature",
      timezone: "auto",
    });
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const current = data?.current;
    if (!current || typeof current.temperature_2m !== "number") return null;
    const codeInfo = WEATHER_CODES[current.weather_code] || { description: "Current weather", icon: "🌡️" };
    return {
      tempC: Math.round(current.temperature_2m),
      condition: codeInfo.description,
      icon: codeInfo.icon,
      humidity: typeof current.relative_humidity_2m === "number" ? Math.round(current.relative_humidity_2m) : 0,
      windKph: typeof current.wind_speed_10m === "number" ? Math.round(current.wind_speed_10m) : 0,
      location: place.name,
    };
  } catch {
    return null;
  }
}

export async function getWeatherForCity(citySlug: string, query: string): Promise<WeatherResult | null> {
  const cached = await readCache(citySlug);
  const now = new Date();
  if (cached) {
    const ageMs = now.getTime() - cached.updatedAt.getTime();
    if (ageMs < CACHE_TTL_MS) {
      return {
        tempC: cached.tempC,
        condition: cached.condition,
        icon: cached.icon,
        humidity: cached.humidity,
        windKph: cached.windKph,
      };
    }
  }
  const stale = cached
    ? { tempC: cached.tempC, condition: cached.condition, icon: cached.icon, humidity: cached.humidity, windKph: cached.windKph }
    : null;

  const apiKey = process.env.WEATHER_API_KEY;
  if (apiKey) {
    try {
      const url = `${WEATHER_API_BASE}/current.json?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(query)}&aqi=no`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (res.ok) {
        const data = await res.json();
        const current = data?.current;
        if (!data.error && current && typeof current.temp_c === "number") {
          const fresh = {
            tempC: current.temp_c,
            condition: String(current.condition?.text || "Current weather"),
            icon: String(current.condition?.icon || ""),
            humidity: Number(current.humidity) || 0,
            windKph: Number(current.wind_kph) || 0,
          };
          await writeCache(citySlug, fresh);
          return { ...fresh, location: data.location?.name };
        }
      }
    } catch {
      // Fall through to Open-Meteo.
    }
  }

  const fromOpenMeteo = await fetchOpenMeteo(query);
  if (fromOpenMeteo) {
    const { location, ...fresh } = fromOpenMeteo;
    await writeCache(citySlug, fresh);
    return fromOpenMeteo;
  }
  return stale;
}
