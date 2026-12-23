"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { differenceInYears, differenceInMonths, differenceInDays, parse } from "date-fns";

export default function DateAgeCalculatorClient() {
  const t = useTranslations("date");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [birthDate, setBirthDate] = useState("1990-01-01");

  const birth = parse(birthDate, "yyyy-MM-dd", new Date());
  const today = new Date();

  const years = differenceInYears(today, birth);
  const months = differenceInMonths(today, birth);
  const days = differenceInDays(today, birth);

  return (
    <ErrorBoundary type="calculator">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: commonT("nav.date"), href: "/date" },
          { label: t("ageCalculator") },
        ]}
        className="mb-6"
      />
      <p className="text-lg text-muted-foreground mb-8">{t("ageCalculatorDesc")}</p>

      <Card className="max-w-xl">
        <CardContent className="space-y-5 p-4 sm:space-y-6 sm:p-8">
          <div className="space-y-2">
            <label className="text-sm font-medium">{te("birthDate")}</label>
            <Input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              max={today.toISOString().split("T")[0]}
            />
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="min-w-0 rounded-2xl bg-primary/5 border border-primary/10 p-3 text-center sm:p-5">
              <p className="text-2xl font-bold tabular-nums sm:text-4xl">{years}</p>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{te("yearsLabel")}</p>
            </div>
            <div className="min-w-0 rounded-2xl bg-primary/5 border border-primary/10 p-3 text-center sm:p-5">
              <p className="text-2xl font-bold tabular-nums sm:text-4xl">{months % 12}</p>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{te("monthsLabel")}</p>
            </div>
            <div className="min-w-0 rounded-2xl bg-primary/5 border border-primary/10 p-3 text-center sm:p-5">
              <p className="text-2xl font-bold tabular-nums sm:text-4xl">
                {differenceInDays(today, new Date(today.getFullYear(), today.getMonth(), birth.getDate()))}
              </p>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{te("daysLabel")}</p>
            </div>
          </div>

          <div className="break-words text-center text-sm text-muted-foreground">
            Total: {months} months / {days.toLocaleString()} days / {(days * 24).toLocaleString()} hours
          </div>
        </CardContent>
      </Card>
    </div>
    </ErrorBoundary>
  );
}
