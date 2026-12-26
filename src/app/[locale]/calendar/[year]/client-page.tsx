"use client";

import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { isToday } from "date-fns";

const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarYearClient() {
  const params = useParams();
  const year = parseInt(params.year as string) || new Date().getFullYear();
  const commonT = useTranslations("common");

  const months = useMemo(() => Array.from({ length: 12 }, (_, i) => i), []);

  const getDaysInMonth = (year: number, month: number) => {
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const startPad = new Date(Date.UTC(year, month, 1)).getUTCDay();
    const days = Array.from({ length: daysInMonth }, (_, i) => new Date(Date.UTC(year, month, i + 1)));
    return { days, startPad };
  };

  return (
    <ErrorBoundary type="calendar">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: commonT("nav.calendar"), href: "/calendar" },
          { label: `${year}` },
        ]}
        className="mb-6"
      />

      <div className="flex items-center justify-between mb-8">
        <div className="flex gap-2">
          <Link href={`/calendar/${year - 1}`}>
            <Badge variant="outline" className="cursor-pointer hover:bg-accent">
              {year - 1}
            </Badge>
          </Link>
          <Link href={`/calendar/${year + 1}`}>
            <Badge variant="outline" className="cursor-pointer hover:bg-accent">
              {year + 1}
            </Badge>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {months.map((monthIdx) => {
          const { days, startPad } = getDaysInMonth(year, monthIdx);
          return (
            <Card key={monthIdx}>
              <CardContent className="p-4">
                <h2 className="text-base font-semibold leading-tight tracking-tight mb-3">{monthNames[monthIdx]} {year}</h2>
                <div className="grid grid-cols-7 gap-0 text-center">
                  {dayNames.map((d) => (
                    <div key={d} className="text-[10px] font-medium text-muted-foreground py-1">
                      {d}
                    </div>
                  ))}
                  {Array.from({ length: startPad }).map((_, i) => (
                    <div key={`pad-${i}`} />
                  ))}
                  {days.map((day) => {
                    const isCurrent = isToday(day);
                    return (
                      <div
                        key={day.toISOString()}
                        className={`text-xs py-1 rounded-full ${
                          isCurrent
                            ? "bg-primary text-primary-foreground font-bold"
                            : "hover:bg-accent"
                        }`}
                      >
                        {day.getUTCDate()}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
    </ErrorBoundary>
  );
}
