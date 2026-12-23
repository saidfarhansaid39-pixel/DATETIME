import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { getWorldTimeChanges } from "@/lib/world-time-changes";
import TimeChangesClient from "./client-page";

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const title = te("timeChangesTitle");
  const description = te("timeChangesDesc");
  return {
    title,
    description,
    keywords: ["time changes worldwide", "DST change dates", "daylight saving time transitions", "clock change schedule", "spring forward fall back"],
    openGraph: { title, description, type: "website" },
    alternates: getAlternates(locale, "/time/changes"),
    robots: getRobotsForLocalePath(locale, "/time/changes"),
  };
}

export default async function TimeChangesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const common = await getTranslations({ locale, namespace: "common" });

  const currentYear = new Date().getUTCFullYear();
  const years = [currentYear - 1, currentYear, currentYear + 1];
  const dataByYear = Object.fromEntries(years.map((y) => [y, getWorldTimeChanges(y)]));

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: te("timeChangesTitle"),
    description: te("timeChangesDesc"),
    url: `https://datetimefrom.com/${locale}/time/changes`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.time"), href: "/time" }, { label: te("timeChangesTitle") }]} />
      <JsonLd data={webAppSchema} />
      <TimeChangesClient initialYear={currentYear} years={years} dataByYear={dataByYear} />
    </>
  );
}
