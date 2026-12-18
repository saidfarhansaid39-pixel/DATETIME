import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import Client from "./client-page";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> { const { locale } = await params; return { title: "UTC Time", description: "Current Coordinated Universal Time (UTC), with date and Unix timestamp.", alternates: getAlternates(locale, "/time/utc") }; }
export default async function Page({ params }: { params: Promise<{ locale: string }> }) { const { locale } = await params; const common = await getTranslations({ locale, namespace: "common" }); return (<><BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.time"), href: "/time" }, { label: "UTC Time" }]} /><Client /></>); }
