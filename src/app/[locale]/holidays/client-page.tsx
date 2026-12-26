"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { countries } from "@/lib/data";

const REGIONS = ["Africa", "Asia", "Europe", "Americas", "Oceania"];

export default function HolidaysHubClient() {
  const t = useTranslations("holidays");
  const commonT = useTranslations("common");
  const [activeRegion, setActiveRegion] = useState("All");

  const filtered = activeRegion === "All"
    ? countries
    : countries.filter(c => c.region === activeRegion);

  const displayed = filtered.slice(0, 20);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.holidays") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{commonT("nav.holidays")}</h1>
      <p className="text-lg text-muted-foreground mb-8">{t("description")}</p>

      <div className="mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={activeRegion === "All"}
          onClick={() => setActiveRegion("All")}
          className={`min-h-11 rounded-full px-4 py-2 text-sm font-medium transition-colors ${activeRegion === "All" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"}`}
        >
          All
        </button>
        {REGIONS.map(r => (
          <button
            type="button"
            key={r}
            aria-pressed={activeRegion === r}
            onClick={() => setActiveRegion(r)}
            className={`min-h-11 rounded-full px-4 py-2 text-sm font-medium transition-colors ${activeRegion === r ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"}`}
          >
            {r} ({countries.filter(c => c.region === r).length})
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {displayed.map((country) => (
          <Link key={country.code} href={`/holidays/${country.code.toLowerCase()}`}>
            <Card className="h-full hover:border-primary/20 hover:shadow-lg transition-all group">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{country.flag}</span>
                  <div>
                    <h2 className="text-base font-semibold leading-tight tracking-tight group-hover:text-primary transition-colors">
                      {country.name}
                    </h2>
                    <CardDescription>{country.code} · {country.capital}</CardDescription>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {filtered.length > 20 && (
        <p className="text-center text-sm text-muted-foreground mt-6">
          +{filtered.length - 20} more countries. Select a region to narrow results.
        </p>
      )}
    </div>
  );
}
