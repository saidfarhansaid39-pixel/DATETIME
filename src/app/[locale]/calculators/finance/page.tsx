import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import CalculatorsFinanceClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calculators" });
  return {
    title: `${t("finance")}`,
    description: "Free online finance calculators. Loan calculator, tip calculator, mortgage calculator, and more.",
    keywords: ["finance calculator", "loan calculator", "tip calculator", "mortgage calculator", "financial tools"],
    openGraph: {
      title: `${t("finance")}`,
      description: "Free online finance calculators for loans, tips, mortgages, and investments.",
      type: "website",
    },
    alternates: getAlternates(locale, "/calculators/finance"),
  };
}

export default async function FinancePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calculators" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Finance Calculators",
    url: `https://datetimefrom.com/${locale}/calculators/finance`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: "Home", href: "/" }, { label: t("title"), href: `/${locale}/calculators` }, { label: t("finance") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="sr-only">{t("finance")}</h1>
      <CalculatorsFinanceClient />
      <ToolContent locale={locale} ns="calculators" toolKey="finance" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="calculators-finance"
          currentPath={`/${locale}/calculators/finance`}
        />
      </div>
    </>
  );
}
