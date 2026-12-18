import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import WorldClockClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "time" });
  return {
    title: `${t("worldClock")}`,
    description: "Current local time in cities around the world. View time, timezone, and DST information for any city.",
    keywords: ["world clock", "current time", "local time", "time around the world", "world time zones"],
    openGraph: {
      title: `${t("worldClock")}`,
      description: "Current local time in cities around the world.",
      type: "website",
    },
    alternates: getAlternates(locale, "/time/world-clock"),
  };
}

export default async function WorldClockPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "time" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "World Clock",
    url: `https://datetimefrom.com/${locale}/time/world-clock`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: "Home", href: "/" }, { label: t("title"), href: `/${locale}/time` }, { label: t("worldClock") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("worldClock")}</h1>
      <WorldClockClient />
      <ToolContent locale={locale} ns="time" toolKey="worldClock" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="world-clock"
          currentPath={`/${locale}/time/world-clock`}
        />
      </div>
    </>
  );
}
