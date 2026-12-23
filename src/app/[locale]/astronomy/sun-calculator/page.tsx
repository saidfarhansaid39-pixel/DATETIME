import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import SunCalculatorClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const title = te("sunCalTitle");
  const description = te("sunCalDesc");
  return {
    title,
    description,
    keywords: ["sun calculator", "sunrise sunset calculator", "solar altitude azimuth", "twilight times", "golden hour calculator"],
    openGraph: { title, description, type: "website" },
    alternates: getAlternates(locale, "/astronomy/sun-calculator"),
    robots: getRobotsForLocalePath(locale, "/astronomy/sun-calculator"),
  };
}

export default async function SunCalculatorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const common = await getTranslations({ locale, namespace: "common" });
  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: te("sunCalTitle"),
    description: te("sunCalDesc"),
    url: `https://datetimefrom.com/${locale}/astronomy/sun-calculator`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };
  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.astronomy"), href: "/astronomy" }, { label: te("sunCalTitle") }]} />
      <JsonLd data={webAppSchema} />
      <SunCalculatorClient />
    </>
  );
}
