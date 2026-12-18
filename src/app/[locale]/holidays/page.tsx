import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { countries, holidays } from "@/lib/data";
import { JsonLd } from "@/components/shared/json-ld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import HolidaysHubClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "holidays" });
  return {
    title: `${t("title")}`,
    description: "Browse public holidays by country worldwide.",
    keywords: ["public holidays", "national holidays", "bank holidays", "holidays by country", "observances"],
    openGraph: {
      title: `${t("title")}`,
      description: "Browse public holidays by country worldwide.",
      type: "website",
    },
    alternates: getAlternates(locale, "/holidays"),
  };
}

export default async function HolidaysIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  const topHolidays = [...new Map(holidays.map(h => [h.name, h])).values()].slice(0, 50);
  const holidayItemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Public Holidays Worldwide",
    description: "Browse public holidays, bank holidays, and observances from countries around the world.",
    numberOfItems: holidays.length,
    itemListElement: topHolidays.map((h, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${h.name} (${h.date})`,
    })),
  };

  return (
    <>
      <JsonLd data={holidayItemListSchema as Record<string, unknown>} />
      <HolidaysHubClient />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="holidays"
          currentPath={`/${locale}/holidays`}
        />
      </div>
    </>
  );
}
