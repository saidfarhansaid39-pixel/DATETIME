import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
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
    description: t("financeDesc"),
    keywords: ["finance calculator", "loan calculator", "tip calculator", "mortgage calculator", "financial tools"],
    openGraph: {
      title: `${t("finance")}`,
      description: t("financeDesc"),
      type: "website",
    },
    alternates: getAlternates(locale, "/calculators/finance"),
    robots: getRobotsForLocalePath(locale, "/calculators/finance"),
  };
}

export default async function FinancePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calculators" });
  const common = await getTranslations({ locale, namespace: "common" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t("finance"),
    url: `https://timedate.online/${locale}/calculators/finance`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: t("title"), href: `/${locale}/calculators` }, { label: t("finance") }]} />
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
