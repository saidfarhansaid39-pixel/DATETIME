import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import StopwatchClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: t("stopwatchTitle"),
    description: t("stopwatchDesc"),
    alternates: getAlternates(locale, "/timers/stopwatch"),
    robots: getRobotsForLocalePath(locale, "/timers/stopwatch"),
  };
}

export default async function StopwatchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.timers"), href: "/timers" }, { label: t("stopwatchTitle") }]} />
      <StopwatchClient />
    </>
  );
}
