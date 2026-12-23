import { redirect } from "@/i18n/navigation";
import type { Metadata } from "next";
import { infoMetadata } from "@/components/shared/info-page";
import { getLocalizedInfoConfig } from "@/lib/info-page-i18n";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return infoMetadata(locale, await getLocalizedInfoConfig(locale, "timeCityIndex", "/time/city"));
}

export default async function TimeCityIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/time", locale });
  return <MatrixNavigation locale={locale} tool="city-list" currentPath={`/${locale}/time/city`} />;
}
