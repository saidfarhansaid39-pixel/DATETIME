import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { infoMetadata, InfoPage } from "@/components/shared/info-page";
import { getLocalizedInfoConfig } from "@/lib/info-page-i18n";
import { cities } from "@/lib/data";
import InteractiveTimezoneMap, { type MapCity } from "./interactive-map";
import { GoogleMapsScript } from "@/components/shared/google-maps-script";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return infoMetadata(locale, await getLocalizedInfoConfig(locale, "timezonesMap", "/timezones/map"));
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const config = await getLocalizedInfoConfig(locale, "timezonesMap", "/timezones/map");
  const mapCities: MapCity[] = [...cities]
    .sort((a, b) => b.population - a.population)
    .slice(0, 90)
    .map((c) => ({ slug: c.slug, name: c.name, lat: c.lat, lng: c.lng, timezone: c.timezone, countryName: c.countryName }));
  return (
    <>
      <GoogleMapsScript />
      <InteractiveTimezoneMap cities={mapCities} />
      <InfoPage config={config} homeLabel={common("nav.home")} />
    </>
  );
}
