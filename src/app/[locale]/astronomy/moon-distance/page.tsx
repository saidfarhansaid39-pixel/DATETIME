import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { ToolContent } from "@/components/seo/tool-content";
import MoonDistanceClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: t("moonDistanceTitle"),
    description: t("moonDistanceDesc"),
    keywords: ["moon distance", "how far is the moon", "perigee", "apogee", "lunar distance calculator"],
    openGraph: {
      title: t("moonDistanceTitle"),
      description: t("moonDistanceDesc"),
      type: "website",
    },
    alternates: getAlternates(locale, "/astronomy/moon-distance"),
    robots: getRobotsForLocalePath(locale, "/astronomy/moon-distance"),
  };
}

export default async function MoonDistancePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return (
    <>
      <BreadcrumbJsonLd items={[
        { label: common("nav.home"), href: "/" },
        { label: common("nav.astronomy"), href: "/astronomy" },
        { label: t("moonDistanceTitle") },
      ]} />
      <MoonDistanceClient />
      <ToolContent locale={locale} ns="toolExtras" toolKey="moonDistance" />
    </>
  );
}
