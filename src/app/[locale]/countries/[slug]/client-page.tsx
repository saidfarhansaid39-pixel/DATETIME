"use client";

import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { countries, getHolidaysByCountry, getCountrySlug, timezones, languages } from "@/lib/data";
import { useState, useEffect, useMemo } from "react";
import { notFound } from "next/navigation";
import { getAstronomyData } from "@/lib/astronomy";

interface TopCity {
  id: string;
  name: string;
  population: number;
  timezone: string;
  countryName: string;
  lat: number;
  lng: number;
}

interface WeatherProp {
  tempC: number;
  condition: string;
  icon: string;
  humidity: number;
  windKph: number;
  location?: string;
}

interface ExchangeRateProp {
  base: string;
  target: string;
  rate: number;
}

interface Props {
  countryCode: string;
  capital: string;
  topCities: TopCity[];
  cityCount: number;
  weather?: WeatherProp | null;
  exchangeRate?: ExchangeRateProp | null;
}

function getLanguageName(code: string): string {
  const lang = languages.find((l) => l.code === code);
  return lang ? `${lang.name} (${lang.nativeName})` : code;
}

function PopulationBar({ name, population, maxPopulation, href }: { name: string; population: number; maxPopulation: number; href: string }) {
  const pct = maxPopulation > 0 ? (population / maxPopulation) * 100 : 0;
  return (
    <Link href={href} className="block group">
      <div className="flex items-center gap-2 py-1.5 sm:gap-3">
        <span className="w-24 shrink-0 truncate text-sm transition-colors group-hover:text-primary sm:w-28">{name}</span>
        <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary/60 rounded-full transition-all group-hover:bg-primary/80"
            style={{ width: `${Math.max(pct, 2)}%` }}
          />
        </div>
        <span className="w-16 shrink-0 text-right text-xs text-muted-foreground sm:w-20">{population.toLocaleString()}</span>
      </div>
    </Link>
  );
}

export default function CountryDetailClient({ countryCode, capital, topCities, cityCount, weather, exchangeRate }: Props) {
  const params = useParams();
  const slug = params.slug as string;
  const commonT = useTranslations("common");
  const t = useTranslations("countries");
  const te = useTranslations("toolExtras");
  const [currentTime, setCurrentTime] = useState("");
  const [now, setNow] = useState<Date | null>(null);

  const country = countries.find((c) => getCountrySlug(c) === slug);
  if (!country) notFound();

  const countryTimezones = timezones.filter((tz) => country.timezones.includes(tz.name));
  const countryHolidays = getHolidaysByCountry(country.code).slice(0, 10);
  const countryLanguages = country.languages.map(getLanguageName);
  const totalPopulation = topCities.reduce((sum, c) => sum + c.population, 0);
  const maxPop = topCities.length > 0 ? topCities[0].population : 0;

  useEffect(() => {
    const id = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (topCities.length > 0) {
      const update = () => {
        setCurrentTime(
          new Date().toLocaleString("en-US", {
            timeZone: topCities[0].timezone,
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          })
        );
      };
      update();
      const interval = setInterval(update, 60000);
      return () => clearInterval(interval);
    }
  }, [topCities]);

  const capitalCity = topCities.find(c => c.name.toLowerCase() === capital.toLowerCase()) || topCities[0];
  const moonData = useMemo(() => {
    if (!capitalCity || !now) return null;
    return getAstronomyData(capitalCity.lat, capitalCity.lng, now);
  }, [capitalCity, now]);

  const cityAstro = useMemo(() => {
    if (!now) return [];
    return topCities.slice(0, 24).map(c => ({
      city: c,
      astro: getAstronomyData(c.lat, c.lng, now),
    }));
  }, [topCities, now]);

  const slugToTimezone = (tz: string) => tz.toLowerCase().replace(/\//g, "-");

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: t("title"), href: "/countries" }, { label: country.name }]} className="mb-6" />

      <div className="flex items-center gap-4 mb-6">
        <span className="text-5xl">{country.flag}</span>
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold">{country.name}</h1>
          <p className="text-muted-foreground mt-1">{country.nativeName} &middot; {country.code}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        <Button variant="outline" size="sm" asChild><Link href={`/time/world-clock`}>{te("timeGeneral")}</Link></Button>
        <Button variant="outline" size="sm" asChild><Link href={`/astronomy/sunrise-sunset?country=${country.code.toLowerCase()}`}>{te("weather")}</Link></Button>
        <Button variant="outline" size="sm" asChild><Link href={`/timezones/${slugToTimezone(country.timezones[0])}`}>{te("timeZone")}</Link></Button>
        <Button variant="outline" size="sm" asChild><Link href={`/holidays/${country.code.toLowerCase()}`}>{commonT("nav.holidays")}</Link></Button>
        <Button variant="secondary" size="sm" asChild><Link href={`/countries/${slug}`}>{te("sunAndMoon")}</Link></Button>
      </div>

      <div className="grid lg:grid-cols-[1fr,300px] gap-8">
        <div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{te("capital")}</p><p className="font-semibold">{country.capital}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{te("region")}</p><p className="font-semibold">{country.region} &middot; {country.subregion}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{te("currency")}</p><p className="font-semibold">{country.currency}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{commonT("nav.languages")}</p><p className="font-semibold text-sm">{countryLanguages.join(", ")}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{te("phoneCode")}</p><p className="font-semibold">{country.phoneCode}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{te("timezones")}</p><p className="font-semibold">{country.timezones.length}</p></CardContent></Card>
          </div>

          {topCities.length > 0 && (
            <Card className="mb-8">
              <CardContent className="p-4 sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold">{te("majorCitiesIn", { country: country.name })}</h2>
                  {cityCount > topCities.length && (
                    <Button variant="link" size="sm" asChild>
                      <Link href={`/cities?country=${country.code.toLowerCase()}`}>{te("viewAllCount", { count: String(cityCount) })}</Link>
                    </Button>
                  )}
                </div>
                <div className="space-y-1">
                  {topCities.slice(0, 15).map((city) => (
                    <Link key={city.id} href={`/time/city/${city.id}`} className="flex items-center justify-between py-2 border-b last:border-0 hover:bg-muted/30 px-2 -mx-2 rounded transition-colors group">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-medium text-sm group-hover:text-primary truncate">{city.name}</span>
                        <Badge variant="outline" className="text-xs shrink-0">{city.timezone.split("/").pop()?.replace(/_/g, " ")}</Badge>
                      </div>
                      <span className="text-xs text-muted-foreground shrink-0 ml-2">{city.population.toLocaleString()}</span>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {topCities.length > 1 && (
            <Card className="mb-8">
              <CardContent className="p-4 sm:p-5">
                <h2 className="text-lg font-semibold mb-4">{te("populationDistribution")}</h2>
                <div className="space-y-0.5">
                  {topCities.slice(0, 10).map((city) => (
                    <PopulationBar
                      key={city.id}
                      name={city.name}
                      population={city.population}
                      maxPopulation={maxPop}
                      href={`/time/city/${city.id}`}
                    />
                  ))}
                </div>
                {totalPopulation > 0 && (
                  <p className="text-xs text-muted-foreground mt-3">
                    {te("totalPopulationOfTop", { count: String(topCities.length), total: totalPopulation.toLocaleString() })}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {moonData && (
            <Card className="mb-8">
              <CardContent className="flex gap-3 p-4 sm:items-center sm:gap-6 sm:p-6">
                <div className="shrink-0 text-4xl sm:text-5xl">{moonData.moonIcon}</div>
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground">{te("moonIn", { city: capitalCity?.name || "" })}</p>
                  <p className="text-xl font-bold">{moonData.moonPhase}</p>
                  <p className="text-sm text-muted-foreground">{moonData.moonIllumination}% {te("illumination")}</p>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
                    <span>Moonrise: {moonData.moonrise}</span>
                    <span>Moonset: {moonData.moonset}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {currentTime && (
            <Card className="mb-8">
              <CardContent className="p-4 text-center sm:p-6">
                <p className="text-sm text-muted-foreground mb-1">Current Local Time in {capitalCity?.name || country.name}</p>
                <p className="text-2xl font-bold">{currentTime}</p>
              </CardContent>
            </Card>
          )}

          {weather && (
            <Card className="mb-8">
              <CardContent className="p-4 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-semibold sm:text-lg">🌤️ Weather in {weather.location || capitalCity?.name || country.capital}</h2>
                  <span className="text-xs text-muted-foreground">Real-time</span>
                </div>
                <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-5">
                  <img src={weather.icon.startsWith("//") ? `https:${weather.icon}` : weather.icon} alt={weather.condition} className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
                  <div>
                    <p className="text-3xl font-bold">{weather.tempC}°C</p>
                    <p className="text-sm text-muted-foreground">{weather.condition}</p>
                  </div>
                  <div className="grid w-full grid-cols-2 gap-x-4 gap-y-1 text-sm sm:ml-auto sm:w-auto sm:gap-x-6">
                    <span className="text-muted-foreground">Humidity</span>
                    <span className="font-medium text-right">{weather.humidity}%</span>
                    <span className="text-muted-foreground">Wind</span>
                    <span className="font-medium text-right">{weather.windKph} km/h</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {cityAstro.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">&uarr; Sunrise &amp; Sunset in {country.name}</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="pb-2 font-medium">City</th>
                      <th className="pb-2 font-medium">&uarr; Sunrise</th>
                      <th className="pb-2 font-medium">&darr; Sunset</th>
                      <th className="pb-2 font-medium hidden sm:table-cell">Day Length</th>
                      <th className="pb-2 font-medium hidden md:table-cell">Moon</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cityAstro.map(({ city, astro }) => (
                      <tr key={city.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="py-2.5 pr-4">
                          <Link href={`/time/city/${city.id}`} className="font-medium hover:text-primary transition-colors">
                            {city.name}
                          </Link>
                        </td>
                        <td className="py-2.5 pr-4">{astro.sunrise}</td>
                        <td className="py-2.5 pr-4">{astro.sunset}</td>
                        <td className="py-2.5 pr-4 hidden sm:table-cell text-muted-foreground">{astro.dayLength}</td>
                        <td className="py-2.5 hidden md:table-cell text-muted-foreground">{astro.moonIcon} {astro.moonPhase}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {cityCount > topCities.length && (
                <div className="mt-4">
                  <Button variant="link" size="sm" asChild>
                    <Link href={`/cities?country=${country.code.toLowerCase()}`}>{te("viewAllCities", { count: cityCount })} &rarr;</Link>
                  </Button>
                </div>
              )}
            </div>
          )}

          {countryTimezones.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Timezones</h2>
              <div className="space-y-2">
                {countryTimezones.map((tz) => (
                  <Link key={tz.id} href={`/timezones/${slugToTimezone(tz.name)}`}>
                    <Card className="hover:border-primary/20 transition-all group">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div>
                          <p className="font-medium group-hover:text-primary">{tz.name.split("/").pop()?.replace(/_/g, " ")}</p>
                          <p className="text-xs text-muted-foreground">{tz.name}</p>
                        </div>
                        <Badge variant="secondary">{tz.abbreviation} {tz.offset}</Badge>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {countryHolidays.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Upcoming Holidays in {country.name}</h2>
              <div className="space-y-2">
                {countryHolidays.slice(0, 8).map((h) => (
                  <Link key={`${h.date}-${h.name}`} href={`/holidays/${country.code.toLowerCase()}`}>
                    <Card className="hover:border-primary/20 transition-all">
                      <CardContent className="flex items-center justify-between gap-3 p-4">
                        <p className="min-w-0 flex-1 pr-2 text-sm font-medium">{h.name}</p>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-xs text-muted-foreground">{h.date}</span>
                          <Badge variant="secondary" className="text-xs">{h.type}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardContent className="p-5">
              <h3 className="font-semibold mb-3">{te("tools")}</h3>
              <div className="space-y-2">
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href="/time/world-clock">🕐 World Clock</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href="/time/timezone-converter">🔄 Timezone Converter</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href="/time/meeting-planner">🤝 Meeting Planner</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href="/date/duration-calculator">⏱️ Duration Calculator</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href="/date/business-days">📅 Business Days</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href="/date/age-calculator">🎂 Age Calculator</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href={`/holidays/${country.code.toLowerCase()}`}>🗓️ Holidays</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href="/weather">🌤️ Weather</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href="/astronomy/moon-phase">🌙 Moon Phase</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href="/astronomy/sunrise-sunset">☀️ Sunrise/Sunset</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                  <Link href="/converters/currency">💰 Currency Converter</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {exchangeRate && (
            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold mb-3">💱 Currency Exchange</h3>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-muted-foreground">1 {exchangeRate.base}</span>
                  <span className="text-lg font-bold">{exchangeRate.rate.toFixed(4)}</span>
                  <span className="text-sm text-muted-foreground">{exchangeRate.target}</span>
                </div>
                <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-green-400 via-blue-400 to-purple-500 rounded-full opacity-60" style={{ width: `${Math.min((exchangeRate.rate / (exchangeRate.rate * 2)) * 100, 100)}%` }} />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>0</span>
                  <span>{(exchangeRate.rate * 2).toFixed(1)}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Updated from exchangerate-api.com</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="p-5">
              <h3 className="font-semibold mb-3">{te("quickLinks")}</h3>
              <div className="space-y-1">
                {capitalCity && (
                  <Link href={`/time/city/${capitalCity.id}`} className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1">
                    🏛️ Time in {capitalCity.name}
                  </Link>
                )}
                {country.timezones.map((tz) => (
                  <Link key={tz} href={`/timezones/${slugToTimezone(tz)}`} className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1">
                    🕐 {tz.split("/").pop()?.replace(/_/g, " ")} Time Zone
                  </Link>
                ))}
                <Link href={`/holidays/${country.code.toLowerCase()}`} className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1">
                  🗓️ {country.name} Holidays
                </Link>
                <Link href={`/cities?country=${country.code.toLowerCase()}`} className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1">
                  🏙️ All {cityCount} Cities
                </Link>
                <Link href={`/timezones`} className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1">
                  🌐 All Time Zones
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <h3 className="font-semibold mb-3">{te("nearbyRegions")}</h3>
              <div className="space-y-1">
                {countries
                  .filter((c) => c.region === country.region && c.code !== country.code)
                  .slice(0, 8)
                  .map((c) => (
                    <Link key={c.code} href={`/countries/${getCountrySlug(c)}`} className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1">
                      {c.flag} {c.name}
                    </Link>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
