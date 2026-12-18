import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import CountdownClient from "./client-page";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> { const { locale } = await params; return { title: "Countdown to Any Date", description: "Create a countdown to any date and time. See days, hours, minutes, and seconds remaining.", alternates: getAlternates(locale, "/timers/countdown") }; }
export default async function CountdownPage({ params }: { params: Promise<{ locale: string }> }) { const { locale } = await params; const common = await getTranslations({ locale, namespace: "common" }); return (<><BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: "Timers", href: "/timers" }, { label: "Countdown" }]} /><CountdownClient /></>); }
