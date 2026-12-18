import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import Client from "./client-page";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> { const { locale } = await params; return { title: "On This Day in History", description: "Discover historical events that happened on this day, with live data from a public historical events source.", alternates: getAlternates(locale, "/calendar/on-this-day") }; }
export default async function Page({ params }: { params: Promise<{ locale: string }> }) { const { locale } = await params; const common = await getTranslations({ locale, namespace: "common" }); return (<><BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.calendar"), href: "/calendar" }, { label: "On This Day" }]} /><Client /></>); }
