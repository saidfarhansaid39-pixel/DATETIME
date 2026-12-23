import type { Metadata } from "next";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import TimeTimezoneConverterClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "time" });
  return {
    title: t("timezoneConverter"),
    description: t("timezoneConverterDesc"),
    keywords: ["timezone converter", "time zone converter", "time converter", "convert time zones", "world time converter"],
    openGraph: {
      title: t("timezoneConverter"),
      description: t("timezoneConverterDesc"),
      type: "website",
    },
    alternates: getAlternates(locale, "/time/timezone-converter"),
    robots: getRobotsForLocalePath(locale, "/time/timezone-converter"),
  };
}

export default async function TimezoneConverterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "time" });
  const common = await getTranslations({ locale, namespace: "common" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t("timezoneConverter"),
    url: `https://datetimefrom.com/${locale}/time/timezone-converter`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: t("title"), href: `/${locale}/time` }, { label: t("timezoneConverter") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <TimeTimezoneConverterClient />
      <ToolContent locale={locale} ns="time" toolKey="timezoneConverter" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="timezone-converter"
          currentPath={`/${locale}/time/timezone-converter`}
        />
      </div>
    </>
  );
}
