"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { calculateEclipses } from "@/lib/astronomy";

export default function AstronomyEclipseClient() {
  const t = useTranslations("astronomy");
  const commonT = useTranslations("common");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const eclipses = calculateEclipses(selectedYear);

  return (
    <ErrorBoundary type="astronomy">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.astronomy"), href: "/astronomy" }, { label: t("eclipse") }]} className="mb-6" />
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-lg text-muted-foreground mt-1">Solar and lunar eclipses for {selectedYear}</p>
        </div>
        <Input
          type="number"
          min={1900}
          max={2100}
          value={selectedYear}
          onChange={(e) => setSelectedYear(Number(e.target.value))}
          className="w-24 text-center"
        />
      </div>
      <div className="space-y-4">
        {eclipses.map((e) => (
          <Card key={e.date}>
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-lg font-semibold">{e.description}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{e.visibility}</p>
                </div>
                <Badge>{e.type}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {new Date(e.date).toLocaleDateString("en", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
    </ErrorBoundary>
  );
}
