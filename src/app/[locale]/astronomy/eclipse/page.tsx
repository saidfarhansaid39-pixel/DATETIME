import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import AstronomyEclipseClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "astronomy" });
  const title = t("eclipse");
  const description = t("eclipseDesc");
  return {
    title,
    description,
    keywords: ["next eclipse", "solar eclipse dates", "lunar eclipse calendar", "eclipse visibility map", "when is the next eclipse"],
    openGraph: { title, description, type: "website" },
    alternates: getAlternates(locale, "/astronomy/eclipse"),
    robots: getRobotsForLocalePath(locale, "/astronomy/eclipse"),
  };
}

export default async function EclipsePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "astronomy" });
  const common = await getTranslations({ locale, namespace: "common" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t("eclipse"),
    url: `https://timedate.online/${locale}/astronomy/eclipse`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: t("title"), href: `/${locale}/astronomy` }, { label: t("eclipse") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="sr-only">{t("eclipse")}</h1>
      <AstronomyEclipseClient />
      <ToolContent locale={locale} ns="astronomy" toolKey="eclipse" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="astronomy-eclipse"
          currentPath={`/${locale}/astronomy/eclipse`}
        />
      </div>
    </>
  );
}
