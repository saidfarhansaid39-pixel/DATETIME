"use client";

import { Link } from "@/i18n/navigation";
import { useEffect, useMemo, useState } from "react";

type Props = {
  locale: string;
  labels: {
    fullYear: string;
    monthly: string;
    printable: string;
    holidays: string;
  };
};

function monthMatrix(year: number, month: number) {
  const first = new Date(Date.UTC(year, month, 1));
  const startPad = (first.getUTCDay() + 6) % 7; // Monday start
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: Array<{ day: number; inMonth: boolean; iso: string }> = [];
  const prevDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
  for (let i = startPad - 1; i >= 0; i--) {
    const day = prevDays - i;
    const d = new Date(Date.UTC(year, month - 1, day));
    cells.push({ day, inMonth: false, iso: d.toISOString().slice(0, 10) });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(Date.UTC(year, month, day));
    cells.push({ day, inMonth: true, iso: d.toISOString().slice(0, 10) });
  }
  while (cells.length % 7 !== 0 || cells.length < 42) {
    const day = cells.length - (startPad + daysInMonth) + 1;
    const d = new Date(Date.UTC(year, month + 1, day));
    cells.push({ day: d.getUTCDate(), inMonth: false, iso: d.toISOString().slice(0, 10) });
  }
  return cells.slice(0, 42);
}

export function HomeMiniCalendar({ locale, labels }: Props) {
  const [mounted, setMounted] = useState(false);
  const [cursor, setCursor] = useState({ year: 2026, month: 0 });

  useEffect(() => {
    // Sync to the browser's current month after hydration to avoid SSR/client mismatch.
    const id = window.setTimeout(() => {
      const d = new Date();
      setCursor({ year: d.getFullYear(), month: d.getMonth() });
      setMounted(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const todayIso = useMemo(() => {
    if (!mounted) return "";
    return new Date().toISOString().slice(0, 10);
  }, [mounted]);

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(
      new Date(Date.UTC(cursor.year, cursor.month, 1))
    );
  }, [locale, cursor.year, cursor.month]);

  const weekdays = useMemo(() => {
    const base = new Date(Date.UTC(2024, 0, 1)); // Monday
    return Array.from({ length: 7 }, (_, i) =>
      new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(
        new Date(base.getTime() + i * 86400000)
      )
    );
  }, [locale]);

  const cells = useMemo(() => monthMatrix(cursor.year, cursor.month), [cursor.year, cursor.month]);

  const moveMonth = (delta: number) => {
    setCursor((c) => {
      const d = new Date(Date.UTC(c.year, c.month + delta, 1));
      return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
    });
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className="text-lg font-semibold">{monthLabel}</h3>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => moveMonth(-1)}
            className="h-9 w-9 rounded-lg border border-border hover:bg-accent"
            aria-label="Previous month"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => moveMonth(1)}
            className="h-9 w-9 rounded-lg border border-border hover:bg-accent"
            aria-label="Next month"
          >
            ›
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground mb-2">
        {weekdays.map((d, i) => (
          <div key={i} className="py-1">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {cells.map((cell, i) => {
          const isToday = mounted && cell.iso === todayIso;
          return (
            <div
              key={i}
              className={`py-1.5 rounded-md ${cell.inMonth ? "text-foreground" : "text-muted-foreground/40"} ${isToday ? "bg-primary text-primary-foreground font-semibold" : ""}`}
              aria-current={isToday ? "date" : undefined}
            >
              {cell.day}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-3 gap-y-2 text-sm">
        <Link href={`/calendar/${cursor.year}`} className="text-primary hover:underline underline-offset-4">
          {labels.fullYear}
        </Link>
        <Link href="/calendar/monthly" className="text-muted-foreground hover:text-foreground">
          {labels.monthly}
        </Link>
        <Link href="/calendar/printable" className="text-muted-foreground hover:text-foreground">
          {labels.printable}
        </Link>
        <Link href="/holidays" className="text-muted-foreground hover:text-foreground">
          {labels.holidays}
        </Link>
      </div>
    </div>
  );
}
