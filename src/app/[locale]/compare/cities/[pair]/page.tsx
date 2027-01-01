import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { countries, getCountrySlug, timezones } from "@/lib/data";
import { getCityBySlug } from "@/lib/cities-server";
import { LiveMinuteClock } from "@/components/shared/live-clock";
import { getAstronomyData } from "@/lib/astronomy";
import { JsonLd } from "@/components/shared/json-ld";

export const revalidate = 86400;

function parsePair(pair: string): { cityA: string; cityB: string } | null {
  const sep = "-vs-";
  const idx = pair.indexOf(sep);
  if (idx === -1) return null;
  return { cityA: pair.slice(0, idx), cityB: pair.slice(idx + sep.length) };
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; pair: string }> }): Promise<Metadata> {
  const { locale, pair } = await params;
  const parsed = parsePair(pair);
  if (!parsed) return {};
  const cityA = getCityBySlug(parsed.cityA);
  const cityB = getCityBySlug(parsed.cityB);
  if (!cityA || !cityB) return {};
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: `${te("timeDifference")}: ${cityA.name} vs ${cityB.name}`,
    description: `${te("compareCitiesDesc")}`,
    alternates: getAlternates(locale, `/compare/cities/${pair}`),
    robots: getRobotsForLocalePath(locale, `/compare/cities/${pair}`),
  };
}

export default async function CityComparisonPage({ params }: { params: Promise<{ locale: string; pair: string }> }) {
  const { locale, pair } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const commonT = await getTranslations({ locale, namespace: "common" });
  const parsed = parsePair(pair);
  if (!parsed) notFound();

  const cityA = getCityBySlug(parsed.cityA);
  const cityB = getCityBySlug(parsed.cityB);
  if (!cityA || !cityB) notFound();

  const countryA = countries.find((c) => c.code === cityA.countryCode);
  const countryB = countries.find((c) => c.code === cityB.countryCode);
  const tzA = timezones.find((tz) => tz.name === cityA.timezone);
  const tzB = timezones.find((tz) => tz.name === cityB.timezone);
  const astroA = getAstronomyData(cityA.lat, cityA.lng);
  const astroB = getAstronomyData(cityB.lat, cityB.lng);

  const timeDiff = (tzA?.offsetMinutes ?? 0) - (tzB?.offsetMinutes ?? 0);
  const timeDiffStr = timeDiff === 0
    ? te("sameTime")
    : `${Math.abs(timeDiff) >= 60 ? `${Math.floor(Math.abs(timeDiff) / 60)}h ` : ""}${Math.abs(timeDiff) % 60 ? `${Math.abs(timeDiff) % 60}m ` : ""}${timeDiff > 0 ? te("ahead") : te("behind")}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: te("faqCityTimeDiffQ", { a: cityA.name, b: cityB.name }),
            acceptedAnswer: { "@type": "Answer", text: te("faqCityTimeDiffA", {
              diff: timeDiffStr,
              a: cityA.name, tzA: cityA.timezone, offsetA: tzA?.offset || "",
              b: cityB.name, tzB: cityB.timezone, offsetB: tzB?.offset || "",
            }) },
          },
          {
            "@type": "Question",
            name: te("faqCityLargerQ", { a: cityA.name, b: cityB.name }),
            acceptedAnswer: { "@type": "Answer", text: cityA.population > cityB.population
              ? te("faqCityLargerA", { larger: cityA.name, population: cityA.population.toLocaleString(locale), smaller: cityB.name, otherPopulation: cityB.population.toLocaleString(locale) })
              : te("faqCityLargerA", { larger: cityB.name, population: cityB.population.toLocaleString(locale), smaller: cityA.name, otherPopulation: cityA.population.toLocaleString(locale) }) },
          },
        ],
      },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={jsonLd as Record<string, unknown>} />
      <Breadcrumbs items={[{ label: commonT("nav.compare"), href: "/compare" }, { label: `${cityA.name} vs ${cityB.name}` }]} className="mb-6" />

      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{te("timeDifference")}: {cityA.name} vs {cityB.name}</h1>
      <p className="text-muted-foreground mb-6">{te("compareCitiesDesc")}</p>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardContent className="p-4 sm:p-6 text-center bg-gradient-to-br from-primary/5 to-transparent">
            <p className="text-xs text-muted-foreground mb-1">{te("currentTimeIn")}</p>
            <h2 className="text-xl font-bold mb-3">{cityA.name}, {cityA.countryName}</h2>
            <LiveMinuteClock timezone={cityA.timezone} />
            <Link href={`/time/city/${cityA.slug}`} className="text-xs text-primary hover:underline mt-2 inline-block">{te("fullDetails")}</Link>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:p-6 text-center bg-gradient-to-br from-primary/5 to-transparent">
            <p className="text-xs text-muted-foreground mb-1">{te("currentTimeIn")}</p>
            <h2 className="text-xl font-bold mb-3">{cityB.name}, {cityB.countryName}</h2>
            <LiveMinuteClock timezone={cityB.timezone} />
            <Link href={`/time/city/${cityB.slug}`} className="text-xs text-primary hover:underline mt-2 inline-block">{te("fullDetails")}</Link>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold mb-4">{te("timeDifference")}</h2>
          <p className="text-center text-2xl font-bold text-primary mb-2">
            {timeDiff === 0 ? "Same Time" : `${timeDiffStr}`}
          </p>
          <p className="text-center text-sm text-muted-foreground">
            {cityA.name} is {timeDiffStr} {cityB.name}
          </p>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold mb-4">{te("sideBySideComparison")}</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 pr-4 font-medium">{te("category")}</th>
                  <th className="text-left py-2 pr-4 font-medium">{cityA.name}</th>
                  <th className="text-left py-2 font-medium">{cityB.name}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("country")}</td>
                  <td className="py-2 pr-4">{countryA?.flag} {cityA.countryName}</td>
                  <td className="py-2">{countryB?.flag} {cityB.countryName}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("timezone")}</td>
                  <td className="py-2 pr-4">{cityA.timezone} ({tzA?.abbreviation})</td>
                  <td className="py-2">{cityB.timezone} ({tzB?.abbreviation})</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("utcOffset")}</td>
                  <td className="py-2 pr-4 font-mono">{tzA?.offset || "—"}</td>
                  <td className="py-2 font-mono">{tzB?.offset || "—"}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("dstObserved")}</td>
                  <td className="py-2 pr-4">{tzA?.hasDST ? "Yes" : "No"}</td>
                  <td className="py-2">{tzB?.hasDST ? "Yes" : "No"}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("population")}</td>
                  <td className="py-2 pr-4">{cityA.population.toLocaleString()}</td>
                  <td className="py-2">{cityB.population.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("elevation")}</td>
                  <td className="py-2 pr-4">{cityA.elevation != null ? `${cityA.elevation}m` : "—"}</td>
                  <td className="py-2">{cityB.elevation != null ? `${cityB.elevation}m` : "—"}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("coordinates")}</td>
                  <td className="py-2 pr-4">{cityA.lat.toFixed(2)}, {cityA.lng.toFixed(2)}</td>
                  <td className="py-2">{cityB.lat.toFixed(2)}, {cityB.lng.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("sunrise")}</td>
                  <td className="py-2 pr-4">{astroA.sunrise}</td>
                  <td className="py-2">{astroB.sunrise}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("sunset")}</td>
                  <td className="py-2 pr-4">{astroA.sunset}</td>
                  <td className="py-2">{astroB.sunset}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("dayLength")}</td>
                  <td className="py-2 pr-4">{astroA.dayLength}</td>
                  <td className="py-2">{astroB.dayLength}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <Button variant="outline" asChild>
          <Link href={`/time/city/${cityA.slug}`}>{te("viewTimePage", { name: cityA.name })}</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href={`/time/city/${cityB.slug}`}>{te("viewTimePage", { name: cityB.name })}</Link>
        </Button>
      </div>
    </div>
  );
}
