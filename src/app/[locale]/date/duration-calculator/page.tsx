import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import DateDurationCalculatorClient from "./client-page";
import { ToolContent } from "@/components/seo/tool-content";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "date" });
  return {
    title: `${t("durationCalculator")}`,
    description: "Calculate the exact duration between two dates. Find years, months, days, hours between dates.",
    keywords: ["date duration calculator", "days between dates", "date difference", "time between dates", "date calculator"],
    openGraph: {
      title: `${t("durationCalculator")}`,
      description: "Calculate the exact duration between two dates.",
      type: "website",
    },
    alternates: getAlternates(locale, "/date/duration-calculator"),
  };
}

export default async function DurationCalculatorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "date" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Date Duration Calculator",
    url: `https://datetimefrom.com/${locale}/date/duration-calculator`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: "Home", href: "/" }, { label: t("title"), href: `/${locale}/date` }, { label: t("durationCalculator") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("durationCalculator")}</h1>
      <DateDurationCalculatorClient />
      <ToolContent locale={locale} ns="date" toolKey="durationCalculator" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="duration-calculator"
          currentPath={`/${locale}/date/duration-calculator`}
        />
      </div>
    </>
  );
}
