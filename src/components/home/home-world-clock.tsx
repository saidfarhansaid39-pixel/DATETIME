"use client";

import { Link } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import { useLocale } from "next-intl";

type ClockCity = { name: string; slug: string; timezone: string; countryName: string };

export function HomeWorldClock({ cities, label, initialNowMs }: { cities: ClockCity[]; label: string; initialNowMs: number }) {
  const locale = useLocale();
  const [now, setNow] = useState<Date>(() => new Date(initialNowMs));

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-2">
        <h2 className="text-xl font-bold sm:text-3xl">{label}</h2>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((city) => {
          const time = new Intl.DateTimeFormat(locale, { timeZone: city.timezone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now);
          const date = new Intl.DateTimeFormat(locale, { timeZone: city.timezone, weekday: "short", month: "short", day: "numeric" }).format(now);
          return (
            <Link key={city.slug} href={`/time/city/${city.slug}`} className="rounded-2xl border border-border bg-card p-4 hover:border-primary/20 hover:shadow-lg transition-all">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{city.name}</p>
                  <p className="text-xs text-muted-foreground">{city.countryName}</p>
                </div>
                <p className="text-xs text-muted-foreground" suppressHydrationWarning>{date}</p>
              </div>
              <p className="mt-3 text-2xl font-mono font-bold tabular-nums" suppressHydrationWarning>{time}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
