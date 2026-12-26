import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: t("compareTitle"),
    description: t("compareDesc"),
    alternates: getAlternates(locale, "/compare"),
    robots: getRobotsForLocalePath(locale, "/compare"),
  };
}

export default async function CompareIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  const common = await getTranslations({ locale, namespace: "common" });
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: t("compareTitle") }]} />
      <Breadcrumbs items={[{ label: t("compareTitle") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("compareTitle")}</h1>
      <p className="text-lg text-muted-foreground mb-8">{t("compareDesc")}</p>

      <div className="grid sm:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-xl font-semibold leading-tight tracking-tight mb-2">{t("compareCitiesTitle")}</h2>
            <CardDescription className="mb-4">{t("compareCitiesDesc")}</CardDescription>
            <Button asChild>
              <Link href="/cities">{t("browseCities")}</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-xl font-semibold leading-tight tracking-tight mb-2">{t.has("compareCountriesCardTitle") ? t("compareCountriesCardTitle") : t("compareCountriesTitle", { a: "", b: "" }).replace(/\s*(vs)?\s*$/, "").trim() || "Compare Countries"}</h2>
            <CardDescription className="mb-4">{t.has("compareCountriesCardDesc") ? t("compareCountriesCardDesc") : t("compareDesc")}</CardDescription>
            <Button asChild>
              <Link href="/countries">{t("browseCountries")}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
