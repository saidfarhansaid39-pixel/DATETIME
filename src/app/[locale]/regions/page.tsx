import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { countries } from "@/lib/data";
import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "regions" });
  return {
    title: t("title"),
    description: t("description"),
    keywords: ["world regions", "regions by country", "administrative regions", "country regions", "world subdivisions"],
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
    alternates: getAlternates(locale, "/regions"),
    robots: getRobotsForLocalePath(locale, "/regions"),
  };
}

export default async function RegionsIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations("regions");
  const common = await getTranslations({ locale, namespace: "common" });

  let regions: { id: string; code: string; name: string; countryCode: string }[] = [];
  try {
    regions = await prisma.region.findMany({
      orderBy: [{ countryCode: "asc" }, { name: "asc" }],
    });
  } catch {
    regions = [];
  }

  const grouped = regions.reduce<Record<string, typeof regions>>((acc, r) => {
    if (!acc[r.countryCode]) acc[r.countryCode] = [];
    acc[r.countryCode].push(r);
    return acc;
  }, {});

  const sortedCodes = Object.keys(grouped).sort((a, b) => {
    const nameA = countries.find((c) => c.code === a)?.name || a;
    const nameB = countries.find((c) => c.code === b)?.name || b;
    return nameA.localeCompare(nameB);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: t("title") }]} />
      <Breadcrumbs items={[{ label: t("title") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("title")}</h1>
      <p className="text-lg text-muted-foreground mb-8">
        {t("description")}
      </p>

      {sortedCodes.length === 0 ? (
        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-semibold mb-4">{common("nav.countries")}</h2>
            <p className="text-sm text-muted-foreground mb-4">{t("description")}</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {countries.slice(0, 24).map((country) => {
                const countrySlug = country.name.toLowerCase().replace(/\s+/g, "-");
                return (
                  <Link key={country.code} href={`/countries/${countrySlug}`}>
                    <Card className="h-full hover:border-primary/20 hover:shadow-md transition-all group">
                      <CardContent className="p-4">
                        <CardTitle className="text-sm group-hover:text-primary transition-colors">
                          {country.flag ? `${country.flag} ${country.name}` : country.name}
                        </CardTitle>
                        <CardDescription className="text-xs">{common("nav.countries")}</CardDescription>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/countries" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent transition-colors">{common("nav.countries")}</Link>
            <Link href="/cities" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent transition-colors">{common("nav.cities")}</Link>
            <Link href="/timezones" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent transition-colors">{common("nav.timezones")}</Link>
          </div>
        </div>
      ) : sortedCodes.map((countryCode) => {
        const country = countries.find((c) => c.code === countryCode);
        const countryName = country?.name || countryCode;
        const countrySlug = countryName.toLowerCase().replace(/\s+/g, "-");
        return (
          <div key={countryCode} className="mb-10">
            <h2 className="text-xl font-semibold mb-4">
              {country?.flag && <span className="mr-2">{country.flag}</span>}
              <Link href={`/countries/${countrySlug}`} className="hover:text-primary transition-colors">
                {countryName}
              </Link>
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {grouped[countryCode].map((region) => (
                <Link key={region.id} href={`/regions/${countryCode.toLowerCase()}-${region.code}`}>
                  <Card className="h-full hover:border-primary/20 hover:shadow-md transition-all group">
                    <CardContent className="p-4">
                      <CardTitle className="text-sm group-hover:text-primary transition-colors">
                        {region.name}
                      </CardTitle>
                      <CardDescription className="text-xs">
                        {country?.flag} {countryName}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        );
      })}
      <MatrixNavigation locale={locale} tool="regions" currentPath={`/${locale}/regions`} />
    </div>
  );
}
