import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import DateCalcClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: t("smartDateCalculator"),
    description: t("smartDateCalculatorDesc"),
    alternates: getAlternates(locale, "/date/date-calculator"),
    robots: getRobotsForLocalePath(locale, "/date/date-calculator"),
  };
}
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return (<><BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.date"), href: "/date" }, { label: t("smartDateCalculator") }]} /><DateCalcClient /></>);
}
