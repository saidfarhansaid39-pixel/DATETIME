"use client";

import { useState, useEffect } from "react";

export function LiveClock({ timezone, className = "" }: { timezone: string; className?: string }) {
  const [time, setTime] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      try {
        setTime(
          now.toLocaleTimeString("en-US", { timeZone: timezone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true })
        );
        setDate(
          now.toLocaleDateString("en-US", { timeZone: timezone, weekday: "long", year: "numeric", month: "long", day: "numeric" })
        );
      } catch {
        setTime(now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true }));
        setDate(now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }));
      }
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [timezone]);

  return (
    <div className={className}>
      <p className="text-5xl sm:text-6xl font-bold tabular-nums tracking-tight mb-2">{time || "--:--:--"}</p>
      <p className="text-base text-muted-foreground">{date}</p>
    </div>
  );
}

export function LiveMinuteClock({ timezone }: { timezone: string }) {
  const [time, setTime] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      try {
        setTime(
          now.toLocaleTimeString("en-US", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hour12: true })
        );
        setDate(
          now.toLocaleDateString("en-US", { timeZone: timezone, weekday: "long", year: "numeric", month: "long", day: "numeric" })
        );
      } catch {
        setTime(now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }));
        setDate(now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }));
      }
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, [timezone]);

  return (
    <div>
      <p className="text-4xl sm:text-5xl font-bold tabular-nums tracking-tight mb-2">{time || "--:--"}</p>
      <p className="text-base text-muted-foreground">{date}</p>
      <p className="text-xs text-muted-foreground mt-2">{timezone}</p>
    </div>
  );
}
