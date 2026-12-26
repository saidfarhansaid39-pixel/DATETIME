import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import AstronomySunriseSunsetClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "astronomy" });
  const title = t("sunriseSunset");
  const description = t("sunriseSunsetDesc");
  return {
    title,
    description,
    keywords: ["sunrise time today", "sunset time tonight", "golden hour calculator", "daylight hours", "twilight times", "sun calculator"],
    openGraph: { title, description, type: "website" },
    alternates: getAlternates(locale, "/astronomy/sunrise-sunset"),
    robots: getRobotsForLocalePath(locale, "/astronomy/sunrise-sunset"),
  };
}

export default async function SunriseSunsetPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "astronomy" });
  const common = await getTranslations({ locale, namespace: "common" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t("sunriseSunset"),
    url: `https://timedate.online/${locale}/astronomy/sunrise-sunset`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: t("title"), href: `/${locale}/astronomy` }, { label: t("sunriseSunset") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="sr-only">{t("sunriseSunset")}</h1>
      <AstronomySunriseSunsetClient />
      <ToolContent locale={locale} ns="astronomy" toolKey="sunriseSunset" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="sunrise-sunset"
          currentPath={`/${locale}/astronomy/sunrise-sunset`}
        />
      </div>
    </>
  );
}
