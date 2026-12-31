"use client";

import { useEffect, useState } from "react";
import { formatClockParts } from "@/lib/clock-format";

function useClock(timezone: string, withSeconds: boolean, intervalMs: number, initialTime: string, initialDate: string) {
  const [time, setTime] = useState(initialTime);
  const [date, setDate] = useState(initialDate);

  useEffect(() => {
    const update = () => {
      const parts = formatClockParts(timezone, new Date(), withSeconds);
      setTime(parts.time);
      setDate(parts.date);
    };
    update();
    const interval = setInterval(update, intervalMs);
    return () => clearInterval(interval);
  }, [timezone, withSeconds, intervalMs]);

  return { time, date };
}

export function LiveClockClient({
  timezone,
  className = "",
  initialTime,
  initialDate,
}: {
  timezone: string;
  className?: string;
  initialTime: string;
  initialDate: string;
}) {
  const { time, date } = useClock(timezone, true, 1000, initialTime, initialDate);

  return (
    <div className={className}>
      <p className="text-5xl sm:text-6xl font-bold tabular-nums tracking-tight mb-2" suppressHydrationWarning>{time}</p>
      <p className="text-base text-muted-foreground" suppressHydrationWarning>{date}</p>
    </div>
  );
}

export function LiveMinuteClockClient({
  timezone,
  initialTime,
  initialDate,
}: {
  timezone: string;
  initialTime: string;
  initialDate: string;
}) {
  const { time, date } = useClock(timezone, false, 60000, initialTime, initialDate);

  return (
    <div>
      <p className="text-4xl sm:text-5xl font-bold tabular-nums tracking-tight mb-2" suppressHydrationWarning>{time}</p>
      <p className="text-base text-muted-foreground" suppressHydrationWarning>{date}</p>
      <p className="text-xs text-muted-foreground mt-2">{timezone}</p>
    </div>
  );
}
