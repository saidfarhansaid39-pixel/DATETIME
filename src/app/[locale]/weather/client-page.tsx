"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cities } from "@/lib/data";

interface LiveWeather {
  slug: string;
  tempC: number;
  feelsLikeC: number;
  condition: string;
  emoji: string;
  humidity: number | null;
  windKph: number | null;
}

export default function WeatherHubClient() {
  const t = useTranslations("weather");
  const commonT = useTranslations("common");
  const [liveWeather, setLiveWeather] = useState<Record<string, LiveWeather>>({});

  const topCities = [...cities].sort((a, b) => b.population - a.population).slice(0, 20);
  const slugs = topCities.map((city) => city.slug).join(",");

  useEffect(() => {
    let active = true;
    if (!slugs) return;

    fetch(`/api/weather/cities?slugs=${encodeURIComponent(slugs)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data?.cities)) return;
        const map: Record<string, LiveWeather> = {};
        for (const item of data.cities as LiveWeather[]) {
          map[item.slug] = item;
        }
        setLiveWeather(map);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [slugs]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.weather") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t("title")}</h1>
      <p className="text-lg text-muted-foreground mb-8">{t("topCitiesSubtitle")}</p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {topCities.map((city, index) => {
          const live = liveWeather[city.slug];
          return (
            <Link key={`${city.slug}-${index}`} href={`/weather/${city.slug}`}>
              <Card className="h-full hover:border-primary/20 hover:shadow-lg transition-all group">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-semibold leading-tight tracking-tight group-hover:text-primary transition-colors">{city.name}</h2>
                      <CardDescription>{city.countryName}</CardDescription>
                    </div>
                    {live && (
                      <span className="text-2xl leading-none" title={live.condition} aria-label={live.condition}>
                        {live.emoji}
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-end justify-between gap-2">
                    <div className="text-xs text-muted-foreground sm:text-sm">
                      {live ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden />
                          <span>{t("liveNow")}</span>
                          {live.humidity !== null && (
                            <span className="hidden sm:inline">
                              · {t("humidity")} {live.humidity}%
                            </span>
                          )}
                        </span>
                      ) : (
                        <Skeleton className="h-4 w-24" />
                      )}
                    </div>
                    {live ? (
                      <span className="text-2xl font-bold tabular-nums">{live.tempC}°C</span>
                    ) : (
                      <Skeleton className="h-7 w-14" />
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 text-center">
        <Link href="/time/city" className="text-sm text-primary hover:underline">
          Browse all cities for weather →
        </Link>
      </div>
    </div>
  );
}
