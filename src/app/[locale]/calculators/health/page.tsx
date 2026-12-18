import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import CalculatorsHealthClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calculators" });
  return {
    title: `${t("health")}`,
    description: "Free online health calculators. BMI calculator, BMR calculator, calorie counter, and fitness tools.",
    keywords: ["health calculator", "BMI calculator", "BMR calculator", "fitness calculator", "body mass index"],
    openGraph: {
      title: `${t("health")}`,
      description: "Free online health calculators for BMI, BMR, calories, and fitness.",
      type: "website",
    },
    alternates: getAlternates(locale, "/calculators/health"),
  };
}

export default async function HealthPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calculators" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Health Calculators",
    url: `https://datetimefrom.com/${locale}/calculators/health`,
    applicationCategory: "HealthApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: "Home", href: "/" }, { label: t("title"), href: `/${locale}/calculators` }, { label: t("health") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="sr-only">{t("health")}</h1>
      <CalculatorsHealthClient />
      <ToolContent locale={locale} ns="calculators" toolKey="health" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="calculators-health"
          currentPath={`/${locale}/calculators/health`}
        />
      </div>
    </>
  );
}
