import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import ConvertersCurrencyClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "converters" });
  return {
    title: `${t("currency")}`,
    description: "Convert currencies with live exchange rates. Free online currency converter for all world currencies.",
    keywords: ["currency converter", "exchange rate", "forex converter", "money converter", "currency exchange"],
    openGraph: {
      title: `${t("currency")}`,
      description: "Convert currencies with live exchange rates.",
      type: "website",
    },
    alternates: getAlternates(locale, "/converters/currency"),
  };
}

export default async function CurrencyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "converters" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Currency Converter",
    url: `https://datetimefrom.com/${locale}/converters/currency`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: "Home", href: "/" }, { label: t("title"), href: `/${locale}/converters` }, { label: t("currency") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="sr-only">{t("currency")}</h1>
      <ConvertersCurrencyClient />
      <ToolContent locale={locale} ns="converters" toolKey="currency" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="currency-converter"
          currentPath={`/${locale}/converters/currency`}
        />
      </div>
    </>
  );
}
