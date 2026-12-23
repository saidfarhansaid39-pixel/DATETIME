import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { countries } from "@/lib/data";
import { JsonLd } from "@/components/shared/json-ld";
import type { Metadata } from "next";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "countries" });
  return {
    title: t("title"),
    description: t("description"),
    keywords: ["world countries", "countries by region", "country information", "countries timezone", "world nations"],
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
    alternates: getAlternates(locale, "/countries"),
    robots: getRobotsForLocalePath(locale, "/countries"),
  };
}

export default async function CountriesIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "countries" });
  const common = await getTranslations({ locale, namespace: "common" });
  const regions = [...new Set(countries.map((c) => c.region))].sort();

  const sortedCountries = [...countries].sort((a, b) => b.name.localeCompare(a.name));
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: t("title"),
    description: t("description"),
    numberOfItems: countries.length,
    itemListElement: sortedCountries.slice(0, 50).map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      url: `https://datetimefrom.com/countries/${c.name.toLowerCase().replace(/\s+/g, "-")}`,
    })),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={itemListSchema as Record<string, unknown>} />
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: t("title") }]} />
      <Breadcrumbs items={[{ label: t("title") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("title")}</h1>
      <p className="text-lg text-muted-foreground mb-8">
        {t("description")}
      </p>

      {regions.map((region) => (
        <div key={region} className="mb-10">
          <h2 className="text-xl font-semibold mb-4">{region}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {countries
              .filter((c) => c.region === region)
              .map((country) => (
                <Link key={country.code} href={`/countries/${country.name.toLowerCase().replace(/\s+/g, "-")}`}>
                  <Card className="h-full hover:border-primary/20 hover:shadow-md transition-all group">
                    <CardContent className="p-4 flex items-center gap-3">
                      <span className="text-2xl">{country.flag}</span>
                      <div className="min-w-0">
                        <CardTitle className="text-sm group-hover:text-primary transition-colors truncate">
                          {country.name}
                        </CardTitle>
                        <CardDescription className="text-xs">{country.capital}</CardDescription>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
          </div>
        </div>
      ))}
      <MatrixNavigation locale={locale} tool="countries" currentPath={`/${locale}/countries`} />
    </div>
  );
}
