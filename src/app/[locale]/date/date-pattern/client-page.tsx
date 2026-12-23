"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function Client() {
  const t = useTranslations("date");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const d = new Date(date + "T12:00:00");
  const valid = !isNaN(d.getTime());
  const patterns = valid ? [
    ["ISO 8601", date],
    ["US (MM/DD/YYYY)", new Intl.DateTimeFormat("en-US").format(d)],
    ["European (DD/MM/YYYY)", new Intl.DateTimeFormat("en-GB").format(d)],
    ["Long form", new Intl.DateTimeFormat("en-US", { dateStyle: "full" }).format(d)],
    ["Short form", new Intl.DateTimeFormat("en-US", { dateStyle: "short" }).format(d)],
    ["Month day, year", new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(d)],
    ["Day month year", new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(d)],
    ["Year-month-day", `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`],
    ["Unix timestamp", String(Math.floor(d.getTime()/1000))],
    ["ISO week", (() => { const t2=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())); const day=t2.getUTCDay()||7; t2.setUTCDate(t2.getUTCDate()+4-day); const ys=new Date(Date.UTC(t2.getUTCFullYear(),0,1)); return `W${Math.ceil((((t2.getTime()-ys.getTime())/86400000)+1)/7)} / ${t2.getUTCFullYear()}`; })()],
  ] : [];
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.date"), href: "/date" }, { label: t("datePattern") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("datePattern")}</h1>
      <p className="text-muted-foreground mb-8">{t("datePatternDesc")}</p>
      <Card>
        <CardContent className="p-6 space-y-4">
          <label className="text-sm block">{te("date")}<Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <div className="divide-y">
            {patterns.map(([label, value]) => (
              <div key={label} className="flex flex-wrap justify-between gap-2 py-2.5 text-sm">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-medium">{value}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
