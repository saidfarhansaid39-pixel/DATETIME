"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { differenceInDays, differenceInMonths, differenceInYears, addDays, parse } from "date-fns";

export default function DateDurationCalculatorClient() {
  const t = useTranslations("date");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [startDate, setStartDate] = useState("2024-01-01");
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);

  const start = parse(startDate, "yyyy-MM-dd", new Date());
  const end = parse(endDate, "yyyy-MM-dd", new Date());

  const years = differenceInYears(end, start);
  const months = differenceInMonths(end, start);
  const days = differenceInDays(end, start);
  const weeks = Math.floor(days / 7);
  const hours = days * 24;
  const minutes = hours * 60;

  return (
    <ErrorBoundary type="calculator">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: commonT("nav.date"), href: "/date" },
          { label: t("durationCalculator") },
        ]}
        className="mb-6"
      />
      <p className="text-lg text-muted-foreground mb-8">{t("durationCalculatorDesc")}</p>

      <Card className="max-w-xl">
        <CardContent className="space-y-5 p-4 sm:space-y-6 sm:p-8">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{te("startDate")}</label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{te("endDate")}</label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>

          {days >= 0 && (
            <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:grid-cols-3">
              <div className="min-w-0 rounded-xl bg-primary/5 border border-primary/10 p-3 text-center sm:p-4">
                <p className="break-words text-xl font-bold tabular-nums sm:text-2xl">{years}</p>
                <p className="text-xs text-muted-foreground">{te("yearsLabel")}</p>
              </div>
              <div className="min-w-0 rounded-xl bg-primary/5 border border-primary/10 p-3 text-center sm:p-4">
                <p className="break-words text-xl font-bold tabular-nums sm:text-2xl">{months}</p>
                <p className="text-xs text-muted-foreground">{te("monthsLabel")}</p>
              </div>
              <div className="min-w-0 rounded-xl bg-primary/5 border border-primary/10 p-3 text-center sm:p-4">
                <p className="break-words text-xl font-bold tabular-nums sm:text-2xl">{days}</p>
                <p className="text-xs text-muted-foreground">{commonT("days")}</p>
              </div>
              <div className="min-w-0 rounded-xl bg-muted p-3 text-center sm:p-4">
                <p className="break-words text-xl font-bold tabular-nums sm:text-2xl">{weeks}</p>
                <p className="text-xs text-muted-foreground">{te("weeksLabel")}</p>
              </div>
              <div className="min-w-0 rounded-xl bg-muted p-3 text-center sm:p-4">
                <p className="break-words text-xl font-bold tabular-nums sm:text-2xl">{hours.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">{te("hoursLabel")}</p>
              </div>
              <div className="min-w-0 rounded-xl bg-muted p-3 text-center sm:p-4">
                <p className="break-words text-xl font-bold tabular-nums sm:text-2xl">{minutes.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">{te("minutesLabel")}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
    </ErrorBoundary>
  );
}
