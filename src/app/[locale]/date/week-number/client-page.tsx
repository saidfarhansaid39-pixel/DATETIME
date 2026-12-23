"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function isoWeek(d: Date) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return { week, year: date.getUTCFullYear() };
}

export default function Client() {
  const t = useTranslations("date");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const d = new Date(date + "T00:00:00");
  const w = isNaN(d.getTime()) ? null : isoWeek(d);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.date"), href: "/date" }, { label: t("weekNumber") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("weekNumber")}</h1>
      <p className="text-muted-foreground mb-8">{t("weekNumberDesc")}</p>
      <Card>
        <CardContent className="p-6 space-y-4">
          <label className="text-sm block">{te("date")}<Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <div className="rounded-xl bg-primary/5 border p-6 text-center">
            <p className="text-sm text-muted-foreground">{te("isoWeek")}</p>
            <p className="text-3xl font-bold">{w ? `W${w.week} / ${w.year}` : "-"}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
