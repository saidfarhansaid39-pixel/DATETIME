import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { cities } from "@/lib/data";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import WeatherHubClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "weather" });
  return {
    title: `${t("title")}`,
    description: t("description"),
    keywords: ["weather", "city weather", "weather forecast", "climate data", "world weather"],
    openGraph: {
      title: `${t("title")}`,
      description: t("description"),
      type: "website",
    },
    alternates: getAlternates(locale, "/weather"),
    robots: getRobotsForLocalePath(locale, "/weather"),
  };
}

export default async function WeatherPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "weather" });
  const common = await getTranslations({ locale, namespace: "common" });

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: t("title") }]} />
      <WeatherHubClient />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <Link href="/weather/forecast" className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg border border-border hover:bg-accent transition-colors">
          📖 Weather forecast guide — 2-week, hourly, historical and climate data →
        </Link>
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="weather"
          currentPath={`/${locale}/weather`}
        />
      </div>
    </>
  );
}
