import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { getCityBySlug } from "@/lib/cities-server";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import CityWeatherClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; city: string }> }): Promise<Metadata> {
  const { locale, city: slug } = await params;
  const city = getCityBySlug(slug);
  if (!city) return {};
  return {
    title: `Weather in ${city.name}, ${city.countryName}`,
    description: `Current weather conditions, hourly outlook and 16-day forecast for ${city.name}, ${city.countryName}.`,
    alternates: getAlternates(locale, `/weather/${slug}`),
  };
}

export default async function CityWeatherPage({ params }: { params: Promise<{ locale: string; city: string }> }) {
  const { locale, city: slug } = await params;
  const city = getCityBySlug(slug);
  if (!city) notFound();

  return (
    <>
      <CityWeatherClient />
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
