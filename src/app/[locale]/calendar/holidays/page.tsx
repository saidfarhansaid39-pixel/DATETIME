import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calendar" });
  return {
    title: t("holidays"),
    description: t("holidaysDesc"),
    alternates: getAlternates(locale, "/calendar/holidays"),
  };
}

export default async function CalendarHolidaysRedirect({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect("/holidays");
  return <MatrixNavigation locale={locale} tool="calendar-holidays" currentPath={`/${locale}/calendar/holidays`} />;
}
