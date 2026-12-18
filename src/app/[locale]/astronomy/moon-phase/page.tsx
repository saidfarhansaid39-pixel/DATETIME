import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import AstronomyMoonPhaseClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: `Moon Phases Today – Current Phase & Full Moon Calendar ${new Date().getFullYear()}`,
    description: "See tonight\u2019s moon phase, illumination percentage, and moon age, plus the full lunar calendar with exact new moon and full moon dates for any city worldwide.",
    keywords: ["moon phase today", "tonights moon phase", "full moon calendar", "lunar calendar", "new moon dates", "moon illumination"],
    openGraph: {
      title: `Moon Phases Today – Current Phase & Full Moon Calendar ${new Date().getFullYear()}`,
      description: "See tonight's moon phase, illumination percentage, and moon age, plus the full lunar calendar with exact new moon and full moon dates for any city worldwide.",
      type: "website",
    },
    alternates: getAlternates(locale, "/astronomy/moon-phase"),
  };
}

export default async function MoonPhasePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "astronomy" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Moon Phase Calendar",
    url: `https://datetimefrom.com/${locale}/astronomy/moon-phase`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: "Home", href: "/" }, { label: t("title"), href: `/${locale}/astronomy` }, { label: t("moonPhase") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="sr-only">{t("moonPhase")}</h1>
      <AstronomyMoonPhaseClient />
      <ToolContent locale={locale} ns="astronomy" toolKey="moonPhase" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="moon-phase"
          currentPath={`/${locale}/astronomy/moon-phase`}
        />
      </div>
    </>
  );
}
