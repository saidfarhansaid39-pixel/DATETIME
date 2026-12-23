import type { Metadata } from "next";
import { Suspense } from "react";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import CountdownClient from "./client-page";

type Props = { params: Promise<{ locale: string }>; searchParams?: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  const sp = (await searchParams) || {};
  const hasEvent = Boolean(sp.event);
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  const title = t("countdownTitle");
  const description = t("countdownLead");
  return {
    title,
    description,
    alternates: getAlternates(locale, "/timers/countdown"),
    robots: hasEvent ? { index: false, follow: true } : undefined,
    openGraph: { title, description, type: "website" },
  };
}
export default async function CountdownPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return (<><BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.timers"), href: "/timers" }, { label: t("countdownTitle") }]} /><Suspense><CountdownClient /></Suspense></>);
}
