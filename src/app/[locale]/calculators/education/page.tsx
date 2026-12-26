import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import CalculatorsEducationClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calculators" });
  return {
    title: `${t("education")}`,
    description: t("educationDesc"),
    keywords: ["education calculator", "grade calculator", "GPA calculator", "final grade calculator", "student tools"],
    openGraph: {
      title: `${t("education")}`,
      description: t("educationDesc"),
      type: "website",
    },
    alternates: getAlternates(locale, "/calculators/education"),
    robots: getRobotsForLocalePath(locale, "/calculators/education"),
  };
}

export default async function EducationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calculators" });
  const common = await getTranslations({ locale, namespace: "common" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t("education"),
    url: `https://timedate.online/${locale}/calculators/education`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };
  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: t("title"), href: `/${locale}/calculators` }, { label: t("education") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="sr-only">{t("education")}</h1>
      <CalculatorsEducationClient />
      <ToolContent locale={locale} ns="calculators" toolKey="education" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="calculators-education"
          currentPath={`/${locale}/calculators/education`}
        />
      </div>
    </>
  );
}
