import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { countries, getHolidaysByCountry, getCountrySlug, timezones } from "@/lib/data";
import { getCityBySlug, getStaticCitySlugs } from "@/lib/cities-server";
import { LiveMinuteClock } from "@/components/shared/live-clock";
import { getAstronomyData } from "@/lib/astronomy";
import { JsonLd } from "@/components/shared/json-ld";
import { prisma } from "@/lib/prisma";

export const revalidate = 86400;

export async function generateStaticParams() {
  const allSlugs = await getStaticCitySlugs();
  const topSlugs = allSlugs.slice(0, 500);
  const params: { locale: string; slug: string }[] = [];
  for (const locale of ["en", "fr", "ar"]) {
    for (const slug of topSlugs) {
      params.push({ locale, slug });
    }
  }
  return params;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!slug) return {};
  let city = getCityBySlug(slug);
  if (!city) {
    const extracted = slug.replace(/-[a-z]{2}$/, "");
    city = getCityBySlug(extracted);
  }
  if (!city) return {};
  const country = countries.find((c) => c.code === city.countryCode);
  const countryName = country?.name || city.countryName;
  const cityTimezone = timezones.find((tz) => tz.name === city.timezone);
  const tzAbbr = cityTimezone?.abbreviation || "";
  return {
    title: `Current Time in ${city.name}, ${countryName} | Local Time Now`,
    description: `Current local time in ${city.name}, ${countryName}. Timezone: ${city.timezone} (${tzAbbr}), UTC offset: ${cityTimezone?.offset || ""}. Sunrise: ${(getAstronomyData(city.lat, city.lng)).sunrise}, Sunset: ${(getAstronomyData(city.lat, city.lng)).sunset}.`,
    keywords: [`current time in ${city.name}`, `local time ${city.name}`, `${city.name} time now`, `${city.name} clock`, `${city.name} ${countryName} time`],
    openGraph: {
      title: `Current Time in ${city.name}, ${countryName}`,
      description: `Live local time, timezone info, and astronomy for ${city.name}, ${countryName}.`,
    },
    alternates: getAlternates(locale, `/current-time-in/${slug}`, `/time/city/${slug}`),
  };
}

export default async function CurrentTimeInCityPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!slug) notFound();
  let city = getCityBySlug(slug);
  if (!city) {
    const extracted = slug.replace(/-[a-z]{2}$/, "");
    city = getCityBySlug(extracted);
  }
  if (!city) notFound();

  const country = countries.find((c) => c.code === city.countryCode);
  const countryName = country?.name || city.countryName;
  const cityTimezone = timezones.find((tz) => tz.name === city.timezone);
  const astronomy = getAstronomyData(city.lat, city.lng);
  const cityHolidays = getHolidaysByCountry(city.countryCode).slice(0, 5);

  const countryNameMap = new Map(countries.map(c => [c.code, c.name]));

  const sameTzCities = cityTimezone ? (await prisma.city.findMany({
    where: { timezone: cityTimezone.name, NOT: { id: city.slug } },
    orderBy: { population: "desc" },
    take: 5,
  })).map(c => ({ ...c, countryName: countryNameMap.get(c.countryCode) || c.countryCode })) : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: `What is the current time in ${city.name}?`,
            acceptedAnswer: { "@type": "Answer", text: `The current local time in ${city.name} is displayed live on this page. ${city.name} is in the ${city.timezone} timezone${cityTimezone ? ` (${cityTimezone.abbreviation}, UTC${cityTimezone.offset})` : ""}.` },
          },
          {
            "@type": "Question",
            name: `What is the timezone of ${city.name}?`,
            acceptedAnswer: { "@type": "Answer", text: `${city.name} uses ${city.timezone}${cityTimezone ? ` (${cityTimezone.abbreviation}) with a UTC offset of ${cityTimezone.offset}` : ""}.` },
          },
          {
            "@type": "Question",
            name: `What country is ${city.name} in?`,
            acceptedAnswer: { "@type": "Answer", text: `${city.name} is in ${countryName}.` },
          },
        ],
      },
      {
        "@type": "Place",
        name: city.name,
        address: { "@type": "PostalAddress", addressLocality: city.name, addressCountry: countryName },
        geo: { "@type": "GeoCoordinates", latitude: city.lat, longitude: city.lng },
        containedInPlace: { "@type": "Country", name: countryName },
      },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={jsonLd as Record<string, unknown>} />
      <Breadcrumbs
        items={[
          { label: "Time", href: "/time" },
          { label: "World Clock", href: "/time/world-clock" },
          { label: `${city.name} Time` },
        ]}
        className="mb-6"
      />

      <div className="grid lg:grid-cols-[1fr,300px] gap-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl sm:text-4xl font-bold">Current Time in {city.name}</h1>
            <Badge>{countryName}</Badge>
          </div>
          <p className="text-muted-foreground mb-6">
            Current local time in {city.name}, {countryName}{cityTimezone ? ` — ${cityTimezone.abbreviation} (UTC${cityTimezone.offset})` : ""}.
          </p>

          <Card className="mb-6">
            <CardContent className="p-4 sm:p-8 text-center bg-gradient-to-br from-primary/5 to-transparent">
              <p className="text-sm text-muted-foreground mb-1">Current Local Time in {city.name}</p>
              <LiveMinuteClock timezone={city.timezone} />
            </CardContent>
          </Card>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Country</p><Link href={`/countries/${country ? getCountrySlug(country) : city.countryName.toLowerCase().replace(/\s+/g, "-")}`} className="font-semibold hover:text-primary">{countryName}</Link></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Timezone</p><p className="font-semibold">{city.timezone.split("/").pop()?.replace(/_/g, " ")}</p><p className="text-xs text-muted-foreground mt-1">{cityTimezone?.abbreviation || ""} (UTC{cityTimezone?.offset || ""})</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">UTC Offset</p><p className="font-semibold">{cityTimezone?.offset || "—"}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Population</p><p className="font-semibold">{city.population.toLocaleString()}</p></CardContent></Card>
          </div>

          <Card className="mb-6">
            <CardContent className="p-4">
              <h2 className="text-sm font-semibold mb-3">Today in {city.name}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div><span className="text-muted-foreground">Sunrise:</span> <span className="font-medium">{astronomy.sunrise}</span></div>
                <div><span className="text-muted-foreground">Sunset:</span> <span className="font-medium">{astronomy.sunset}</span></div>
                <div><span className="text-muted-foreground">Day Length:</span> <span className="font-medium">{astronomy.dayLength}</span></div>
                <div><span className="text-muted-foreground">Moon:</span> <span className="font-medium">{astronomy.moonPhase} ({astronomy.moonIllumination}%)</span></div>
              </div>
            </CardContent>
          </Card>

          {cityHolidays.length > 0 && (
            <Card className="mb-6">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Upcoming Holidays in {countryName}</h2>
                  <Button variant="link" size="sm" asChild><Link href={`/holidays/${country?.code?.toLowerCase() || "us"}`}>All holidays →</Link></Button>
                </div>
                <div className="space-y-2">
                  {cityHolidays.map((h) => (
                    <div key={`${h.date}-${h.name}`} className="flex items-center justify-between text-sm">
                      <span>{h.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{h.date}</span>
                        <Badge variant="secondary" className="text-xs">{h.type}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="p-4 sm:p-6">
              <h2 className="text-lg font-semibold mb-2">Timezone Details</h2>
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Full Name:</span> <span className="font-medium">{city.timezone}</span></div>
                <div><span className="text-muted-foreground">Abbreviation:</span> <span className="font-medium">{cityTimezone?.abbreviation || "—"}</span></div>
                <div><span className="text-muted-foreground">UTC Offset:</span> <span className="font-medium">{cityTimezone?.offset || "—"}</span></div>
                <div><span className="text-muted-foreground">DST:</span> <span className="font-medium">{cityTimezone?.hasDST ? "Observed" : "Not observed"}</span></div>
                <div><span className="text-muted-foreground">Coordinates:</span> <span className="font-medium">{city.lat >= 0 ? `${city.lat.toFixed(2)}°N` : `${Math.abs(city.lat).toFixed(2)}°S`}, {Math.abs(city.lng).toFixed(2)}°{city.lng >= 0 ? "E" : "W"}</span></div>
                {city.elevation != null && <div><span className="text-muted-foreground">Elevation:</span> <span className="font-medium">{city.elevation}m</span></div>}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardContent className="p-5">
              <h3 className="font-semibold mb-3">Explore</h3>
              <div className="space-y-2">
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href={`/what-time-is-it-in/${city.slug}`}>What Time in {city.name}?</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href={`/time/city/${city.slug}`}>🕐 Full Time Page</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href={`/weather/${city.slug}`}>🌤️ Weather</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href={`/cities/${city.slug}`}>🏙️ City Details</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href="/time/timezone-converter">🔄 Timezone Converter</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {sameTzCities.length > 0 && (
            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold mb-3">Same Timezone</h3>
                <div className="space-y-2">
                  {sameTzCities.map((c) => (
                    <Link key={c.id} href={`/current-time-in/${c.id}`} className="block text-sm hover:text-primary transition-colors">
                      {c.name}, {c.countryName}
                      <span className="text-xs text-muted-foreground ml-1">({c.population.toLocaleString()})</span>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
