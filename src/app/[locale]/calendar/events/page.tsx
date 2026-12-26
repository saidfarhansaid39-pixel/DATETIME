import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { ToolContent } from "@/components/seo/tool-content";
import CalendarEventsClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calendar" });
  const x = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: `${t("events")}`,
    description: x("eventsDesc"),
    keywords: ["world events", "important dates", "international holidays", "observances", "calendar events"],
    openGraph: {
      title: `${t("events")}`,
      description: x("eventsDesc"),
    },
    alternates: getAlternates(locale, "/calendar/events"),
    robots: getRobotsForLocalePath(locale, "/calendar/events"),
  };
}

export default async function EventsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calendar" });
  const common = await getTranslations({ locale, namespace: "common" });
  const x = await getTranslations({ locale, namespace: "toolExtras" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t("events"),
    description: x("eventsDesc"),
    url: `https://timedate.online/${locale}/calendar/events`,
    applicationCategory: "ReferenceApplication",
    operatingSystem: "Web",
    inLanguage: locale,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <>
      <JsonLd data={webAppSchema} />
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.calendar"), href: "/calendar" }, { label: t("events") }]} />
      <CalendarEventsClient />
      <ToolContent locale={locale} ns="calendar" toolKey="events" />
    </>
  );
}
