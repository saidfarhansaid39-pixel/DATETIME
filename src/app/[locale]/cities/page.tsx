import type { Metadata } from "next";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { getCityCount } from "@/lib/cities-server";
import { cities } from "@/lib/data";
import { JsonLd } from "@/components/shared/json-ld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import CitiesClient from "./client-page";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  const sp = (await searchParams) || {};
  const hasCountryFilter = Boolean(sp.country);
  const t = await getTranslations({ locale, namespace: "cities" });
  return {
    title: t("title"),
    description: t("description"),
    keywords: ["world cities", "city time", "city weather", "cities by country", "city database"],
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
    alternates: getAlternates(locale, "/cities"),
    robots: hasCountryFilter
      ? { index: false, follow: true }
      : getRobotsForLocalePath(locale, "/cities"),
  };
}

export default async function CitiesIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const cityCount = getCityCount();
  const topCities = [...cities].sort((a, b) => b.population - a.population).slice(0, 50);
  const t = await getTranslations({ locale, namespace: "cities" });
  const cityItemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: t("title"),
    description: t("description"),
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
