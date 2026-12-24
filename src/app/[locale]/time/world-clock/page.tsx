import type { Metadata } from "next";
import { Suspense } from "react";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import TimeWorldClockClient from "./client-page";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  const sp = (await searchParams) || {};
  const hasShareParams = Boolean(sp.cities || sp.c || sp.h);
  const t = await getTranslations({ locale, namespace: "time" });
  const title = t("worldClock");
  const description = t("worldClockDesc");
  return {
    title,
    description,
    keywords: ["world clock", "current time", "time zones", "international clock", "UTC time", "GMT"],
    alternates: getAlternates(locale, "/time/world-clock"),
    robots: hasShareParams
      ? { index: false, follow: true }
      : getRobotsForLocalePath(locale, "/time/world-clock"),
    openGraph: { title, description, type: "website" },
  };
}

export default async function TimeWorldClockPage({ params }: { params: Promise<{ locale: string }> }) {
  await params;
  return (
    <Suspense>
      <TimeWorldClockClient />
    </Suspense>
  );
}
