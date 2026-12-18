import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import CalculatorsMathClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calculators" });
  return {
    title: `${t("math")}`,
    description: "Free online math calculators. Percentage calculator, fraction calculator, algebra tools, and geometry solvers.",
    keywords: ["math calculator", "percentage calculator", "fraction calculator", "algebra solver", "geometry calculator"],
    openGraph: {
      title: `${t("math")}`,
      description: "Free online math calculators for percentages, fractions, algebra, and geometry.",
      type: "website",
    },
    alternates: getAlternates(locale, "/calculators/math"),
  };
}

export default async function MathPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calculators" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Math Calculators",
    url: `https://datetimefrom.com/${locale}/calculators/math`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: "Home", href: "/" }, { label: t("title"), href: `/${locale}/calculators` }, { label: t("math") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="sr-only">{t("math")}</h1>
      <CalculatorsMathClient />
      <ToolContent locale={locale} ns="calculators" toolKey="math" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="calculators-math"
          currentPath={`/${locale}/calculators/math`}
        />
      </div>
    </>
  );
}
