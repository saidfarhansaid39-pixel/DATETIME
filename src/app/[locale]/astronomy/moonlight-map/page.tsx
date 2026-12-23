import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { infoMetadata, InfoPage } from "@/components/shared/info-page";
import { getLocalizedInfoConfig } from "@/lib/info-page-i18n";
import { GoogleMapsScript } from "@/components/shared/google-maps-script";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return infoMetadata(locale, await getLocalizedInfoConfig(locale, "astronomyMoonlightMap", "/astronomy/moonlight-map"));
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const config = await getLocalizedInfoConfig(locale, "astronomyMoonlightMap", "/astronomy/moonlight-map");
  return (
    <>
      <GoogleMapsScript />
      <InfoPage config={config} homeLabel={common("nav.home")} />
    </>
  );
}
