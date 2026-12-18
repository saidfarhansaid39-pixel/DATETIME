import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import NewYearClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "New Year Countdown — Who Celebrates First",
    description: "Live countdown to the next New Year around the world. See which time zones welcome January 1 first and how long until midnight in each zone.",
    keywords: ["new year countdown", "who celebrates new year first", "new year around the world", "kiritimati new year"],
    openGraph: {
      title: "New Year Countdown — Who Celebrates First",
      description: "Count down to midnight in time zones around the world and see who enters the New Year first.",
      type: "website",
    },
    alternates: getAlternates(locale, "/timers/new-year"),
  };
}

export default async function NewYearPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  return (
    <>
      <BreadcrumbJsonLd items={[
        { label: common("nav.home"), href: "/" },
        { label: "Timers", href: "/timers" },
        { label: "New Year Countdown" },
      ]} />
      <NewYearClient />
    </>
  );
}
