import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Holidays",
    description: "Browse holidays and observances",
    alternates: getAlternates(locale, "/calendar/holidays"),
  };
}

export default async function CalendarHolidaysRedirect({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect("/holidays");
  return <MatrixNavigation locale={locale} tool="calendar-holidays" currentPath={`/${locale}/calendar/holidays`} />;
}
