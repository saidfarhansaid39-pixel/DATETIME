import { NextRequest, NextResponse } from "next/server";
import { cities } from "@/lib/data";
import { WEATHER_CODES } from "@/lib/weather-types";

export const dynamic = "force-dynamic";

interface OpenMeteoCurrent {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
    relative_humidity_2m?: number;
    wind_speed_10m?: number;
    apparent_temperature?: number;
  };
}

export async function GET(req: NextRequest) {
  const slugsParam = req.nextUrl.searchParams.get("slugs") || "";
  const slugs = [...new Set(slugsParam.split(",").map((s) => s.trim()).filter(Boolean))].slice(0, 24);
  if (slugs.length === 0) {
    return NextResponse.json({ error: "Missing slugs param" }, { status: 400 });
  }

  const targets = slugs
    .map((slug) => cities.find((city) => city.slug === slug))
    .filter((city): city is (typeof cities)[number] => Boolean(city));

  if (targets.length === 0) {
    return NextResponse.json({ cities: [], updatedAt: new Date().toISOString() });
  }

  const params = new URLSearchParams({
    latitude: targets.map((city) => city.lat.toFixed(4)).join(","),
    longitude: targets.map((city) => city.lng.toFixed(4)).join(","),
    current: "temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m,apparent_temperature",
    timezone: "auto",
  });

  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 600 },
    });
    if (!res.ok) {
      return NextResponse.json({ cities: [], updatedAt: new Date().toISOString() }, { status: 502 });
    }

    const raw = await res.json();
    const list: OpenMeteoCurrent[] = Array.isArray(raw) ? raw : [raw];

    const results = targets.map((city, index) => {
      const current = list[index]?.current;
      if (!current || typeof current.temperature_2m !== "number") return null;
      const code = typeof current.weather_code === "number" ? current.weather_code : -1;
      const codeInfo = WEATHER_CODES[code] || { description: "Current weather", icon: "🌡️" };
      return {
        slug: city.slug,
        tempC: Math.round(current.temperature_2m),
        feelsLikeC:
          typeof current.apparent_temperature === "number"
            ? Math.round(current.apparent_temperature)
            : Math.round(current.temperature_2m),
        weatherCode: code,
        condition: codeInfo.description,
        emoji: codeInfo.icon,
        humidity: typeof current.relative_humidity_2m === "number" ? Math.round(current.relative_humidity_2m) : null,
        windKph: typeof current.wind_speed_10m === "number" ? Math.round(current.wind_speed_10m) : null,
      };
    }).filter(Boolean);

    return NextResponse.json({ cities: results, updatedAt: new Date().toISOString() });
  } catch {
    return NextResponse.json({ cities: [], updatedAt: new Date().toISOString() }, { status: 502 });
  }
}
