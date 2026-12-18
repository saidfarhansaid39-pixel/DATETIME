"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { differenceInBusinessDays, addBusinessDays, parse, format } from "date-fns";

export default function DateBusinessDaysClient() {
  const t = useTranslations("date");
  const commonT = useTranslations("common");
  const [startDate, setStartDate] = useState("2026-01-01");
  const [endDate, setEndDate] = useState("2026-12-31");
  const [businessDaysToAdd, setBusinessDaysToAdd] = useState("10");

  const start = parse(startDate, "yyyy-MM-dd", new Date());
  const end = parse(endDate, "yyyy-MM-dd", new Date());

  const businessDays = differenceInBusinessDays(end, start);
  const resultDate = addBusinessDays(start, parseInt(businessDaysToAdd) || 0);

  return (
    <ErrorBoundary type="calculator">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: commonT("nav.date"), href: "/date" },
          { label: t("businessDays") },
        ]}
        className="mb-6"
      />
      <p className="text-lg text-muted-foreground mb-8">{t("businessDaysDesc")}</p>

      <div className="grid sm:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-4 sm:p-8 space-y-6">
            <h2 className="text-lg font-semibold">Count Business Days</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Start Date</label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">End Date</label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>
            <div className="rounded-2xl bg-primary/5 border border-primary/10 p-6 text-center">
              <p className="text-sm text-muted-foreground mb-1">Business Days</p>
              <p className="text-3xl font-bold">{businessDays}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-8 space-y-6">
            <h2 className="text-lg font-semibold">Add Business Days</h2>
            <div className="space-y-2">
              <label className="text-sm font-medium">Start Date</label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Business Days to Add</label>
              <Input
                type="number"
                min="0"
                value={businessDaysToAdd}
                onChange={(e) => setBusinessDaysToAdd(e.target.value)}
              />
            </div>
            <div className="rounded-2xl bg-primary/5 border border-primary/10 p-6 text-center">
              <p className="text-sm text-muted-foreground mb-1">Result Date</p>
              <p className="text-2xl font-bold">{format(resultDate, "MMM d, yyyy")}</p>
              <p className="text-sm text-muted-foreground mt-1">{format(resultDate, "EEEE")}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
    </ErrorBoundary>
  );
}
