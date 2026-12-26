import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import ThemedTimersClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return { title: t("themedTimersTitle"), description: t("themedTimersDesc"), alternates: getAlternates(locale, "/timers/themed"),
    robots: getRobotsForLocalePath(locale, "/timers/themed"), };
}

export default async function ThemedTimersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return (<><BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.timers"), href: "/timers" }, { label: t("themedTimersTitle") }]} /><ThemedTimersClient /></>);
}
