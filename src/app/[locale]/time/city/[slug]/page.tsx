import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { countries, getHolidaysByCountry, getCountrySlug, getTimezoneSlug, timezones } from "@/lib/data";
import { getPopulationTier } from "@/lib/population-tier";
import { getCityBySlug } from "@/lib/cities-server";
import { LiveClock } from "@/components/shared/live-clock";
import { CalendarCard } from "@/components/shared/calendar-card";
import { getAstronomyData } from "@/lib/astronomy";
import { CitySEOContent } from "@/components/seo/city-seo-content";
import { TimeComparison } from "@/components/seo/time-comparison";
import { generateDescription } from "@/lib/seo-content";
import { prisma } from "@/lib/prisma";
import { getWeatherForCity } from "@/lib/api/weatherService";
import { getExchangeRate } from "@/lib/api/exchangeService";
import { JsonLd } from "@/components/shared/json-ld";
import { LocationMap } from "@/components/shared/location-map";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  if (!slug) return {};
  const city = getCityBySlug(slug);
  if (!city) return {};
  const countryName = countries.find((c) => c.code === city.countryCode)?.name || city.countryName;
  const cityTimezone = timezones.find((tz) => tz.name === city.timezone);
  const desc = generateDescription(city, countryName, cityTimezone);
  return {
    title: `Time in ${city.name}, ${countryName}${cityTimezone?.abbreviation ? ` (${cityTimezone.abbreviation})` : ""}`,
    description: desc,
    keywords: [`time in ${city.name}`, `${city.name} current time`, `${city.name} timezone`, `${city.name} ${countryName} time`, `${cityTimezone?.abbreviation || city.timezone} time`],
    openGraph: { title: `Time in ${city.name}, ${countryName}`, description: desc },
    alternates: getAlternates(locale, `/time/city/${slug}`),
    robots: getRobotsForLocalePath(locale, `/time/city/${slug}`),
  };
}

export default async function CityTimePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug: rawSlug } = await params;
  if (!rawSlug) notFound();
  let city = getCityBySlug(rawSlug);
  if (!city) {
    const extractedSlug = rawSlug.replace(/-[a-z]{2}$/, "");
    city = getCityBySlug(extractedSlug);
  }
  if (!city) notFound();

  const commonT = await getTranslations("common");
  const countryT = await getTranslations("countries");
  const tzT = await getTranslations("timezones");
  const extrasT = await getTranslations("toolExtras");
  const te = extrasT;
  const astroT = await getTranslations("astronomy");
  const weatherT = await getTranslations("weather");
  const holidayT = await getTranslations("holidays");

  const country = countries.find((c) => c.code === city.countryCode);
  const cityHolidays = getHolidaysByCountry(city.countryCode).slice(0, 6);
  const astronomy = getAstronomyData(city.lat, city.lng);
  const cityTimezone = timezones.find((tz) => tz.name === city.timezone);

  let sameTzCities: Array<{ id: string; name: string; countryCode: string; population: number }> = [];
  if (cityTimezone) {
    try {
      sameTzCities = await prisma.city.findMany({
        where: { timezone: cityTimezone.name, NOT: { id: city.slug } },
        orderBy: { population: "desc" },
        take: 6,
        select: { id: true, name: true, countryCode: true, population: true },
      });
    } catch {
      sameTzCities = [];
    }
  }

  let weather: Awaited<ReturnType<typeof getWeatherForCity>> | null = null;
  let exchangeRate: Awaited<ReturnType<typeof getExchangeRate>> | null = null;
  try { weather = await getWeatherForCity(rawSlug, `${city.name},${city.countryCode}`); } catch {}
  const countryData = countries.find(c => c.code === city.countryCode);
  try { if (countryData?.currency) exchangeRate = await getExchangeRate("USD", countryData.currency); } catch {}

  const cityPlaceSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Place",
        name: city.name,
        description: te("currentLocalTimeIn", { name: `${city.name}, ${city.countryName}` }) + `. ${te("timezone")}: ${city.timezone}.`,
        address: { "@type": "PostalAddress", addressLocality: city.name, addressCountry: city.countryName },
        geo: { "@type": "GeoCoordinates", latitude: city.lat, longitude: city.lng },
        containedInPlace: { "@type": "Country", name: city.countryName },
        timezone: city.timezone,
        potentialAction: {
          "@type": "SearchAction",
          target: `https://datetimefrom.com/${locale}/time/city/${city.slug}`,
          "query-input": "required",
        },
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
      <Breadcrumbs
        items={[
          { label: commonT("nav.time"), href: "/time" },
          { label: commonT("time.worldClock"), href: "/time/world-clock" },
          { label: city.name },
        ]}
        className="mb-6"
      />

      <div className="grid lg:grid-cols-[1fr,300px] gap-8">
        <div>
          <div className="flex items-center gap-3 mb-6">
            <h1 className="text-3xl sm:text-4xl font-bold">{te("timeIn", { name: city.name })}</h1>
            <Badge>{city.countryName}</Badge>
          </div>

          <Card className="mb-6">
            <CardContent className="p-4 sm:p-8 text-center bg-gradient-to-br from-primary/5 to-transparent">
              <p className="text-sm text-muted-foreground mb-1">{te("currentLocalTimeIn", { name: city.name })}</p>
              <LiveClock timezone={city.timezone} />
              <p className="text-xs text-muted-foreground mt-2">{city.timezone}</p>
            </CardContent>
          </Card>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{extrasT("country")}</p><Link href={`/countries/${country ? getCountrySlug(country) : city.countryName.toLowerCase().replace(/\s+/g, "-")}`} className="font-semibold hover:text-primary">{city.countryName}</Link></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{extrasT("timezone")}</p><Link href={`/timezones/${getTimezoneSlug(cityTimezone || { name: city.timezone })}`} className="font-semibold hover:text-primary">{city.timezone.split("/").pop()?.replace("_", " ")}</Link>{cityTimezone && <p className="text-xs text-muted-foreground mt-1">{cityTimezone.hasDST ? `DST: ${tzT("yes")} (${cityTimezone.dstAbbreviation || ""} ${cityTimezone.dstOffset || ""})` : `DST: ${tzT("no")}`}</p>}</CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{tzT("utcOffset")}</p><p className="font-semibold">{cityTimezone?.offset || "—"}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{te("population")}</p><p className="font-semibold">{city.population.toLocaleString()} <span className="text-xs text-muted-foreground font-normal">— {getPopulationTier(city.population).label}</span></p></CardContent></Card>
          </div>

          <Card className="mb-6">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">{te("todaysSunriseSunset")}</h2>
                <Button variant="link" size="sm" asChild><Link href={`/astronomy/sunrise-sunset`}>{te("fullDetails")}</Link></Button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                <div className="text-center p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20"><p className="text-xs text-muted-foreground">{te("sunrise")}</p><p className="font-bold text-sm">🌅 {astronomy.sunrise}</p></div>
                <div className="text-center p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/20"><p className="text-xs text-muted-foreground">{te("sunset")}</p><p className="font-bold text-sm">🌇 {astronomy.sunset}</p></div>
                <div className="text-center p-3 rounded-xl bg-muted/50"><p className="text-xs text-muted-foreground">{extrasT("dayLength")}</p><p className="font-bold text-sm">{astronomy.dayLength}</p></div>
                <div className="text-center p-3 rounded-xl bg-muted/50"><p className="text-xs text-muted-foreground">{astroT("moonPhase")}</p><p className="font-bold text-sm">{astronomy.moonIcon} {astronomy.moonPhase}</p></div>
                <div className="text-center p-3 rounded-xl bg-muted/50"><p className="text-xs text-muted-foreground">{te("illumination")}</p><p className="font-bold text-sm">{astronomy.moonIllumination}%</p></div>
              </div>
              <div className="flex justify-center gap-4 mt-3 text-xs text-muted-foreground">
                <span>Moonrise: {astronomy.moonrise}</span>
                <span>Moonset: {astronomy.moonset}</span>
                <span>{te("solarNoon")}: {astronomy.solarNoon}</span>
              </div>
            </CardContent>
          </Card>

          {weather ? (
            <Card className="mb-6">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">🌤️ {weatherT("inCity", { city: weather.location || city.name })}</h2>
                  <span className="text-xs text-muted-foreground">{te("updatedJustNow")}</span>
                </div>
                <div className="flex items-center gap-4">
                  <img src={weather.icon.startsWith("//") ? `https:${weather.icon}` : weather.icon} alt={weather.condition} className="w-16 h-16" />
                  <div>
                    <p className="text-3xl font-bold">{weather.tempC}°C</p>
                    <p className="text-sm text-muted-foreground">{weather.condition}</p>
                  </div>
                  <div className="ml-auto text-right text-sm text-muted-foreground">
                    <p>{weatherT("humidity")}: {weather.humidity}%</p>
                    <p>{weatherT("wind")}: {weather.windKph} km/h</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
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
          )}

          <CalendarCard />

          <CitySEOContent city={city} country={country} tz={cityTimezone} astronomy={astronomy} holidays={cityHolidays} faqHeading={te("faq")} locale={locale} />

          {cityHolidays.length > 0 && (
            <Card className="mb-6">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">{te("upcomingHolidays")}</h2>
                  <Button variant="link" size="sm" asChild><Link href={`/holidays/${country?.code?.toLowerCase() || "us"}`}>{holidayT("browseAll")} →</Link></Button>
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
              <h2 className="text-lg font-semibold mb-3">📍 {city.name} on the Map</h2>
              <LocationMap lat={city.lat} lng={city.lng} name={city.name} countryName={city.countryName} />
              <p className="text-xs text-muted-foreground mt-2 text-center">
                {city.lat >= 0 ? `${city.lat.toFixed(4)}°N` : `${Math.abs(city.lat).toFixed(4)}°S`}, {Math.abs(city.lng).toFixed(4)}°{city.lng >= 0 ? "E" : "W"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 sm:p-6">
              <h2 className="text-lg font-semibold mb-2">{te("timezoneDetails")}</h2>
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">{te("fullName")}:</span> <span className="font-medium">{city.timezone}</span></div>
                <div><span className="text-muted-foreground">{tzT("abbreviation")}:</span> <span className="font-medium">{cityTimezone?.abbreviation || "—"}</span></div>
                <div><span className="text-muted-foreground">{tzT("utcOffset")}:</span> <span className="font-medium">{cityTimezone?.offset || "—"}</span></div>
                <div><span className="text-muted-foreground">{te("coordinates")}:</span> <span className="font-medium">{city.lat >= 0 ? `${city.lat.toFixed(2)}°N` : `${Math.abs(city.lat).toFixed(2)}°S`}, {Math.abs(city.lng).toFixed(2)}°{city.lng >= 0 ? "E" : "W"}</span></div>
                {city.elevation != null && <div><span className="text-muted-foreground">{te("elevation")}:</span> <span className="font-medium">{city.elevation}m</span></div>}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardContent className="p-5">
              <h3 className="font-semibold mb-3">{commonT("nav.tools")}</h3>
              <div className="space-y-2">
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href={`/cities/${city.slug}`}>🏙️ City Details</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href={`/weather/${city.slug}`}>🌤️ {weatherT("title")}</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href="/time/timezone-converter">🔄 {commonT("time.timezoneConverter")}</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href="/time/meeting-planner">🤝 {commonT("time.meetingPlanner")}</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href="/astronomy/moon-phase">🌙 {astroT("moonPhase")}</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {sameTzCities.length > 0 && (
            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold mb-3">{te("sameTimezone")}</h3>
                <div className="space-y-2">
                   {sameTzCities.map((c) => (
                     <Link key={c.id} href={`/time/city/${c.id}`} className="block text-sm hover:text-primary transition-colors">
                       {c.name}, {countries.find((cc) => cc.code === c.countryCode)?.name || c.countryCode}
                       <span className="text-xs text-muted-foreground ml-1">({c.population.toLocaleString()})</span>
                     </Link>
                   ))}
                </div>
              </CardContent>
            </Card>
          )}

          {country && (
            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold mb-3">{country.flag} {country.name}</h3>
                <p className="text-sm text-muted-foreground">{countryT("capital")}: {country.capital}</p>
                {exchangeRate && (
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-xs text-muted-foreground mb-1">USD → {exchangeRate.target}</p>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-lg font-bold">{exchangeRate.rate.toFixed(4)}</span>
                      <span className="text-xs text-muted-foreground">{exchangeRate.target}</span>
                    </div>
                    <div className="relative h-1.5 bg-muted rounded-full mt-2 overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-blue-500 rounded-full" style={{ width: `${Math.min((exchangeRate.rate / 200) * 100, 100)}%` }} />
                    </div>
                  </div>
                )}
                <Button variant="link" size="sm" className="px-0 mt-1" asChild>
                  <Link href={`/countries/${getCountrySlug(country)}`}>{te("countryDetailsArrow")}</Link>
                </Button>
              </CardContent>
            </Card>
          )}

          <TimeComparison cityName={city.name} cityTimezone={city.timezone} citySlug={city.slug} title={te("compareTime")} diffFromLabel={te.raw("timeDifferenceFrom") as string} sameTimeLabel={te("sameTime")} aheadLabel={te("ahead")} behindLabel={te("behind")} />
        </div>
      </div>
      <MatrixNavigation
        locale={locale}
        city={rawSlug}
        currentPath={`/${locale}/time/city/${rawSlug}`}
      />
    </div>
  );
}
