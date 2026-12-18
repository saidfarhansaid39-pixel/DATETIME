import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import ConvertersTemperatureClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "converters" });
  return {
    title: `${t("temperature")}`,
    description: "Convert between Celsius, Fahrenheit, Kelvin, and more temperature scales.",
    keywords: ["temperature converter", "celsius to fahrenheit", "fahrenheit to celsius", "kelvin converter", "temperature conversion"],
    openGraph: {
      title: `${t("temperature")}`,
      description: "Convert between Celsius, Fahrenheit, Kelvin, and more temperature scales.",
      type: "website",
    },
    alternates: getAlternates(locale, "/converters/temperature"),
  };
}

export default async function TemperaturePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "converters" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Temperature Converter",
    url: `https://datetimefrom.com/${locale}/converters/temperature`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: "Home", href: "/" }, { label: t("title"), href: `/${locale}/converters` }, { label: t("temperature") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="sr-only">{t("temperature")}</h1>
      <ConvertersTemperatureClient />
      <ToolContent locale={locale} ns="converters" toolKey="temperature" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="temperature-converter"
          currentPath={`/${locale}/converters/temperature`}
        />
      </div>
    </>
  );
}
