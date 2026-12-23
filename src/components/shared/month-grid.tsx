import { cn } from "@/lib/utils";

type Holiday = { date: string; name: string; localName?: string };
export type CalendarEvent = { date: string; title: string };

export type MonthGridProps = {
  year: number;
  month: number; // 0-based
  compact?: boolean;
  locale?: string;
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0=Sun
  weekNumbers?: boolean;
  holidays?: Holiday[];
  events?: CalendarEvent[];
  design?: "minimal" | "professional" | "colorful";
  showHeader?: boolean;
};

function isoDate(year: number, month0: number, day: number) {
  return `${year}-${String(month0 + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function isoWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

function weekdayLabels(locale: string, firstDayOfWeek: number) {
  // 2024-01-07 is a Sunday
  const base = new Date(Date.UTC(2024, 0, 7));
  const labels: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(base);
    d.setUTCDate(base.getUTCDate() + ((firstDayOfWeek + i) % 7));
    labels.push(new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(d));
  }
  return labels;
}

export function MonthGrid({ year, month, compact = false, locale = "en-US", firstDayOfWeek = 0, weekNumbers = false, holidays = [], events = [], design = "professional", showHeader = true }: MonthGridProps) {
  const firstOfMonth = new Date(year, month, 1);
  const startDay = (firstOfMonth.getDay() - firstDayOfWeek + 7) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const isToday = (d: number) => today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;
  const holidayMap = new Map<string, Holiday[]>();
  for (const h of holidays) {
    const key = h.date.slice(0, 10);
    const arr = holidayMap.get(key) || [];
    arr.push(h);
    holidayMap.set(key, arr);
  }
  const eventMap = new Map<string, string[]>();
  for (const e of events) {
    const key = e.date.slice(0, 10);
    const arr = eventMap.get(key) || [];
    arr.push(e.title);
    eventMap.set(key, arr);
  }

  const cells: (number | null)[] = [
    ...Array<null>(startDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const monthName = new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date(year, month, 1));
  const labels = weekdayLabels(locale, firstDayOfWeek);

  const headerCls = design === "minimal" ? "bg-transparent" : design === "colorful" ? "bg-primary/10" : "bg-accent/30";
  const weekdayCls = design === "colorful" ? "bg-primary/5 text-primary" : "bg-accent/20 text-muted-foreground";

  return (
    <div className={cn("rounded-xl border border-border bg-card overflow-hidden print:shadow-none", design === "minimal" && "rounded-md")}> 
      {showHeader && <div className={cn("text-center font-semibold py-3 border-b border-border", headerCls)}>{monthName} {year}</div>}
      <div className={cn("grid border-b border-border", weekNumbers ? "grid-cols-[2rem_repeat(7,1fr)]" : "grid-cols-7")}>
        {weekNumbers && <div className={cn("text-center text-[10px] font-medium py-2", weekdayCls)}>Wk</div>}
        {labels.map((d, i) => (
          <div key={i} className={cn("text-center text-xs font-medium py-2", weekdayCls, compact && "text-[10px] py-1")}>{d}</div>
        ))}
      </div>
      <div>
        {weeks.map((week, wi) => {
          const firstDay = week.find((d) => d !== null);
          const weekDate = firstDay ? new Date(year, month, firstDay) : new Date(year, month, 1 + wi * 7);
          const wk = isoWeekNumber(weekDate);
          return (
            <div key={wi} className={cn("grid", weekNumbers ? "grid-cols-[2rem_repeat(7,1fr)]" : "grid-cols-7")}>
              {weekNumbers && <div className={cn("text-center border-b border-r border-border/50 text-muted-foreground", compact ? "text-[10px] py-1.5" : "py-2.5 text-[11px]")}>{wk}</div>}
              {week.map((day, i) => {
                const iso = day ? isoDate(year, month, day) : "";
                const hs = day ? holidayMap.get(iso) : undefined;
                const evs = day ? eventMap.get(iso) : undefined;
                const isHoliday = Boolean(hs && hs.length > 0);
                const weekend = ((firstDayOfWeek + i) % 7 === 0) || ((firstDayOfWeek + i) % 7 === 6);
                return (
                  <div
                    key={i}
                    title={[...(hs?.map((h) => h.localName || h.name) ?? []), ...(evs ?? [])].join(", ")}
                    className={cn(
                      "min-h-[2.25rem] border-b border-r border-border/50 p-1 text-center",
                      compact ? "text-xs py-1.5 min-h-0" : "py-2 text-sm",
                      !day && "bg-muted/20",
                      day && isToday(day) && "bg-primary text-primary-foreground font-bold",
                      day && !isToday(day) && weekend && design !== "minimal" && "bg-muted/10",
                      day && !isToday(day) && isHoliday && design === "colorful" && "bg-rose-500/10 text-rose-700 dark:text-rose-300",
                      day && !isToday(day) && isHoliday && design !== "colorful" && "font-semibold underline decoration-rose-400/60",
                    )}
                  >
                    <div>{day ?? ""}</div>
                    {day && isHoliday && !compact && <div className="mt-0.5 text-[9px] leading-tight truncate text-rose-600 dark:text-rose-300 print:text-[8px]">{hs![0].localName || hs![0].name}</div>}
                    {day && evs && evs.length > 0 && <div className="mt-0.5 text-[9px] leading-tight truncate text-blue-600 dark:text-blue-300 print:text-[8px]">{evs[0]}</div>}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
