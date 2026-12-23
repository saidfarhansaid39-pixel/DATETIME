"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function BMICalculator() {
  const te = useTranslations("toolExtras");
  const [weight, setWeight] = useState("70");
  const [height, setHeight] = useState("175");
  const [unit, setUnit] = useState("metric");
  const w = parseFloat(weight) || 0;
  const h = parseFloat(height) || 0;
  const bmi = unit === "metric" ? w / Math.pow(h / 100, 2) : (w * 703) / Math.pow(h, 2);
  const category = bmi < 18.5 ? te("underweight") : bmi < 25 ? te("normal") : bmi < 30 ? te("overweight") : te("obese");

  return (
    <div className="space-y-4">
      <Select value={unit} onValueChange={setUnit}>
        <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="metric">{te("metricKgCm")}</SelectItem>
          <SelectItem value="imperial">{te("imperialLbIn")}</SelectItem>
        </SelectContent>
      </Select>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">{te("weight")} ({unit === "metric" ? "kg" : "lb"})</label>
          <Input type="number" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">{te("height")} ({unit === "metric" ? "cm" : "in"})</label>
          <Input type="number" step="0.1" value={height} onChange={(e) => setHeight(e.target.value)} />
        </div>
      </div>
      <div className="rounded-2xl bg-primary/5 border border-primary/10 p-6 text-center">
        <p className="text-sm text-muted-foreground">{te("yourBmi")}</p>
        <p className="text-4xl font-bold">{isFinite(bmi) ? bmi.toFixed(1) : "—"}</p>
        <p className="text-sm mt-1 font-medium">{isFinite(bmi) ? category : ""}</p>
      </div>
    </div>
  );
}

export default function CalculatorsHealthClient() {
  const t = useTranslations("calculators");
  const commonT = useTranslations("common");

  return (
    <ErrorBoundary type="calculator">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.calculators"), href: "/calculators" }, { label: t("health") }]} className="mb-6" />
      <p className="text-lg text-muted-foreground mb-8">{t("healthDesc")}</p>
      <Card>
        <CardContent className="p-4 sm:p-8">
          <Tabs defaultValue="bmi">
            <TabsList className="mb-6">
              <TabsTrigger value="bmi">{t("bmiCalculator")}</TabsTrigger>
            </TabsList>
            <TabsContent value="bmi"><BMICalculator /></TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
    </ErrorBoundary>
  );
}
