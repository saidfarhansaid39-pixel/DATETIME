import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getCityBySlug } from "@/lib/cities-server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import {
  buildArchiveUrl,
  getDefaultHistoryRange,
  getLatestArchiveDate,
  mapHistoricalWeather,
  summarizeHistoricalWeather,
  type OpenMeteoArchiveResponse,
} from "@/lib/weather-history";
import CityWeatherHistoryClient from "./client-page";

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Promise<{ locale: string; city: string }> }): Promise<Metadata> {
  const { locale, city: slug } = await params;
  const city = getCityBySlug(slug);
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  if (!city) return { title: te("cityNotFound") };
  const title = `${te("histWeatherTitle")} — ${city.name}, ${city.countryName}`;
  const description = `${te("histWeatherDesc")} ${city.name}, ${city.countryName}.`;
  return {
    title,
    description,
    alternates: getAlternates(locale, `/weather/${slug}/history`),
    robots: getRobotsForLocalePath(locale, `/weather/${slug}/history`),
  };
}

export default async function CityWeatherHistoryPage({ params }: { params: Promise<{ locale: string; city: string }> }) {
  const { locale, city: slug } = await params;
  const city = getCityBySlug(slug);
  if (!city) notFound();
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const t = await getTranslations({ locale, namespace: "weather" });

  const { start, end } = getDefaultHistoryRange();

  let days: ReturnType<typeof mapHistoricalWeather> = [];
  try {
    const url = buildArchiveUrl({ lat: city.lat, lng: city.lng, start, end });
    const res = await fetch(url, { headers: { Accept: "application/json" }, next: { revalidate: 86400 } });
    if (res.ok) days = mapHistoricalWeather((await res.json()) as OpenMeteoArchiveResponse);
  } catch {
    days = [];
  }

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { label: t("nav.weather"), href: "/weather" },
          { label: city.name, href: `/weather/${slug}` },
          { label: te("histWeatherTitle") },
        ]}
      />
      <CityWeatherHistoryClient
        initialDays={days}
        initialSummary={summarizeHistoricalWeather(days)}
        initialStart={start}
        initialEnd={end}
        maxDate={getLatestArchiveDate()}
        initialCity={{ name: city.name, countryName: city.countryName, slug: city.slug, lat: city.lat, lng: city.lng, timezone: city.timezone, countryCode: city.countryCode, region: city.region, population: city.population, elevation: city.elevation }}
      />
    </>
  );
}
