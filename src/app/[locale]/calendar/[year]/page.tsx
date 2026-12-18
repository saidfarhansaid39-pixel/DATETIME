import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import CalendarYearClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; year: string }> }): Promise<Metadata> {
  const { locale, year } = await params;
  const t = await getTranslations({ locale, namespace: "calendar" });
  return {
    title: `${year} ${t("title")}`,
    description: `Yearly calendar for ${year}. View all months, weeks, and days for ${year}.`,
    keywords: [`calendar ${year}`, `year ${year}`, `${year} calendar`, `yearly calendar ${year}`, `${year} months`],
    openGraph: {
      title: `${year} ${t("title")}`,
      description: `Yearly calendar for ${year}.`,
      type: "website",
    },
    alternates: getAlternates(locale, `/calendar/${year}`),
  };
}

export default async function YearCalendarPage({ params }: { params: Promise<{ locale: string; year: string }> }) {
  const { locale, year } = await params;
  const t = await getTranslations({ locale, namespace: "calendar" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${year} Calendar`,
    url: `https://datetimefrom.com/${locale}/calendar/${year}`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: "Home", href: "/" }, { label: t("title"), href: `/${locale}/calendar` }, { label: `${year}` }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="sr-only">{`${year} ${t("title")}`}</h1>
      <CalendarYearClient />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="calendar-year"
          currentPath={`/${locale}/calendar/${year}`}
        />
      </div>
    </>
  );
}
