"use client";
import { useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { MonthGrid } from "@/components/shared/month-grid";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Client() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [view, setView] = useState<"year" | "month">("year");
  const [month, setMonth] = useState(new Date().getMonth());

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Calendar", href: "/calendar" }, { label: "Printable Calendar" }]} className="mb-6" />
      <div className="no-print flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">Printable Calendar</h1>
          <p className="text-muted-foreground">Print a clean calendar for any year or month.</p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm block">Year<Input type="number" min={1} max={9999} value={year} onChange={(e) => setYear(Number(e.target.value) || new Date().getFullYear())} className="w-28" /></label>
          {view === "month" && (
            <label className="text-sm block">Month
              <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="mt-1.5 block rounded-lg border border-border bg-background px-3 py-2 text-sm">
                {Array.from({ length: 12 }, (_, i) => <option key={i} value={i}>{new Intl.DateTimeFormat("en-US", { month: "long" }).format(new Date(2020, i, 1))}</option>)}
              </select>
            </label>
          )}
          <div className="flex gap-2">
            <Button variant={view === "year" ? "default" : "outline"} onClick={() => setView("year")}>Year</Button>
            <Button variant={view === "month" ? "default" : "outline"} onClick={() => setView("month")}>Month</Button>
          </div>
          <Button onClick={() => window.print()}>Print</Button>
        </div>
      </div>
      <Card>
        <CardContent className="p-4 sm:p-6">
          <h2 className="print-only text-2xl font-bold text-center mb-6">{year} Calendar</h2>
          {view === "year" ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 12 }, (_, i) => <MonthGrid key={i} year={year} month={i} compact />)}
            </div>
          ) : (
            <MonthGrid year={year} month={month} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
