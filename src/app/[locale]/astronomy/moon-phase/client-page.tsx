"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "@/components/charts/lazy-recharts";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { calculateMoonPhase } from "@/lib/astronomy";

export default function AstronomyMoonPhaseClient() {
  const t = useTranslations("astronomy");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const locale = useLocale();
  const [today, setToday] = useState(() => new Date(Date.UTC(2026, 0, 1, 12, 0, 0)));
  useEffect(() => { setToday(new Date()); }, []);
  const moon = useMemo(() => calculateMoonPhase(today), [today]);

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      return { date: d, moon: calculateMoonPhase(d) };
    });
  }, [today]);

  const moonChartData = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const phase = calculateMoonPhase(d);
      return { day: i, illumination: Math.round(phase.illumination), phase: phase.phase, icon: phase.icon };
    });
  }, [today]);

  return (
    <ErrorBoundary type="astronomy">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.astronomy"), href: "/astronomy" }, { label: t("moonPhase") }]} className="mb-6" />
      <p className="text-lg text-muted-foreground mb-8">{te("trackLunarPhases")}</p>

      <Card className="mb-8">
        <CardContent className="p-5 text-center sm:p-8">
          <p className="mb-4 text-5xl sm:text-6xl">{moon.icon}</p>
          <p className="mb-2 text-xl font-bold sm:text-2xl">{moon.phase}</p>
          <p className="text-sm text-muted-foreground sm:text-base">{te("moonAge")}: {moon.age} ? {te("illumination")}: {moon.illumination}%</p>
        </CardContent>
      </Card>

      <Card className="mb-8">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-xl font-semibold mb-4">{te("illuminationCycle")}</h2>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={moonChartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} label={{ value: te("dayOfCycle"), position: "insideBottom", offset: -5 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} label={{ value: te("illuminationPercent"), angle: -90, position: "insideLeft" }} />
              <Tooltip content={({ active, payload }: { active?: boolean; payload?: Array<{ payload: { day: number; illumination: number; icon: string; phase: string } }> }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div className="rounded-lg border bg-background p-2 shadow-sm text-xs">
                    <p>Day {d.day}: {d.illumination}%</p>
                    <p>{d.icon} {d.phase}</p>
                  </div>
                );
              }} />
              <ReferenceLine x={0} stroke="red" strokeDasharray="3 3" label={te("today")} />
              <Area type="monotone" dataKey="illumination" stroke="#6b21a8" strokeWidth={2} fill="#6b21a8" fillOpacity={0.1} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {weekDays.map(({ date, moon: m }) => (
          <div key={date.toISOString()} className="min-w-0 rounded-xl bg-muted/50 p-1.5 text-center sm:p-3">
            <p className="text-[10px] text-muted-foreground sm:text-xs">{date.toLocaleDateString(locale, { weekday: "short" })}</p>
            <p className="my-1 text-base sm:text-2xl">{m.icon}</p>
            <p className="text-[10px] sm:text-xs">{date.getDate()}</p>
          </div>
        ))}
      </div>
    </div>
    </ErrorBoundary>
  );
}
