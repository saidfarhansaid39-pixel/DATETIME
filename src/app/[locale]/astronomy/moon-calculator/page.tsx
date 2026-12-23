import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MoonCalculatorClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const title = te("moonCalTitle");
  const description = te("moonCalDesc");
  return {
    title,
    description,
    keywords: ["moon calculator", "moon phase calendar", "moonrise moonset", "full moon dates", "moon illumination"],
    openGraph: { title, description, type: "website" },
    alternates: getAlternates(locale, "/astronomy/moon-calculator"),
    robots: getRobotsForLocalePath(locale, "/astronomy/moon-calculator"),
  };
}

export default async function MoonCalculatorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const common = await getTranslations({ locale, namespace: "common" });
  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: te("moonCalTitle"),
    description: te("moonCalDesc"),
    url: `https://datetimefrom.com/${locale}/astronomy/moon-calculator`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };
  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.astronomy"), href: "/astronomy" }, { label: te("moonCalTitle") }]} />
      <JsonLd data={webAppSchema} />
      <MoonCalculatorClient />
    </>
  );
}
