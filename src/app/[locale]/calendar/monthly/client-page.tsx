"use client";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { MonthGrid } from "@/components/shared/month-grid";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Client() {
  const t = useTranslations("calendar");
  const citiesT = useTranslations("cities");
  const te = useTranslations("toolExtras");
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const shift = (delta: number) => {
    let m = month + delta;
    let y = year;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setMonth(m); setYear(y);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: t("title"), href: "/calendar" }, { label: t("monthly") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("monthly")}</h1>
      <p className="text-muted-foreground mb-8">{te("browseAnyMonth")}</p>
      <Card>
        <CardContent className="p-4 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <Button variant="outline" size="sm" onClick={() => shift(-1)}>← {citiesT("previous")}</Button>
            <div className="text-lg font-semibold tabular-nums">{year}-{String(month + 1).padStart(2, "0")}</div>
            <Button variant="outline" size="sm" onClick={() => shift(1)}>{citiesT("next")} →</Button>
          </div>
          <MonthGrid year={year} month={month} />
          <div className="text-center">
            <Button variant="ghost" size="sm" onClick={() => { setYear(today.getFullYear()); setMonth(today.getMonth()); }}>{te("jumpToToday")}</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
