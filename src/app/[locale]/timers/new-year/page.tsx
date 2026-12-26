import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { ToolContent } from "@/components/seo/tool-content";
import NewYearClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: t("newYearTitle"),
    description: t("newYearDesc"),
    keywords: ["new year countdown", "who celebrates new year first", "new year around the world", "kiritimati new year"],
    openGraph: {
      title: t("newYearTitle"),
      description: t("newYearDesc"),
      type: "website",
    },
    alternates: getAlternates(locale, "/timers/new-year"),
    robots: getRobotsForLocalePath(locale, "/timers/new-year"),
  };
}

export default async function NewYearPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return (
    <>
      <BreadcrumbJsonLd items={[
        { label: common("nav.home"), href: "/" },
        { label: common("nav.timers"), href: "/timers" },
        { label: t("newYearTitle") },
      ]} />
      <NewYearClient />
      <ToolContent locale={locale} ns="toolExtras" toolKey="newYear" />
    </>
  );
}
