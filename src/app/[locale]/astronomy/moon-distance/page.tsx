import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MoonDistanceClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Moon Distance Calculator",
    description: "Find out how far the Moon is from Earth right now or on any date. See perigee, apogee, lunar phase and an approximate distance chart.",
    keywords: ["moon distance", "how far is the moon", "perigee", "apogee", "lunar distance calculator"],
    openGraph: {
      title: "Moon Distance Calculator",
      description: "How far is the Moon from Earth? Calculate distance, phase and next perigee or apogee for any date.",
      type: "website",
    },
    alternates: getAlternates(locale, "/astronomy/moon-distance"),
  };
}

export default async function MoonDistancePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  return (
    <>
      <BreadcrumbJsonLd items={[
        { label: common("nav.home"), href: "/" },
        { label: "Astronomy", href: "/astronomy" },
        { label: "Moon Distance" },
      ]} />
      <MoonDistanceClient />
    </>
  );
}
