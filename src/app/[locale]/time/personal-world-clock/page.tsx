import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import WorldClockClient from "../world-clock/client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "time" });
  return {
    title: t("personalWorldClock"),
    description: t("personalWorldClockDesc"),
    alternates: { canonical: `https://datetimefrom.com/${locale}/time/world-clock` },
    robots: { index: false, follow: true },
  };
}

export default async function Page() {
  return <Suspense><WorldClockClient /></Suspense>;
}
