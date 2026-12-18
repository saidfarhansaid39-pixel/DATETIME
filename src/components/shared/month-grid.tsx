import { cn } from "@/lib/utils";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function MonthGrid({ year, month, compact = false }: { year: number; month: number; compact?: boolean }) {
  const startDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const isToday = (d: number) => today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;

  const cells: (number | null)[] = [
    ...Array<null>(startDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const monthName = new Intl.DateTimeFormat("en-US", { month: "long" }).format(new Date(year, month, 1));

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="text-center font-semibold py-3 border-b border-border bg-accent/30">{monthName} {year}</div>
      <div className="grid grid-cols-7 border-b border-border bg-accent/20">
        {weekdays.map((d) => (
          <div key={d} className={cn("text-center text-xs font-medium py-2 text-muted-foreground", compact && "text-[10px] py-1")}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((day, i) => (
          <div
            key={i}
            className={cn(
              "text-center border-b border-r border-border/50",
              compact ? "text-xs py-1.5" : "py-2.5 text-sm",
              !day && "bg-muted/20",
              day && isToday(day) && "bg-primary text-primary-foreground font-bold",
              day && !isToday(day) && "hover:bg-accent/40"
            )}
          >
            {day ?? ""}
          </div>
        ))}
      </div>
    </div>
  );
}
