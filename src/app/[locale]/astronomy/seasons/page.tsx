import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { infoMetadata } from "@/components/shared/info-page";
import { getLocalizedInfoConfig } from "@/lib/info-page-i18n";
import Client from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return infoMetadata(locale, await getLocalizedInfoConfig(locale, "astronomySeasons", "/astronomy/seasons"));
}

type SeasonsConfig = Awaited<ReturnType<typeof getLocalizedInfoConfig>> &
  Pick<Parameters<typeof Client>[0], "labels" | "eventNames" | "seasonNames">;

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const config = (await getLocalizedInfoConfig(locale, "astronomySeasons", "/astronomy/seasons")) as SeasonsConfig;
  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, ...config.crumbs, { label: config.title }]} />
      <Client
        crumbs={config.crumbs}
        title={config.title}
        intro={config.intro}
        labels={config.labels}
        eventNames={config.eventNames}
        seasonNames={config.seasonNames}
      />
    </>
  );
}
