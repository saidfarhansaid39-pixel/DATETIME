"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Client() {
  const t = useTranslations("date");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [time, setTime] = useState("12:00:00");
  const [h, setH] = useState(1);
  const [m, setM] = useState(30);
  const [s, setS] = useState(0);
  const [op, setOp] = useState<1 | -1>(1);
  const base = new Date(`2000-01-01T${time}`);
  const r = new Date(base.getTime() + op * ((h * 3600 + m * 60 + s) * 1000));
  const out = isNaN(r.getTime()) ? "-" : r.toTimeString().slice(0, 8);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.date"), href: "/date" }, { label: t("timeCalculator") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("timeCalculator")}</h1>
      <Card>
        <CardContent className="p-6 space-y-4">
          <label className="text-sm block">{te("startTime")}<Input type="time" step={1} value={time} onChange={(e) => setTime(e.target.value)} /></label>
          <div className="flex gap-2">
            <Button variant={op === 1 ? "default" : "outline"} onClick={() => setOp(1)}>{te("add")}</Button>
            <Button variant={op === -1 ? "default" : "outline"} onClick={() => setOp(-1)}>{te("subtract")}</Button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <label className="text-sm">{te("hoursShort")}<Input type="number" value={h} onChange={(e) => setH(Number(e.target.value || 0))} /></label>
            <label className="text-sm">{te("minutesShort")}<Input type="number" value={m} onChange={(e) => setM(Number(e.target.value || 0))} /></label>
            <label className="text-sm">{te("secondsShort")}<Input type="number" value={s} onChange={(e) => setS(Number(e.target.value || 0))} /></label>
          </div>
          <div className="rounded-xl bg-primary/5 border p-6 text-center">
            <p className="text-sm text-muted-foreground">{te("result")}</p>
            <p className="text-3xl font-bold">{out}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
