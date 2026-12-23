import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { infoMetadata, InfoPage } from "@/components/shared/info-page";
import { getLocalizedInfoConfig } from "@/lib/info-page-i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return infoMetadata(locale, await getLocalizedInfoConfig(locale, "guidesTimezoneAnomalies", "/guides/timezone-anomalies"));
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const config = await getLocalizedInfoConfig(locale, "guidesTimezoneAnomalies", "/guides/timezone-anomalies");
  return <InfoPage config={config} homeLabel={common("nav.home")} />;
}
