import type { Metadata } from "next";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import ConvertersCurrencyClient from "./client-page";
import { getRatesForBase } from "@/lib/api/exchangeService";

export const revalidate = 900;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "converters" });
  const x = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: `${t("currency")}`,
    description: x("currencyDesc"),
    keywords: ["currency converter", "exchange rate", "forex converter", "money converter", "currency exchange"],
    openGraph: {
      title: `${t("currency")}`,
      description: x("currencyDesc"),
    },
    alternates: getAlternates(locale, "/converters/currency"),
    robots: getRobotsForLocalePath(locale, "/converters/currency"),
  };
}

export default async function CurrencyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "converters" });
  const common = await getTranslations({ locale, namespace: "common" });

  const rows = await getRatesForBase("USD");
  const rateMap: Record<string, number> = { USD: 1 };
  for (const row of rows) {
    if (/^[A-Z]{3}$/.test(row.target) && Number.isFinite(row.rate) && row.rate > 0) rateMap[row.target] = row.rate;
  }
  const codes = Object.keys(rateMap).sort();
  const initialUpdatedAt = new Date().toISOString();

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t("currency"),
    description: (await getTranslations({ locale, namespace: "toolExtras" }))("currencyDesc"),
    url: `https://timedate.online/${locale}/converters/currency`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "Web",
    inLanguage: locale,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <>
      <JsonLd data={webAppSchema} />
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.converters"), href: "/converters" }, { label: t("currency") }]} />
      <h1 className="sr-only">{t("currency")}</h1>
      <ConvertersCurrencyClient initialRates={rateMap} initialCodes={codes} initialUpdatedAt={initialUpdatedAt} />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation locale={locale} tool="currency" currentPath={`/${locale}/converters/currency`} />
      </div>
      <ToolContent locale={locale} ns="converters" toolKey="currency" />
    </>
  );
}
