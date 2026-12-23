"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function CalculatorsMathClient() {
  const t = useTranslations("calculators");
  const te = useTranslations("toolExtras");
  const commonT = useTranslations("common");
  const [value, setValue] = useState("100");
  const [percent, setPercent] = useState("15");
  const v = parseFloat(value) || 0;
  const p = parseFloat(percent) || 0;

  return (
    <ErrorBoundary type="calculator">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.calculators"), href: "/calculators" }, { label: t("math") }]} className="mb-6" />
      <p className="text-lg text-muted-foreground mb-8">{t("mathDesc")}</p>
      <Card>
        <CardContent className="p-4 sm:p-8 space-y-6">
          <h2 className="text-lg font-semibold">{te("percentageCalculator")}</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{te("value")}</label>
              <Input type="number" step="any" value={value} onChange={(e) => setValue(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{te("percentage")}</label>
              <Input type="number" step="any" value={percent} onChange={(e) => setPercent(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-primary/5 p-4 text-center">
              <p className="text-sm text-muted-foreground">{p}% of {v}</p>
              <p className="text-2xl font-bold">{(v * p / 100).toFixed(2)}</p>
            </div>
            <div className="rounded-xl bg-primary/5 p-4 text-center">
              <p className="text-sm text-muted-foreground">{v} + {p}%</p>
              <p className="text-2xl font-bold">{(v * (1 + p / 100)).toFixed(2)}</p>
            </div>
            <div className="rounded-xl bg-muted p-4 text-center">
              <p className="text-sm text-muted-foreground">{v} - {p}%</p>
              <p className="text-2xl font-bold">{(v * (1 - p / 100)).toFixed(2)}</p>
            </div>
            <div className="rounded-xl bg-muted p-4 text-center">
              <p className="text-sm text-muted-foreground">{v} ÷ {p}%</p>
              <p className="text-2xl font-bold">{p > 0 ? (v / p * 100).toFixed(2) : "—"}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
    </ErrorBoundary>
  );
}
