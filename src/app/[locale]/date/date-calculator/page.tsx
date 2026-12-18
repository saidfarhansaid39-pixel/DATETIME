import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import DateCalcClient from "./client-page";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> { const { locale } = await params; return { title: "Date Calculator - Add or Subtract Days", description: "Add or subtract days, weeks, months, or years from a date.", alternates: getAlternates(locale, "/date/date-calculator") }; }
export default async function Page({ params }: { params: Promise<{ locale: string }> }) { const { locale } = await params; const common = await getTranslations({ locale, namespace: "common" }); return (<><BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.date"), href: "/date" }, { label: "Date Calculator" }]} /><DateCalcClient /></>); }
