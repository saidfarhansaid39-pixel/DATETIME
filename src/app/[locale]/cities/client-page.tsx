"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { loadFullCities } from "@/lib/use-city-data";
import type { City } from "@/lib/types";

const PER_PAGE = 60;

export default function CitiesClient() {
  const t = useTranslations("cities");
  const commonT = useTranslations("common");
  const searchParams = useSearchParams();
  const countryFilter = searchParams.get("country");

  const [allCities, setAllCities] = useState<City[]>([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState(countryFilter ?? "");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadFullCities().then((cities) => {
      if (countryFilter) {
        setAllCities(cities.filter(c => c.countryCode.toLowerCase() === countryFilter));
      } else {
        setAllCities(cities);
      }
      setLoaded(true);
    });
  }, [countryFilter]);

  const filtered = useMemo(() => {
    return search
      ? allCities.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.countryName.toLowerCase().includes(search.toLowerCase()))
      : allCities;
  }, [allCities, search]);

  const displayed = useMemo(() => {
    const start = (page - 1) * PER_PAGE;
    return filtered.slice(start, start + PER_PAGE);
  }, [filtered, page]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);

  if (!loaded) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: t("title") }]} className="mb-6" />
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t("title")}</h1>
        <p className="text-lg text-muted-foreground mb-8">{t("description")}</p>
        <p className="text-muted-foreground">{t("loading")}...</p>
      </div>
    );
  }

  return (
    <ErrorBoundary type="city">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: t("title") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t("title")}</h1>
      <p className="text-lg text-muted-foreground mb-8">
        {t("description")}
      </p>

      <Input
        type="search"
        placeholder={t("searchPlaceholder")}
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        className="max-w-md mb-8 rounded-xl"
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {displayed.map((city, index) => (
          <Link key={`${city.slug}-${index}`} href={`/cities/${city.slug}`}>
            <div className="rounded-xl border border-border bg-card p-4 hover:border-primary/20 hover:shadow-md transition-all group">
              <p className="font-medium text-sm group-hover:text-primary transition-colors">{city.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{city.countryName}</p>
            </div>
          </Link>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>{t("previous")}</Button>
          <span className="px-1 text-sm text-muted-foreground sm:px-4">
            {t("page")} {page} {t("of")} {totalPages.toLocaleString()}
          </span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>{t("next")}</Button>
        </div>
      )}

      <div className="mt-12 border-t border-border pt-8">
        <h2 className="text-xl font-semibold mb-3">{commonT("nav.countries")} &amp; {commonT("nav.timezones")}</h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-3xl">{t("description")}</p>
        <div className="flex flex-wrap gap-2">
          <Link href="/countries" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent transition-colors">{commonT("nav.countries")}</Link>
          <Link href="/regions" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent transition-colors">{commonT("nav.regions")}</Link>
          <Link href="/timezones" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent transition-colors">{commonT("nav.timezones")}</Link>
          <Link href="/time/world-clock" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent transition-colors">{commonT("nav.worldClock")}</Link>
        </div>
      </div>
    </div>
    </ErrorBoundary>
  );
}
