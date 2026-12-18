import { prisma } from "@/lib/prisma";

const WEATHER_API_BASE = "https://api.weatherapi.com/v1";
const CACHE_TTL_MS = 60 * 60 * 1000;

export interface WeatherResult {
  tempC: number;
  condition: string;
  icon: string;
  humidity: number;
  windKph: number;
  location?: string;
}

export async function getWeatherForCity(citySlug: string, query: string): Promise<WeatherResult | null> {
  const cached = await prisma.weatherData.findUnique({ where: { citySlug } });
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

  const apiKey = process.env.WEATHER_API_KEY;
  if (!apiKey) return cached ? { tempC: cached.tempC, condition: cached.condition, icon: cached.icon, humidity: cached.humidity, windKph: cached.windKph } : null;

  try {
    const url = `${WEATHER_API_BASE}/current.json?key=${apiKey}&q=${encodeURIComponent(query)}&aqi=no`;
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) return cached ? { tempC: cached.tempC, condition: cached.condition, icon: cached.icon, humidity: cached.humidity, windKph: cached.windKph } : null;

    const data = await res.json();
    if (data.error) return cached ? { tempC: cached.tempC, condition: cached.condition, icon: cached.icon, humidity: cached.humidity, windKph: cached.windKph } : null;

    const current = data.current;
    const fresh = {
      tempC: current.temp_c,
      condition: current.condition.text,
      icon: current.condition.icon,
      humidity: current.humidity,
      windKph: current.wind_kph,
    };

    await prisma.weatherData.upsert({
      where: { citySlug },
      update: fresh,
      create: { citySlug, ...fresh },
    });

    return { ...fresh, location: data.location?.name };
  } catch {
    return cached ? { tempC: cached.tempC, condition: cached.condition, icon: cached.icon, humidity: cached.humidity, windKph: cached.windKph } : null;
  }
}
