import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import AstronomySunriseSunsetClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: `Sunrise & Sunset Times \u2013 Golden Hour & Daylight Hours for Any City`,
    description: "Exact sunrise and sunset times for any city and date, with golden hour, blue hour, twilight schedule, solar noon, and daylight duration calculations.",
    keywords: ["sunrise time today", "sunset time tonight", "golden hour calculator", "daylight hours", "twilight times", "sun calculator"],
    openGraph: {
      title: `Sunrise & Sunset Times \u2013 Golden Hour & Daylight Hours for Any City`,
      description: "Calculate sunrise, sunset, and daylight hours for any city worldwide.",
      type: "website",
    },
    alternates: getAlternates(locale, "/astronomy/sunrise-sunset"),
  };
}

export default async function SunriseSunsetPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "astronomy" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Sunrise & Sunset Calculator",
    url: `https://datetimefrom.com/${locale}/astronomy/sunrise-sunset`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: "Home", href: "/" }, { label: t("title"), href: `/${locale}/astronomy` }, { label: t("sunriseSunset") }]} />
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
