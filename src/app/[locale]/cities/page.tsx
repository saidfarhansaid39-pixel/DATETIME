import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getCityCount } from "@/lib/cities-server";
import { cities } from "@/lib/data";
import { JsonLd } from "@/components/shared/json-ld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import CitiesClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Cities",
    description: "Browse cities worldwide with current time, weather, and timezone information.",
    keywords: ["world cities", "city time", "city weather", "cities by country", "city database"],
    openGraph: {
      title: "Cities",
      description: "Browse cities worldwide with current time, weather, and timezone information.",
      type: "website",
    },
    alternates: getAlternates(locale, "/cities"),
  };
}

export default async function CitiesIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const cityCount = getCityCount();
  const topCities = [...cities].sort((a, b) => b.population - a.population).slice(0, 50);
  const cityItemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Cities of the World",
    description: "Browse cities worldwide with current time, timezone, weather, and population information.",
    numberOfItems: cityCount,
    itemListElement: topCities.map((city, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${city.name}, ${city.countryName}`,
      url: `https://datetimefrom.com/cities/${city.slug}`,
    })),
  };
  return (
    <>
      <JsonLd data={cityItemListSchema as Record<string, unknown>} />
      <CitiesClient />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="cities"
          currentPath={`/${locale}/cities`}
        />
      </div>
    </>
  );
}
