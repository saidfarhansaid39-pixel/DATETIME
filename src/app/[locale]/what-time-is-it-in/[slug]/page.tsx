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
import { getNearbyCities } from "@/lib/nearby-cities";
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
    title: `What Time Is It in ${city.name}, ${countryName}? | Current Local Time`,
    description: `Find out the current local time in ${city.name}, ${countryName}. Timezone: ${city.timezone} (${tzAbbr}), population: ${city.population.toLocaleString()}. Sunrise today at ${(getAstronomyData(city.lat, city.lng)).sunrise}.`,
    keywords: [`what time is it in ${city.name}`, `current time ${city.name}`, `${city.name} time now`, `${city.name} ${countryName} local time`, `time in ${city.name}`],
    openGraph: {
      title: `What Time Is It in ${city.name}, ${countryName}?`,
      description: `Current local time, timezone, sunrise/sunset, and weather for ${city.name}, ${countryName}.`,
    },
    alternates: getAlternates(locale, `/what-time-is-it-in/${slug}`, `/time/city/${slug}`),
  };
}

export default async function WhatTimeIsItInCityPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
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
  const nearby = getNearbyCities(city.slug, 6);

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
            name: `What time is it in ${city.name} right now?`,
            acceptedAnswer: { "@type": "Answer", text: `The current local time in ${city.name} is displayed on this page. ${city.name} is in the ${city.timezone} timezone${cityTimezone ? ` (${cityTimezone.abbreviation}, UTC${cityTimezone.offset})` : ""}.` },
          },
          {
            "@type": "Question",
            name: `What timezone does ${city.name} use?`,
            acceptedAnswer: { "@type": "Answer", text: `${city.name} uses the ${city.timezone} timezone${cityTimezone ? ` (${cityTimezone.abbreviation}, UTC${cityTimezone.offset})` : ""}.` },
          },
          {
            "@type": "Question",
            name: `What country is ${city.name} in?`,
            acceptedAnswer: { "@type": "Answer", text: `${city.name} is located in ${countryName}, a country in ${country?.region || "the world"}.` },
          },
          {
            "@type": "Question",
            name: `What is the population of ${city.name}?`,
            acceptedAnswer: { "@type": "Answer", text: `${city.name} has a population of approximately ${city.population.toLocaleString()} people.` },
          },
          {
            "@type": "Question",
            name: `When does the sun rise and set in ${city.name} today?`,
            acceptedAnswer: { "@type": "Answer", text: `Today, sunrise in ${city.name} is at ${astronomy.sunrise} and sunset is at ${astronomy.sunset}, providing approximately ${astronomy.dayLength} of daylight.` },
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
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://datetimefrom.com" },
          { "@type": "ListItem", position: 2, name: "Time", item: "https://datetimefrom.com/time" },
          { "@type": "ListItem", position: 3, name: city.name, item: `https://datetimefrom.com/what-time-is-it-in/${city.slug}` },
        ],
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
            <h1 className="text-3xl sm:text-4xl font-bold">What Time Is It in {city.name}?</h1>
            <Badge>{countryName}</Badge>
          </div>
          <p className="text-muted-foreground mb-6">
            Current local time in {city.name}, {countryName}{country?.region ? ` (${country.region})` : ""}.
          </p>

          <Card className="mb-6">
            <CardContent className="p-4 sm:p-8 text-center bg-gradient-to-br from-primary/5 to-transparent">
              <p className="text-sm text-muted-foreground mb-1">Current Local Time in {city.name}</p>
              <LiveMinuteClock timezone={city.timezone} />
            </CardContent>
          </Card>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Country</p><Link href={`/countries/${country ? getCountrySlug(country) : city.countryName.toLowerCase().replace(/\s+/g, "-")}`} className="font-semibold hover:text-primary">{countryName}</Link></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Timezone</p><p className="font-semibold">{city.timezone.split("/").pop()?.replace(/_/g, " ")}</p>{cityTimezone && <p className="text-xs text-muted-foreground mt-1">{cityTimezone.abbreviation} (UTC{cityTimezone.offset}){cityTimezone.hasDST ? " — DST observed" : ""}</p>}</CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">UTC Offset</p><p className="font-semibold">{cityTimezone?.offset || "—"}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Population</p><p className="font-semibold">{city.population.toLocaleString()}</p></CardContent></Card>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <h2 className="text-sm font-semibold mb-3">Astronomy Today in {city.name}</h2>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div><span className="text-muted-foreground">Sunrise:</span> <span className="font-medium">{astronomy.sunrise}</span></div>
                  <div><span className="text-muted-foreground">Sunset:</span> <span className="font-medium">{astronomy.sunset}</span></div>
                  <div><span className="text-muted-foreground">Day Length:</span> <span className="font-medium">{astronomy.dayLength}</span></div>
                  <div><span className="text-muted-foreground">Moon:</span> <span className="font-medium">{astronomy.moonPhase} ({astronomy.moonIllumination}%)</span></div>
                </div>
                <Button variant="link" size="sm" className="px-0 mt-2" asChild>
                  <Link href={`/time/city/${city.slug}`}>Full city details →</Link>
                </Button>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <h2 className="text-sm font-semibold mb-2">Quick Actions</h2>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                    <Link href={`/time/city/${city.slug}`}>Detailed Time Page</Link>
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                    <Link href={`/weather/${city.slug}`}>Weather in {city.name}</Link>
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                    <Link href={`/cities/${city.slug}`}>City Information</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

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

          <Card className="mb-6">
            <CardContent className="p-4 sm:p-6">
              <h2 className="text-lg font-semibold mb-3">About {city.name}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {city.name} is located in {countryName}, with a population of approximately {city.population.toLocaleString()} people.
                The city follows the {city.timezone} timezone{cityTimezone ? ` (${cityTimezone.abbreviation}, UTC${cityTimezone.offset})` : ""}.
                Geographically, it is situated at {city.lat >= 0 ? `${city.lat.toFixed(2)}°N` : `${Math.abs(city.lat).toFixed(2)}°S`}, {Math.abs(city.lng).toFixed(2)}°{city.lng >= 0 ? "E" : "W"}
                {city.elevation != null ? `, at an elevation of ${city.elevation}m` : ""}.
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed mt-2">
                Today, the sun rises at {astronomy.sunrise} and sets at {astronomy.sunset}, giving approximately {astronomy.dayLength} of daylight.
                The moon is currently in the {astronomy.moonPhase} phase with {astronomy.moonIllumination}% illumination.
              </p>
              <div className="flex gap-3 mt-4">
                <Button size="sm" asChild>
                  <Link href={`/time/city/${city.slug}`}>View Full City Details →</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {nearby.length > 0 && (
            <Card className="mb-6">
              <CardContent className="p-4 sm:p-6">
                <h2 className="text-lg font-semibold mb-3">Nearby Cities</h2>
                <div className="grid sm:grid-cols-2 gap-2">
                  {nearby.map((n) => (
                    <Link key={n.slug} href={`/what-time-is-it-in/${n.slug}`} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted transition-colors text-sm">
                      <span className="font-medium">{n.name}</span>
                      <span className="text-xs text-muted-foreground">{n.distance.toFixed(0)} km</span>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardContent className="p-5">
              <h3 className="font-semibold mb-3">Explore More</h3>
              <div className="space-y-2">
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href={`/current-time-in/${city.slug}`}>Current Time in {city.name}</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href={`/time/city/${city.slug}`}>🕐 Time Page</Link>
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
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href="/time/meeting-planner">🤝 Meeting Planner</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {sameTzCities.length > 0 && (
            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold mb-3">Same Timezone Cities</h3>
                <div className="space-y-2">
                  {sameTzCities.map((c) => (
                    <Link key={c.id} href={`/what-time-is-it-in/${c.id}`} className="block text-sm hover:text-primary transition-colors">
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
