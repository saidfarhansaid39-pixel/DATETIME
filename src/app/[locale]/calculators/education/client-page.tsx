"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function CalculatorsEducationClient() {
  const t = useTranslations("calculators");
  const commonT = useTranslations("common");
  const [grades, setGrades] = useState("85, 90, 78, 92, 88");

  const gradesArray = grades.split(",").map((g) => parseFloat(g.trim())).filter((n) => !isNaN(n));
  const average = gradesArray.length > 0 ? gradesArray.reduce((a, b) => a + b, 0) / gradesArray.length : 0;
  const total = gradesArray.reduce((a, b) => a + b, 0);
  const letter = average >= 90 ? "A" : average >= 80 ? "B" : average >= 70 ? "C" : average >= 60 ? "D" : "F";

  return (
    <ErrorBoundary type="calculator">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.calculators"), href: "/calculators" }, { label: t("education") }]} className="mb-6" />
      <p className="text-lg text-muted-foreground mb-8">Grade and GPA calculators</p>
      <Card>
        <CardContent className="space-y-5 p-4 sm:space-y-6 sm:p-8">
          <h2 className="text-lg font-semibold">Grade Calculator</h2>
          <div className="space-y-2">
            <label className="text-sm font-medium">Grades (comma-separated)</label>
            <Input value={grades} onChange={(e) => setGrades(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-3 sm:gap-4">
            <div className="min-w-0 rounded-xl bg-primary/5 p-3 text-center sm:p-4">
              <p className="text-xs text-muted-foreground sm:text-sm">Average</p>
              <p className="break-words text-xl font-bold tabular-nums sm:text-2xl">{average.toFixed(1)}%</p>
            </div>
            <div className="min-w-0 rounded-xl bg-primary/5 p-3 text-center sm:p-4">
              <p className="text-xs text-muted-foreground sm:text-sm">Letter Grade</p>
              <p className="text-xl font-bold sm:text-2xl">{letter}</p>
            </div>
            <div className="min-w-0 rounded-xl bg-primary/5 p-3 text-center sm:p-4">
              <p className="text-xs text-muted-foreground sm:text-sm">Total</p>
              <p className="break-words text-xl font-bold tabular-nums sm:text-2xl">{total.toFixed(0)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
    </ErrorBoundary>
  );
}
