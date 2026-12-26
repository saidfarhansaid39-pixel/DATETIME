import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import DateAgeCalculatorClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "date" });
  const common = await getTranslations({ locale, namespace: "common" });
  return {
    title: `${t("ageCalculator")}`,
    description: t("ageCalculatorDesc"),
    keywords: ["age calculator", "how old am i", "calculate age", "birthday calculator", "age by date of birth"],
    openGraph: {
      title: `${t("ageCalculator")}`,
      description: t("ageCalculatorDesc"),
      type: "website",
    },
    alternates: getAlternates(locale, "/date/age-calculator"),
    robots: getRobotsForLocalePath(locale, "/date/age-calculator"),
  };
}

export default async function AgeCalculatorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "date" });
  const common = await getTranslations({ locale, namespace: "common" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t("ageCalculator"),
    url: `https://timedate.online/${locale}/date/age-calculator`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: t("title"), href: `/${locale}/date` }, { label: t("ageCalculator") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("ageCalculator")}</h1>
      <DateAgeCalculatorClient />
      <ToolContent locale={locale} ns="date" toolKey="ageCalculator" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="age-calculator"
          currentPath={`/${locale}/date/age-calculator`}
        />
      </div>
    </>
  );
}
