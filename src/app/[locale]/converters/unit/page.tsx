import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import ConvertersUnitClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "converters" });
  return {
    title: `${t("unit")}`,
    description: "Convert between units of measurement. Length, mass, volume, area, speed, and more.",
    keywords: ["unit converter", "measurement converter", "length converter", "weight converter", "metric converter"],
    openGraph: {
      title: `${t("unit")}`,
      description: "Convert between units of measurement.",
      type: "website",
    },
    alternates: getAlternates(locale, "/converters/unit"),
  };
}

export default async function UnitConverterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "converters" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Unit Converter",
    url: `https://datetimefrom.com/${locale}/converters/unit`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: "Home", href: "/" }, { label: t("title"), href: `/${locale}/converters` }, { label: t("unit") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("unit")}</h1>
      <ConvertersUnitClient />
      <ToolContent locale={locale} ns="converters" toolKey="unit" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="unit-converter"
          currentPath={`/${locale}/converters/unit`}
        />
      </div>
    </>
  );
}
