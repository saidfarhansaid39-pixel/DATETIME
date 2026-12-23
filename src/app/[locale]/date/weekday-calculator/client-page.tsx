"use client";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function Client() {
  const t = useTranslations("date");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const locale = useLocale();
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const d = new Date(date + "T00:00:00");
  const name = isNaN(d.getTime()) ? "-" : new Intl.DateTimeFormat(locale, { weekday: "long" }).format(d);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.date"), href: "/date" }, { label: t("weekdayCalculator") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("weekdayCalculator")}</h1>
      <p className="text-muted-foreground mb-8">{t("weekdayCalculatorDesc")}</p>
      <Card>
        <CardContent className="p-6 space-y-4">
          <label className="text-sm block">{te("date")}<Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <div className="rounded-xl bg-primary/5 border p-6 text-center">
            <p className="text-sm text-muted-foreground">{te("dayOfWeek")}</p>
            <p className="text-3xl font-bold">{name}</p>
            <p className="text-sm text-muted-foreground mt-2">{isNaN(d.getTime()) ? "" : d.toLocaleDateString(undefined, { dateStyle: "full" })}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
