import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/shared/json-ld";
import { countries, getCountrySlug } from "@/lib/data";
import { getCitiesByCountryCode } from "@/lib/cities-server";

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const country = countries.find((c) => getCountrySlug(c) === slug);
  if (!country) return {};
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: te("geographyTitle", { name: country.name }),
    description: te("geographyDesc", { name: country.name }),
    alternates: getAlternates(locale, `/geography/${slug}`),
    robots: getRobotsForLocalePath(locale, `/geography/${slug}`),
  };
}

export default async function GeographyPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const country = countries.find((c) => getCountrySlug(c) === slug);
  if (!country) notFound();

  const cities = getCitiesByCountryCode(country.code);
  const capitalCity = cities.find(
    (c) => c.name.toLowerCase() === country.capital.toLowerCase()
  );

  const placeholderFields = [
    "Total Area (km\u00B2)", "Land Area", "Water Area", "Borders",
    "Highest Point", "Lowest Point", "Coastline Length",
    "Terrain Types", "Natural Resources",
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: te("browseCountries"), href: "/countries" },
          { label: country.name, href: `/countries/${slug}` },
          { label: "Geography" },
        ]}
        className="mb-6"
      />

      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{country.name} Geography</h1>
      <p className="text-muted-foreground mb-6">{te("geographicFacts", { name: country.name })}</p>

      <div className="flex flex-wrap gap-2 mb-8">
        <Button variant="outline" size="sm" asChild>
          <Link href={`/countries/${slug}`}>{te("countryOverview")}</Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/economy/${slug}`}>{te("economy")}</Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/climate/${slug}`}>{te("climate")}</Link>
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-4">{te("keyFacts")}</h2>
            <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="divide-y">
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("region")}</td>
                  <td className="py-2 font-medium">{country.region}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("subregion")}</td>
                  <td className="py-2 font-medium">{country.subregion}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("capital")}</td>
                  <td className="py-2 font-medium">{country.capital}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("languages")}</td>
                  <td className="py-2 font-medium">{country.languages.join(", ")}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("nativeName")}</td>
                  <td className="py-2 font-medium">{country.nativeName}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("countryCode")}</td>
                  <td className="py-2 font-medium">{country.code}</td>
                </tr>
              </tbody>
            </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-4">{te("capitalCoordinates")}</h2>
            {capitalCity ? (
              <div className="text-center">
                <p className="mb-1 break-words text-2xl font-bold tabular-nums sm:text-3xl">
                  {capitalCity.lat.toFixed(4)}, {capitalCity.lng.toFixed(4)}
                </p>
                <p className="text-sm text-muted-foreground mb-2">
                  {country.capital} — {country.name}
                </p>
                <Badge variant="secondary">
                  {capitalCity.lat >= 0 ? "N" : "S"} {Math.abs(capitalCity.lat).toFixed(2)} &middot; {capitalCity.lng >= 0 ? "E" : "W"} {Math.abs(capitalCity.lng).toFixed(2)}
                </Badge>
              </div>
            ) : (
              <p className="text-sm italic text-muted-foreground text-center">
                Coordinates not yet available
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <h2 className="text-2xl font-semibold mb-4">{te("geographicDetails")}</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {placeholderFields.map((field) => (
          <Card key={field} className="opacity-60">
            <CardContent className="p-4 sm:p-6 text-center">
              <p className="text-sm font-medium text-muted-foreground mb-1">{field}</p>
              <p className="text-xs italic text-muted-foreground">{te("dataNotYetAvailable")}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
