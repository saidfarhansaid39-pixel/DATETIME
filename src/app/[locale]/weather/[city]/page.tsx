import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { getCityBySlug } from "@/lib/cities-server";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import CityWeatherClient from "./client-page";
import { mapWeatherData, type OpenMeteoResponse, type WeatherData } from "@/lib/weather-types";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string; city: string }> }): Promise<Metadata> {
  const { locale, city: slug } = await params;
  const city = getCityBySlug(slug);
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  if (!city) return { title: t("cityNotFound") };
  const name = city.name.toLowerCase();
  return {
    title: `${t("weatherIn")} ${city.name}, ${city.countryName}`,
    description: `${t("weatherDesc")} ${city.name}, ${city.countryName}.`,
    keywords: [t("weatherKeyword", { city: name }), t("forecastKeyword", { city: name }), t("temperatureKeyword", { city: name })],
    alternates: getAlternates(locale, `/weather/${slug}`),
    robots: getRobotsForLocalePath(locale, `/weather/${slug}`),
  };
}

export default async function CityWeatherPage({ params }: { params: Promise<{ locale: string; city: string }> }) {
  const { locale, city: slug } = await params;
  const city = getCityBySlug(slug);
  if (!city) notFound();

  let initialWeather: WeatherData | null = null;
  try {
    const params = new URLSearchParams({
      latitude: String(city.lat),
      longitude: String(city.lng),
      current_weather: "true",
      hourly: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code",
      daily: "temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max",
      timezone: "auto",
      forecast_days: "16",
    });
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    });
    if (res.ok) initialWeather = mapWeatherData((await res.json()) as OpenMeteoResponse);
  } catch {
    initialWeather = null;
  }

  return (
    <>
      {initialWeather && (
        <p className="sr-only">
          {city.name}, {city.countryName}: {Math.round(initialWeather.current.temp)}°C, {initialWeather.current.description}. {Math.round(initialWeather.daily[0]?.tempMax ?? 0)}°C / {Math.round(initialWeather.daily[0]?.tempMin ?? 0)}°C.
        </p>
      )}
      <CityWeatherClient
        initialWeather={initialWeather}
        initialCity={{ name: city.name, countryName: city.countryName, slug: city.slug, lat: city.lat, lng: city.lng, timezone: city.timezone, countryCode: city.countryCode, region: city.region, population: city.population, elevation: city.elevation }}
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          city={slug}
          currentPath={`/${locale}/weather/${slug}`}
        />
      </div>
    </>
  );
}
