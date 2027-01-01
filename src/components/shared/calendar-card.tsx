"use client";

import { useMemo } from "react";
import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function CalendarCard() {
  const te = useTranslations("toolExtras");
  const locale = useLocale();
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const first = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = now.toLocaleString(locale, { month: "long", year: "numeric" });
  const dayNames = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: "short" }).format(new Date(Date.UTC(2024, 0, 7 + i))));

  return (
    <Card className="mb-6">
      <CardContent className="p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold sm:text-lg">📅 {monthName}</h2>
          <Button variant="link" size="sm" className="px-0 sm:px-3" asChild><Link href={`/calendar/${year}`}>{te("fullCalendar")} →</Link></Button>
        </div>
        <div className="grid grid-cols-7 gap-0 text-center text-xs">
          {dayNames.map((d) => (
            <div key={d} className="text-muted-foreground py-1 font-medium">{d}</div>
          ))}
          {Array.from({ length: first }).map((_, i) => (<div key={`pad-${i}`} />))}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const isToday = day === now.getDate();
            return (
              <div key={day} className={`py-1 rounded-full ${isToday ? "bg-primary text-primary-foreground font-bold" : "hover:bg-accent"}`}>
                {day}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
