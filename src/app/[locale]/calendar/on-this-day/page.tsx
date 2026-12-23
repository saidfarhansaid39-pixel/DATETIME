import type { Metadata } from "next";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { getOnThisDay } from "@/lib/api/historyService";
import Client from "./client-page";

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  const now = new Date();
  const label = new Intl.DateTimeFormat(locale, { month: "long", day: "numeric" }).format(now);
  return {
    title: `${t("onThisDayTitle")} — ${label}`,
    description: t("onThisDayDesc"),
    keywords: ["on this day", "this day in history", "historical events today", "what happened on this day"],
    alternates: getAlternates(locale, "/calendar/on-this-day"),
    robots: getRobotsForLocalePath(locale, "/calendar/on-this-day"),
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  const now = new Date();
  const initialDate = now.toISOString().slice(0, 10);
  const initialEvents = await getOnThisDay(now.getUTCMonth() + 1, now.getUTCDate());
  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.calendar"), href: "/calendar" }, { label: t("onThisDayTitle") }]} />
      <Client initialDate={initialDate} initialEvents={initialEvents} />
    </>
  );
}
