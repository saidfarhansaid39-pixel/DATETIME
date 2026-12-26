import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import CalendarYearClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; year: string }> }): Promise<Metadata> {
  const { locale, year } = await params;
  const t = await getTranslations({ locale, namespace: "calendar" });
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: `${year} ${t("title")}`,
    description: te("yearlyCalendarFor", { year }),
    keywords: [`calendar ${year}`, `year ${year}`, `${year} calendar`, `yearly calendar ${year}`, `${year} months`],
    openGraph: {
      title: `${year} ${t("title")}`,
      description: te("yearlyCalendarForShort", { year }),
      type: "website",
    },
    alternates: getAlternates(locale, `/calendar/${year}`),
    robots: getRobotsForLocalePath(locale, `/calendar/${year}`),
  };
}

export default async function YearCalendarPage({ params }: { params: Promise<{ locale: string; year: string }> }) {
  const { locale, year } = await params;
  const t = await getTranslations({ locale, namespace: "calendar" });
  const common = await getTranslations({ locale, namespace: "common" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${year} Calendar`,
    url: `https://timedate.online/${locale}/calendar/${year}`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: t("title"), href: `/${locale}/calendar` }, { label: `${year}` }]} />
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
