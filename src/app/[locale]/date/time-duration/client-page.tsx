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
  const [a, setA] = useState("09:00");
  const [b, setB] = useState("17:30");
  const [d1, setD1] = useState(() => new Date().toISOString().slice(0, 10));
  const [d2, setD2] = useState(() => new Date().toISOString().slice(0, 10));
  const t1 = new Date(`${d1}T${a}:00`);
  const t2 = new Date(`${d2}T${b}:00`);
  let ms = t2.getTime() - t1.getTime();
  const sign = ms < 0 ? -1 : 1;
  ms = Math.abs(ms);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.date"), href: "/date" }, { label: t("timeDuration") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("timeDuration")}</h1>
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="text-sm">{te("startDate")}<Input type="date" value={d1} onChange={(e) => setD1(e.target.value)} /></label>
            <label className="text-sm">{te("startTime")}<Input type="time" value={a} onChange={(e) => setA(e.target.value)} /></label>
            <label className="text-sm">{te("endDate")}<Input type="date" value={d2} onChange={(e) => setD2(e.target.value)} /></label>
            <label className="text-sm">{te("endTime")}<Input type="time" value={b} onChange={(e) => setB(e.target.value)} /></label>
          </div>
          <div className="rounded-xl bg-primary/5 border p-6 text-center">
            <p className="text-sm text-muted-foreground">{te("duration")}</p>
            <p className="text-3xl font-bold">{sign < 0 ? "-" : ""}{h}h {m}m {s}s</p>
            <p className="text-sm text-muted-foreground mt-2">Total: {(sign * (ms / 3600000)).toFixed(2)} hours</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
