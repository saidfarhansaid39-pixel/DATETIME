import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import EmbedWidgetsClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: t("embedTitle"),
    description: t("embedDesc"),
    keywords: ["embed clock widget", "countdown widget", "weather widget", "free html widget"],
    alternates: getAlternates(locale, "/widgets/embed"),
    robots: getRobotsForLocalePath(locale, "/widgets/embed"),
  };
}

export default async function EmbedPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return (
    <>
      <BreadcrumbJsonLd items={[
        { label: common("nav.home"), href: "/" },
        { label: common("nav.widgets"), href: "/widgets" },
        { label: t("embedTitle") },
      ]} />
      <EmbedWidgetsClient />
    </>
  );
}
