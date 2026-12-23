import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import DateBusinessDaysClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "date" });
  const x = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: `${t("businessDays")}`,
    description: x("businessDaysLead"),
    keywords: ["business days calculator", "working days", "weekdays calculator", "business day counter", "work days between dates"],
    openGraph: {
      title: `${t("businessDays")}`,
      description: x("businessDaysLead"),
      type: "website",
    },
    alternates: getAlternates(locale, "/date/business-days"),
  };
}

export default async function BusinessDaysPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "date" });
  const common = await getTranslations({ locale, namespace: "common" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t("businessDays"),
    url: `https://datetimefrom.com/${locale}/date/business-days`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: t("title"), href: "/date" }, { label: t("businessDays") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("businessDays")}</h1>
      <DateBusinessDaysClient />
      <ToolContent locale={locale} ns="date" toolKey="businessDays" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="business-days"
          currentPath="/date/business-days"
        />
      </div>
    </>
  );
}
