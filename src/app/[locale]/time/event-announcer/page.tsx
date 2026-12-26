import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import Client from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "time" });
  return { title: t("eventAnnouncer"), description: t("eventAnnouncerDesc"), alternates: getAlternates(locale, "/time/event-announcer"),
    robots: getRobotsForLocalePath(locale, "/time/event-announcer"), };
}
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const t = await getTranslations({ locale, namespace: "time" });
  return (<><BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.time"), href: "/time" }, { label: t("eventAnnouncer") }]} /><Client /></>);
}
