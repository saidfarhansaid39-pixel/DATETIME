import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import StopwatchClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Stopwatch",
    description: "Online stopwatch with lap times. Start, stop, reset, and record laps.",
    alternates: getAlternates(locale, "/timers/stopwatch"),
  };
}

export default async function StopwatchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: "Timers", href: "/timers" }, { label: "Stopwatch" }]} />
      <StopwatchClient />
    </>
  );
}
