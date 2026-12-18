"use client";

import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const events2026 = [
  { date: "2026-01-01", name: "New Year's Day", type: "public" },
  { date: "2026-02-14", name: "Valentine's Day", type: "observance" },
  { date: "2026-03-08", name: "International Women's Day", type: "observance" },
  { date: "2026-03-20", name: "March Equinox", type: "season" },
  { date: "2026-04-05", name: "Easter Sunday", type: "religious" },
  { date: "2026-05-01", name: "Labor Day", type: "public" },
  { date: "2026-05-10", name: "Mother's Day", type: "observance" },
  { date: "2026-06-21", name: "June Solstice", type: "season" },
  { date: "2026-07-04", name: "Independence Day (US)", type: "public" },
  { date: "2026-09-23", name: "September Equinox", type: "season" },
  { date: "2026-10-31", name: "Halloween", type: "observance" },
  { date: "2026-12-25", name: "Christmas Day", type: "public" },
  { date: "2026-12-31", name: "New Year's Eve", type: "observance" },
];

export default function CalendarEventsClient() {
  const t = useTranslations("calendar");
  const commonT = useTranslations("common");

  const byMonth = useMemo(() => {
    const grouped: Record<string, typeof events2026> = {};
    events2026.forEach((e) => {
      const month = e.date.substring(0, 7);
      if (!grouped[month]) grouped[month] = [];
      grouped[month].push(e);
    });
    return grouped;
  }, []);

  return (
    <ErrorBoundary type="calendar">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: commonT("nav.calendar"), href: "/calendar" },
          { label: t("events") },
        ]}
        className="mb-6"
      />
      <p className="text-lg text-muted-foreground mb-8">Important dates and events in 2026</p>

      <div className="space-y-8">
        {Object.entries(byMonth).map(([month, events]) => {
          const date = new Date(month + "-01");
          return (
            <div key={month}>
              <h2 className="text-xl font-semibold mb-4 capitalize">
                {date.toLocaleString("default", { month: "long", year: "numeric" })}
              </h2>
              <div className="space-y-2">
                {events.map((e) => (
                  <Card key={e.date}>
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-medium text-muted-foreground w-10">
                          {new Date(e.date).getDate()}
                        </span>
                        <span className="font-medium">{e.name}</span>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {e.type}
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
    </ErrorBoundary>
  );
}
