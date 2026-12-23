"use client";

import { useTranslations } from "next-intl";
import { useState, useMemo } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cities } from "@/lib/data";
import { getAstronomyData } from "@/lib/astronomy";

export default function AstronomySunriseSunsetClient() {
  const t = useTranslations("astronomy");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [selectedCity, setSelectedCity] = useState("new-york");
  const [dateStr, setDateStr] = useState(new Date().toISOString().split("T")[0]);

  const city = useMemo(() => cities.find((c) => c.slug === selectedCity), [selectedCity]);
  const date = useMemo(() => new Date(dateStr), [dateStr]);

  const data = useMemo(() => {
    if (!city) return null;
    return getAstronomyData(city.lat, city.lng, date);
  }, [city, date]);

  return (
    <ErrorBoundary type="astronomy">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.astronomy"), href: "/astronomy" }, { label: t("sunriseSunset") }]} className="mb-6" />
      <p className="text-lg text-muted-foreground mb-8">{te("sunriseSunsetCalcDesc")}</p>
      <Card>
        <CardContent className="p-4 sm:p-8 space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{te("city")}</label>
              <Select value={selectedCity} onValueChange={setSelectedCity}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                   {cities.map((c, index) => (
                     <SelectItem key={`${c.slug}-${index}`} value={c.slug}>{c.name}, {c.countryName}</SelectItem>
                   ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{te("date")}</label>
              <Input type="date" value={dateStr} onChange={(e) => setDateStr(e.target.value)} />
            </div>
          </div>
          {data && (
            <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-3 sm:gap-4">
              <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 p-3 text-center sm:p-5">
                <p className="text-xs text-muted-foreground sm:text-sm">{t("sunrise")}</p>
                <p className="text-xl font-bold sm:text-2xl">🌅 {data.sunrise}</p>
              </div>
              <div className="rounded-2xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800 p-3 text-center sm:p-5">
                <p className="text-xs text-muted-foreground sm:text-sm">{t("sunset")}</p>
                <p className="text-xl font-bold sm:text-2xl">🌇 {data.sunset}</p>
              </div>
              <div className="rounded-2xl bg-primary/5 border border-primary/10 p-3 text-center sm:p-5">
                <p className="text-xs text-muted-foreground sm:text-sm">{t("dayLength")}</p>
                <p className="text-xl font-bold sm:text-2xl">{data.dayLength}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
    </ErrorBoundary>
  );
}
