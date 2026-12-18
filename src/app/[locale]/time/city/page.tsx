import { redirect } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Cities",
    description: "Browse cities by timezone",
    alternates: getAlternates(locale, "/time/city"),
  };
}

export default async function TimeCityIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/time", locale });
  return <MatrixNavigation locale={locale} tool="city-list" currentPath={`/${locale}/time/city`} />;
}
