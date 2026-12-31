import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getCityBySlug } from "@/lib/cities-server";
import { JsonLd } from "@/components/shared/json-ld";

export const revalidate = 86400;

function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDuration(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  const parts: string[] = [];
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  return parts.join(" ") || "<1m";
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; cityA: string; cityB: string }> }): Promise<Metadata> {
  const { locale, cityA: cityASlug, cityB: cityBSlug } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const cityA = getCityBySlug(cityASlug);
  const cityB = getCityBySlug(cityBSlug);
  if (!cityA || !cityB) return {};
  const title = te("distanceBetween", { nameA: cityA.name, nameB: cityB.name });
  const description = te("distanceMetaDesc", { a: cityA.name, aCountry: cityA.countryName, b: cityB.name, bCountry: cityB.countryName });
  return {
    title,
    description,
    openGraph: { title, description },
    alternates: getAlternates(locale, `/distance/${cityASlug}/${cityBSlug}`),
    robots: getRobotsForLocalePath(locale, `/distance/${cityASlug}/${cityBSlug}`),
  };
}

export default async function DistancePage({ params }: { params: Promise<{ locale: string; cityA: string; cityB: string }> }) {
  const { locale, cityA: cityASlug, cityB: cityBSlug } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const commonT = await getTranslations({ locale, namespace: "common" });

  const cityA = getCityBySlug(cityASlug);
  const cityB = getCityBySlug(cityBSlug);
  if (!cityA || !cityB) notFound();

  const distKm = Math.round(haversine(cityA.lat, cityA.lng, cityB.lat, cityB.lng));
  const distMi = Math.round(distKm * 0.621371);
  const flightHours = distKm / 900;
  const driveHours = distKm / 80;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: `How far is ${cityA.name} from ${cityB.name}?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `The distance between ${cityA.name} (${cityA.lat.toFixed(2)}, ${cityA.lng.toFixed(2)}) and ${cityB.name} (${cityB.lat.toFixed(2)}, ${cityB.lng.toFixed(2)}) is approximately ${distKm.toLocaleString()} km (${distMi.toLocaleString()} miles).`,
            },
          },
          {
            "@type": "Question",
            name: `How long does it take to fly from ${cityA.name} to ${cityB.name}?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `The estimated flight time between ${cityA.name} and ${cityB.name} is approximately ${formatDuration(flightHours)} at typical cruising speed.`,
            },
          },
        ],
      },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={jsonLd as Record<string, unknown>} />
      <Breadcrumbs items={[{ label: commonT("nav.cities"), href: "/cities" }, { label: te("distance") }, { label: `${cityA.name} to ${cityB.name}` }]} className="mb-6" />

      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{te("distanceBetween", { nameA: cityA.name, nameB: cityB.name })}</h1>
      <p className="text-muted-foreground mb-6">
        Calculate the straight line distance between {cityA.name}, {cityA.countryName} and {cityB.name}, {cityB.countryName}.
      </p>

      <Card className="mb-6">
        <CardContent className="p-4 sm:p-6 text-center">
          <p className="text-sm text-muted-foreground mb-1">{te("straightLineDistance")}</p>
          <p className="text-4xl sm:text-5xl font-bold text-primary mb-2">{distKm.toLocaleString()} km</p>
          <p className="text-lg text-muted-foreground mb-4">{distMi.toLocaleString()} miles</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Badge variant="secondary" className="text-sm">
              Flight ~{formatDuration(flightHours)}
            </Badge>
            <Badge variant="secondary" className="text-sm">
              Drive ~{formatDuration(driveHours)}
            </Badge>
          </div>
          {driveHours > 8 && (
            <p className="text-xs text-muted-foreground mt-3">
              Driving estimate assumes ~80 km/h average speed. At 8 hours of driving per day, this trip would take about {(driveHours / 8).toFixed(1)} days.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardContent className="p-4 sm:p-6 text-center bg-gradient-to-br from-primary/5 to-transparent">
            <p className="text-xs text-muted-foreground mb-1">{te("from")}</p>
            <h2 className="text-xl font-bold mb-1">
              <Link href={`/time/city/${cityA.slug}`} className="hover:underline">{cityA.name}</Link>
            </h2>
            <p className="text-sm text-muted-foreground mb-3">{cityA.countryName}</p>
            <p className="text-xs text-muted-foreground">Coordinates: {cityA.lat.toFixed(2)}, {cityA.lng.toFixed(2)}</p>
            <Link href={`/time/city/${cityA.slug}`} className="text-xs text-primary hover:underline mt-2 inline-block">{te("timeInCity", { name: cityA.name })}</Link>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:p-6 text-center bg-gradient-to-br from-primary/5 to-transparent">
            <p className="text-xs text-muted-foreground mb-1">{te("to")}</p>
            <h2 className="text-xl font-bold mb-1">
              <Link href={`/time/city/${cityB.slug}`} className="hover:underline">{cityB.name}</Link>
            </h2>
            <p className="text-sm text-muted-foreground mb-3">{cityB.countryName}</p>
            <p className="text-xs text-muted-foreground">Coordinates: {cityB.lat.toFixed(2)}, {cityB.lng.toFixed(2)}</p>
            <Link href={`/time/city/${cityB.slug}`} className="text-xs text-primary hover:underline mt-2 inline-block">{te("timeInCity", { name: cityB.name })}</Link>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold mb-4">{te("distanceDetails")}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 pr-4 font-medium">{te("category")}</th>
                  <th className="text-left py-2 font-medium">{te("value")}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("kilometers")}</td>
                  <td className="py-2 font-semibold">{distKm.toLocaleString()} km</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("milesLabel")}</td>
                  <td className="py-2 font-semibold">{distMi.toLocaleString()} mi</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("estimatedFlightTime")}</td>
                  <td className="py-2">{formatDuration(flightHours)} at ~900 km/h</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("estimatedDrivingTime")}</td>
                  <td className="py-2">{formatDuration(driveHours)} at ~80 km/h average</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{cityA.name} Coordinates</td>
                  <td className="py-2 font-mono">{cityA.lat.toFixed(4)}, {cityA.lng.toFixed(4)}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{cityB.name} Coordinates</td>
                  <td className="py-2 font-mono">{cityB.lat.toFixed(4)}, {cityB.lng.toFixed(4)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
