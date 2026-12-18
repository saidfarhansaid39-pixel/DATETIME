import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import CalendarEventsClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calendar" });
  return {
    title: `${t("events")}`,
    description: "Important dates and events worldwide. Browse holidays, observances, and special occasions.",
    keywords: ["calendar events", "important dates", "world events", "special occasions", "observances"],
    openGraph: {
      title: `${t("events")}`,
      description: "Important dates and events worldwide.",
      type: "website",
    },
    alternates: getAlternates(locale, "/calendar/events"),
  };
}

export default async function EventsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calendar" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Calendar Events",
    url: `https://datetimefrom.com/${locale}/calendar/events`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: "Home", href: "/" }, { label: t("title"), href: `/${locale}/calendar` }, { label: t("events") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="sr-only">{t("events")}</h1>
      <CalendarEventsClient />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="calendar-events"
          currentPath={`/${locale}/calendar/events`}
        />
      </div>
    </>
  );
}
