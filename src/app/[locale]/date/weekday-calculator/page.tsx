import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import Client from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "date" });
  return { title: t("weekdayCalculator"), description: t("weekdayCalculatorDesc"), alternates: getAlternates(locale, "/date/weekday-calculator"),
    robots: getRobotsForLocalePath(locale, "/date/weekday-calculator"), };
}
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const t = await getTranslations({ locale, namespace: "date" });
  return (<><BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.date"), href: "/date" }, { label: t("weekdayCalculator") }]} /><Client /></>);
}
