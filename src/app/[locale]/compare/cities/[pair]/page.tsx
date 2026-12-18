import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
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
  return {
    title: `Time Difference Between ${cityA.name} and ${cityB.name}`,
    description: `Compare current local time, timezone, UTC offset, and population between ${cityA.name} and ${cityB.name}.`,
    alternates: getAlternates(locale, `/compare/cities/${pair}`),
  };
}

export default async function CityComparisonPage({ params }: { params: Promise<{ locale: string; pair: string }> }) {
  const { locale, pair } = await params;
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
    ? "Same time"
    : `${Math.abs(timeDiff) >= 60 ? `${Math.floor(Math.abs(timeDiff) / 60)}h ` : ""}${Math.abs(timeDiff) % 60 ? `${Math.abs(timeDiff) % 60}m ` : ""}${timeDiff > 0 ? "ahead" : "behind"}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: `What is the time difference between ${cityA.name} and ${cityB.name}?`,
            acceptedAnswer: { "@type": "Answer", text: `The time difference is ${timeDiffStr}. ${cityA.name} is in ${cityA.timezone} (${tzA?.abbreviation || ""}, UTC${tzA?.offset || ""}) and ${cityB.name} is in ${cityB.timezone} (${tzB?.abbreviation || ""}, UTC${tzB?.offset || ""}).` },
          },
          {
            "@type": "Question",
            name: `Which city is larger, ${cityA.name} or ${cityB.name}?`,
            acceptedAnswer: { "@type": "Answer", text: cityA.population > cityB.population ? `${cityA.name} has a larger population with ${cityA.population.toLocaleString()} people, compared to ${cityB.name}'s ${cityB.population.toLocaleString()}.` : `${cityB.name} has a larger population with ${cityB.population.toLocaleString()} people, compared to ${cityA.name}'s ${cityA.population.toLocaleString()}.` },
          },
        ],
      },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={jsonLd as Record<string, unknown>} />
      <Breadcrumbs items={[{ label: "Compare", href: "/compare" }, { label: `${cityA.name} vs ${cityB.name}` }]} className="mb-6" />

      <h1 className="text-3xl sm:text-4xl font-bold mb-2">Time Difference: {cityA.name} vs {cityB.name}</h1>
      <p className="text-muted-foreground mb-6">
        Compare current local time, timezones, and key facts between {cityA.name} and {cityB.name}.
      </p>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardContent className="p-4 sm:p-6 text-center bg-gradient-to-br from-primary/5 to-transparent">
            <p className="text-xs text-muted-foreground mb-1">Current Time in</p>
            <h2 className="text-xl font-bold mb-3">{cityA.name}, {cityA.countryName}</h2>
            <LiveMinuteClock timezone={cityA.timezone} />
            <Link href={`/time/city/${cityA.slug}`} className="text-xs text-primary hover:underline mt-2 inline-block">Full details →</Link>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:p-6 text-center bg-gradient-to-br from-primary/5 to-transparent">
            <p className="text-xs text-muted-foreground mb-1">Current Time in</p>
            <h2 className="text-xl font-bold mb-3">{cityB.name}, {cityB.countryName}</h2>
            <LiveMinuteClock timezone={cityB.timezone} />
            <Link href={`/time/city/${cityB.slug}`} className="text-xs text-primary hover:underline mt-2 inline-block">Full details →</Link>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold mb-4">Time Difference</h2>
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
          <h2 className="text-lg font-semibold mb-4">Side by Side Comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 pr-4 font-medium">Category</th>
                  <th className="text-left py-2 pr-4 font-medium">{cityA.name}</th>
                  <th className="text-left py-2 font-medium">{cityB.name}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">Country</td>
                  <td className="py-2 pr-4">{countryA?.flag} {cityA.countryName}</td>
                  <td className="py-2">{countryB?.flag} {cityB.countryName}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">Timezone</td>
                  <td className="py-2 pr-4">{cityA.timezone} ({tzA?.abbreviation})</td>
                  <td className="py-2">{cityB.timezone} ({tzB?.abbreviation})</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">UTC Offset</td>
                  <td className="py-2 pr-4 font-mono">{tzA?.offset || "—"}</td>
                  <td className="py-2 font-mono">{tzB?.offset || "—"}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">DST Observed</td>
                  <td className="py-2 pr-4">{tzA?.hasDST ? "Yes" : "No"}</td>
                  <td className="py-2">{tzB?.hasDST ? "Yes" : "No"}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">Population</td>
                  <td className="py-2 pr-4">{cityA.population.toLocaleString()}</td>
                  <td className="py-2">{cityB.population.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">Elevation</td>
                  <td className="py-2 pr-4">{cityA.elevation != null ? `${cityA.elevation}m` : "—"}</td>
                  <td className="py-2">{cityB.elevation != null ? `${cityB.elevation}m` : "—"}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">Coordinates</td>
                  <td className="py-2 pr-4">{cityA.lat.toFixed(2)}, {cityA.lng.toFixed(2)}</td>
                  <td className="py-2">{cityB.lat.toFixed(2)}, {cityB.lng.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">Sunrise Today</td>
                  <td className="py-2 pr-4">{astroA.sunrise}</td>
                  <td className="py-2">{astroB.sunrise}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">Sunset Today</td>
                  <td className="py-2 pr-4">{astroA.sunset}</td>
                  <td className="py-2">{astroB.sunset}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">Day Length</td>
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
          <Link href={`/time/city/${cityA.slug}`}>View {cityA.name} Time Page</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href={`/time/city/${cityB.slug}`}>View {cityB.name} Time Page</Link>
        </Button>
      </div>
    </div>
  );
}
