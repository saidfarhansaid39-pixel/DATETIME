import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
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
    title: te("climateTitle", { name: country.name }),
    description: te("climateDesc", { name: country.name }),
    alternates: getAlternates(locale, `/climate/${slug}`),
    robots: getRobotsForLocalePath(locale, `/climate/${slug}`),
  };
}

export default async function ClimatePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const country = countries.find((c) => getCountrySlug(c) === slug);
  if (!country) notFound();

  const countryT = await getTranslations("countries");
  const commonT = await getTranslations("common");

  const cities = getCitiesByCountryCode(country.code);
  const capitalCity = cities.find(
    (c) => c.name.toLowerCase() === country.capital.toLowerCase()
  );

  const lats = cities.filter((c) => c.lat).map((c) => c.lat);
  const lngs = cities.filter((c) => c.lng).map((c) => c.lng);
  const minLat = lats.length ? Math.min(...lats) : null;
  const maxLat = lats.length ? Math.max(...lats) : null;
  const minLng = lngs.length ? Math.min(...lngs) : null;
  const maxLng = lngs.length ? Math.max(...lngs) : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: `What time zones does ${country.name} use?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `${country.name} uses the following time zone${country.timezones.length > 1 ? "s" : ""}: ${country.timezones.join(", ")}.`,
            },
          },
        ],
      },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={jsonLd as Record<string, unknown>} />
      <Breadcrumbs
        items={[
          { label: countryT("title"), href: "/countries" },
          { label: country.name, href: `/countries/${slug}` },
          { label: te("climate") },
        ]}
        className="mb-6"
      />

      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{te("climateTitle", { name: country.name })}</h1>
      <p className="text-muted-foreground mb-6">{te("climateDataInfo", { name: country.name })}</p>

      <div className="flex flex-wrap gap-2 mb-8">
        <Button variant="outline" size="sm" asChild>
          <Link href={`/countries/${slug}`}>{te("countryOverview")}</Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/economy/${slug}`}>{te("economy")}</Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/geography/${slug}`}>{te("geography")}</Link>
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-4">{countryT("timezones")}</h2>
            {country.timezones.length > 0 ? (
              <ul className="space-y-2">
                {country.timezones.map((tz) => (
                  <li key={tz}>
                    <Badge variant="secondary">{tz}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm italic text-muted-foreground">{te("noTimezoneDataAvailable")}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-4">{te("geographicRange")}</h2>
            {capitalCity ? (
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{te("capitalCoordinates")}</p>
                  <p className="text-xl font-bold">
                    {capitalCity.lat.toFixed(4)}, {capitalCity.lng.toFixed(4)}
                  </p>
                </div>
                {minLat !== null && maxLat !== null && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{te("latitudeRange")}</p>
                    <p className="font-medium">
                      {minLat.toFixed(2)} to {maxLat.toFixed(2)}
                    </p>
                  </div>
                )}
                {minLng !== null && maxLng !== null && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{te("longitudeRange")}</p>
                    <p className="font-medium">
                      {minLng.toFixed(2)} to {maxLng.toFixed(2)}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm italic text-muted-foreground">{te("coordinateDataNotYetAvailable")}</p>
            )}
          </CardContent>
        </Card>
      </div>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-3">{commonT("toolContent.headingAbout")} {country.name} Climate</h2>
        <p className="text-muted-foreground leading-relaxed mb-4">
          {country.name} spans a latitude range of {minLat !== null ? `${minLat.toFixed(2)}° to ${maxLat?.toFixed(2)}°` : "various latitudes"} and includes {country.timezones.length > 1 ? `${country.timezones.length} time zones` : "one time zone"}. Climate data such as temperature averages, precipitation levels, and sunshine hours help travelers and businesses plan activities and understand seasonal patterns.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          Detailed climate information for {country.name} including monthly temperatures, rainfall, humidity, and the best times to visit is being compiled. Check the country overview and city pages for more information about specific locations within {country.name}.
        </p>
      </section>
    </div>
  );
}
