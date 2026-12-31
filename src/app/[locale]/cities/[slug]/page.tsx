import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { countries, getCitiesByTimezone, getHolidaysByCountry, getCountrySlug, getTimezoneSlug, timezones } from "@/lib/data";
import { getPopulationTier } from "@/lib/population-tier";
import { getCityBySlug } from "@/lib/cities-server";
import { LiveClock } from "@/components/shared/live-clock";
import { getAstronomyData } from "@/lib/astronomy";
import { CalendarCard } from "@/components/shared/calendar-card";
import { CitySEOContent } from "@/components/seo/city-seo-content";
import { generateDescription } from "@/lib/seo-content";
import { JsonLd } from "@/components/shared/json-ld";
import { LocationMap } from "@/components/shared/location-map";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const tt = await getTranslations({ locale, namespace: "time" });
  const city = getCityBySlug(slug);
  if (!city) return {};
  const countryName = countries.find((c) => c.code === city.countryCode)?.name || city.countryName;
  const cityTimezone = timezones.find((tz) => tz.name === city.timezone);
  const desc = generateDescription(city, countryName, cityTimezone, locale);
  const title = te("cityTimeWeatherMore", { city: city.name, country: countryName });
  return {
    title,
    description: desc,
    keywords: [
      `${city.name} ${tt("timezone").toLowerCase()}`,
      `${city.name} ${countryName}`,
      te("timeIn", { name: city.name }),
      `${city.name} sunrise sunset`,
    ],
    openGraph: { title: `${city.name}, ${countryName}`, description: desc },
    alternates: getAlternates(locale, `/cities/${slug}`, `/time/city/${slug}`),
    robots: getRobotsForLocalePath(locale, `/cities/${slug}`),
  };
}

export default async function CityDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const city = getCityBySlug(slug);
  if (!city) notFound();

  const t = await getTranslations("cities");
  const commonT = await getTranslations("common");
  const countryT = await getTranslations("countries");
  const tzT = await getTranslations("timezones");
  const te = await getTranslations("toolExtras");
  const astroT = await getTranslations("astronomy");
  const weatherT = await getTranslations("weather");

  const country = countries.find((c) => c.code === city.countryCode);
  const cityHolidays = getHolidaysByCountry(city.countryCode).slice(0, 5);
  const cityTimezone = timezones.find((tz) => tz.name === city.timezone);
  const astronomy = getAstronomyData(city.lat, city.lng);

  const cityPlaceSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Place",
        name: city.name,
        address: { "@type": "PostalAddress", addressLocality: city.name, addressCountry: city.countryName },
        geo: { "@type": "GeoCoordinates", latitude: city.lat, longitude: city.lng },
        containedInPlace: { "@type": "Country", name: city.countryName },
      },
      {
        "@type": "City",
        name: city.name,
        containedInPlace: { "@type": "Country", name: city.countryName },
        geo: { "@type": "GeoCoordinates", latitude: city.lat, longitude: city.lng },
        population: city.population,
      },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={cityPlaceSchema as Record<string, unknown>} />
      <Breadcrumbs items={[{ label: t("title"), href: "/cities" }, { label: city.name }]} className="mb-6" />

      <div className="grid lg:grid-cols-[1fr,300px] gap-8">
        <div>
          <div className="flex items-center gap-3 mb-6">
            <h1 className="text-3xl sm:text-4xl font-bold">{te("timeIn", { name: city.name })}</h1>
            <Badge>{city.countryName}</Badge>
          </div>

          <Card className="mb-6">
            <CardContent className="p-4 sm:p-8 text-center">
              <p className="text-sm text-muted-foreground mb-1">{te("currentLocalTime")}</p>
              <LiveClock timezone={city.timezone} className="text-center" />
              <p className="text-xs text-muted-foreground mt-2">{city.timezone}</p>
            </CardContent>
          </Card>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{te("timezone")}</p><p className="font-semibold">{city.timezone.split("/").pop()?.replace(/_/g, " ")}</p>{cityTimezone && <p className="text-xs text-muted-foreground mt-1">{cityTimezone.hasDST ? `DST: ${tzT("yes")} (${cityTimezone.dstAbbreviation || ""} ${cityTimezone.dstOffset || ""})` : `DST: ${tzT("no")}`}</p>}</CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{tzT("utcOffset")}</p><p className="font-semibold">{cityTimezone?.offset || "—"}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{te("country")}</p><Link href={`/countries/${country ? getCountrySlug(country) : city.countryName.toLowerCase().replace(/\s+/g, "-")}`} className="font-semibold hover:text-primary">{city.countryName}</Link></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{te("population")}</p><p className="font-semibold">{city.population.toLocaleString()} <span className="text-xs text-muted-foreground font-normal">— {getPopulationTier(city.population).label}</span></p></CardContent></Card>
          </div>

          <Card className="mb-6">
            <CardContent className="p-4 sm:p-6">
              <h2 className="text-lg font-semibold mb-4">🌅 Today&apos;s Astronomy</h2>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                <div className="text-center p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20"><p className="text-xs text-muted-foreground">{te("sunrise")}</p><p className="font-bold text-sm">🌅 {astronomy.sunrise}</p></div>
                <div className="text-center p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/20"><p className="text-xs text-muted-foreground">{te("sunset")}</p><p className="font-bold text-sm">🌇 {astronomy.sunset}</p></div>
                <div className="text-center p-3 rounded-xl bg-primary/5"><p className="text-xs text-muted-foreground">{te("dayLength")}</p><p className="font-bold text-sm">{astronomy.dayLength}</p></div>
                <div className="text-center p-3 rounded-xl bg-primary/5"><p className="text-xs text-muted-foreground">{te("moon")}</p><p className="font-bold text-sm">{astronomy.moonIcon} {astronomy.moonPhase}</p></div>
                <div className="text-center p-3 rounded-xl bg-primary/5"><p className="text-xs text-muted-foreground">{te("illumination")}</p><p className="font-bold text-sm">{astronomy.moonIllumination}%</p></div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                <div className="text-center p-2 rounded-lg bg-muted/50"><p className="text-xs text-muted-foreground">{te("moonrise")}</p><p className="font-bold text-xs">{astronomy.moonrise}</p></div>
                <div className="text-center p-2 rounded-lg bg-muted/50"><p className="text-xs text-muted-foreground">{te("moonset")}</p><p className="font-bold text-xs">{astronomy.moonset}</p></div>
                <div className="text-center p-2 rounded-lg bg-muted/50"><p className="text-xs text-muted-foreground">{te("solarNoon")}</p><p className="font-bold text-xs">{astronomy.solarNoon}</p></div>
                <div className="text-center p-2 rounded-lg bg-muted/50"><p className="text-xs text-muted-foreground">{te("goldenHour")}</p><p className="font-bold text-xs">{astronomy.goldenHour}</p></div>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">🌤️ {weatherT("inCity", { city: city.name })}</h2>
                  <p className="text-sm text-muted-foreground mt-1">{te("weatherDesc").replace("{city}", city.name).replace("{country}", city.countryName)}</p>
                </div>
                <Button asChild>
                  <Link href={`/weather/${city.slug}`}>{te("viewWeather")}</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <CalendarCard />

          <CitySEOContent city={city} country={country} tz={cityTimezone} astronomy={astronomy} holidays={cityHolidays} faqHeading={te("faq")} locale={locale} />

          {cityHolidays.length > 0 && (
            <Card className="mb-6">
              <CardContent className="p-4 sm:p-6">
                <h2 className="text-lg font-semibold mb-4">🎉 Upcoming Holidays</h2>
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
              <h2 className="text-lg font-semibold mb-2">📍 Location</h2>
              <p className="text-sm text-muted-foreground">
                {city.lat >= 0 ? `${city.lat.toFixed(4)}°N` : `${Math.abs(city.lat).toFixed(4)}°S`}, {Math.abs(city.lng).toFixed(4)}°{city.lng >= 0 ? "E" : "W"}
              </p>
              {city.elevation != null && <p className="text-sm text-muted-foreground mt-1">Elevation: {city.elevation}m</p>}
              <div className="mt-4">
                <LocationMap lat={city.lat} lng={city.lng} name={city.name} countryName={city.countryName} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardContent className="p-5">
              <h3 className="font-semibold mb-3">{commonT("quickLinks")}</h3>
              <div className="space-y-2">
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href={`/time/city/${city.slug}`}>🕐 {city.name} Time</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href={`/weather/${city.slug}`}>🌤️ {weatherT("inCity", { city: city.name })}</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href={`/astronomy/sunrise-sunset`}>🌅 {astroT("sunriseSunset")}</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href={`/astronomy/moon-phase`}>🌙 {astroT("moonPhase")}</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href={`/time/timezone-converter`}>🔄 {commonT("time.timezoneConverter")}</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {cityTimezone && (
            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold mb-3">{te("timezoneDetails")}</h3>
                <p className="text-sm text-muted-foreground">{cityTimezone.name}</p>
                <p className="text-sm">{cityTimezone.abbreviation} ({cityTimezone.offset})</p>
                <Button variant="link" size="sm" className="px-0" asChild>
                  <Link href={`/timezones/${getTimezoneSlug(cityTimezone)}`}>{te("fullDetails")}</Link>
                </Button>
              </CardContent>
            </Card>
          )}

          {cityTimezone && (() => {
            const sameTz = getCitiesByTimezone(cityTimezone.name).filter((c) => c.slug !== city.slug).slice(0, 6);
            if (sameTz.length === 0) return null;
            return (
              <Card>
                <CardContent className="p-5">
                  <h3 className="font-semibold mb-3">{te("sameTimezone")}</h3>
                  <div className="space-y-2">
                    {sameTz.map((c) => (
                      <Link key={c.slug} href={`/cities/${c.slug}`} className="block text-sm hover:text-primary transition-colors">
                        {c.name}, {c.countryName}
                        <span className="text-xs text-muted-foreground ml-1">({c.population.toLocaleString()})</span>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })()}

          {country && (
            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold mb-3">{country.flag} {country.name}</h3>
                <p className="text-sm text-muted-foreground">{countryT("capital")}: {country.capital}</p>
                {city.region && (
                  <p className="text-sm mt-2">
                    <span className="text-muted-foreground">{countryT("region")}: </span>
                    <Link
                      href={`/regions/${country.code.toLowerCase()}-${city.region.toLowerCase().replace(/\s+/g, "-")}`}
                      className="hover:text-primary transition-colors"
                    >
                      {city.region}
                    </Link>
                  </p>
                )}
                <div className="mt-2 space-y-1">
                  <Button variant="link" size="sm" className="px-0 w-full justify-start" asChild>
                    <Link href={`/countries/${getCountrySlug(country)}`}>{te("countryDetails")}</Link>
                  </Button>
                  <Button variant="link" size="sm" className="px-0 w-full justify-start" asChild>
                    <Link href={`/holidays/${country.code.toLowerCase()}`}>{commonT("nav.holidays")} →</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
