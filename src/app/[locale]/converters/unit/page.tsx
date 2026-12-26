import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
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
    description: t("unitDesc"),
    keywords: ["unit converter", "measurement converter", "length converter", "weight converter", "metric converter"],
    openGraph: {
      title: `${t("unit")}`,
      description: t("unitDesc"),
      type: "website",
    },
    alternates: getAlternates(locale, "/converters/unit"),
    robots: getRobotsForLocalePath(locale, "/converters/unit"),
  };
}

export default async function UnitConverterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "converters" });
  const common = await getTranslations({ locale, namespace: "common" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t("unit"),
    url: `https://timedate.online/${locale}/converters/unit`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: t("title"), href: `/${locale}/converters` }, { label: t("unit") }]} />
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
