import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import TimerClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: "Online Timer", description: "Set an online countdown timer with alarm. Hours, minutes, and seconds.", alternates: getAlternates(locale, "/timers/timer") };
}

export default async function TimerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  return (<><BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: "Timers", href: "/timers" }, { label: "Timer" }]} /><TimerClient /></>);
}
