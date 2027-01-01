"use client";

import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "@/components/charts/lazy-recharts";

const SYNODIC = 29.530588853;
const J2000 = Date.UTC(2000, 0, 1, 12, 0, 0);
const NEW_MOON_EPOCH = Date.UTC(2000, 0, 6, 18, 14, 0);
const DEG = Math.PI / 180;

// Simplified Meeus lunar distance approximation (mean anomaly terms).
function moonDistance(date: Date): number {
  const days = (date.getTime() - J2000) / 86_400_000;
  const m = (134.96340251 + 13.0649929509 * days) * DEG;
  return 385000.56
    - 20905.355 * Math.cos(m)
    - 3699.111 * Math.cos(2 * m)
    - 295.96 * Math.cos(3 * m)
    - 48.888 * Math.cos(4 * m)
    - 17.191 * Math.cos(5 * m);
}

function phaseInfo(date: Date) {
  const cycles = ((date.getTime() - NEW_MOON_EPOCH) / 86_400_000) / SYNODIC;
  const phase = ((cycles % 1) + 1) % 1;
  const illumination = (1 - Math.cos(2 * Math.PI * phase)) / 2;
  const names = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];
  const name = names[Math.round(phase * 8) % 8];
  return { phase, illumination, name };
}

function extremeInWindow(date: Date, wantPerigee: boolean): Date {
  let best = new Date(date.getTime());
  let bestVal = moonDistance(best);
  for (let i = -20; i <= 20; i++) {
    const candidate = new Date(date.getTime() + i * 86_400_000);
    const val = moonDistance(candidate);
    if (wantPerigee ? val < bestVal : val > bestVal) {
      best = candidate;
      bestVal = val;
    }
  }
  return best;
}

export default function MoonDistanceClient() {
  const t = useTranslations("toolExtras");
  const commonT = useTranslations("common");
  const tAstro = useTranslations("astronomy");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState(() => new Date().toISOString().slice(11, 16));

  const result = useMemo(() => {
    const parsed = new Date(`${date}T${time || "00:00"}:00Z`);
    if (Number.isNaN(parsed.getTime())) return null;
    const km = moonDistance(parsed);
    const miles = km * 0.621371;
    const lightSeconds = km / 299792.458;
    const phase = phaseInfo(parsed);
    const perigee = extremeInWindow(parsed, true);
    const apogee = extremeInWindow(parsed, false);
    const chart = Array.from({ length: 31 }, (_, i) => {
      const d = new Date(parsed.getTime() + (i - 15) * 86_400_000);
      return {
        day: d.toISOString().slice(5, 10),
        km: Math.round(moonDistance(d)),
      };
    });
    return { km, miles, lightSeconds, phase, perigee, apogee, chart };
  }, [date, time]);

  return (
    <ErrorBoundary type="astronomy">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: commonT("nav.astronomy"), href: "/astronomy" }, { label: t("moonDistanceTitle") }]} className="mb-6" />
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("moonDistanceTitle")}</h1>
        <p className="text-lg text-muted-foreground mb-8 max-w-2xl">{t("moonDistanceIntro")}</p>

        <Card className="mb-8">
          <CardContent className="p-5 sm:p-6">
            <div className="flex flex-wrap items-end gap-3">
              <label className="text-sm block">{t("date")}
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1.5" />
              </label>
              <label className="text-sm block">{t("timeUtc")}
                <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="mt-1.5" />
              </label>
              <Button variant="outline" onClick={() => { setDate(new Date().toISOString().slice(0, 10)); setTime(new Date().toISOString().slice(11, 16)); }}>
                {t("now")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {result && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
              <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">{t("distanceFromEarth")}</p><p className="text-2xl font-bold mt-1">{Math.round(result.km).toLocaleString()} km</p><p className="text-sm text-muted-foreground">{Math.round(result.miles).toLocaleString()} mi</p></CardContent></Card>
              <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">{t("lightTravelTime")}</p><p className="text-2xl font-bold mt-1">{result.lightSeconds.toFixed(2)} s</p><p className="text-sm text-muted-foreground">{t("oneWay")}</p></CardContent></Card>
              <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">{t("lunarPhase")}</p><p className="text-xl font-bold mt-1">{result.phase.name}</p><p className="text-sm text-muted-foreground">{Math.round(result.phase.illumination * 100)}% {t("illuminated")}</p></CardContent></Card>
              <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">{t("orbitalPosition")}</p><Badge className="mt-2">{result.km < 380000 ? t("nearPerigee") : result.km > 400000 ? t("nearApogee") : t("betweenExtremes")}</Badge></CardContent></Card>
            </div>

            <Card className="mb-8">
              <CardContent className="p-5 sm:p-6">
                <CardTitle className="text-lg mb-4">{t("distanceOver31Days")}</CardTitle>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={result.chart}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" tick={{ fontSize: 10 }} minTickGap={20} />
                    <YAxis domain={["dataMin - 1000", "dataMax + 1000"]} tick={{ fontSize: 10 }} tickFormatter={(v: number) => `${Math.round(v / 1000)}k`} />
                    <Tooltip formatter={(v: unknown) => [`${Number(v).toLocaleString()} km`, "Distance"]} />
                    <Line type="monotone" dataKey="km" stroke="#6366f1" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2 mb-8">
              <Card><CardContent className="p-5"><p className="text-sm font-semibold">{t("nearestPerigee")}</p><p className="text-lg mt-1">{result.perigee.toISOString().slice(0, 16).replace("T", " ")} UTC</p><p className="text-sm text-muted-foreground">{Math.round(moonDistance(result.perigee)).toLocaleString()} km</p></CardContent></Card>
              <Card><CardContent className="p-5"><p className="text-sm font-semibold">{t("nearestApogee")}</p><p className="text-lg mt-1">{result.apogee.toISOString().slice(0, 16).replace("T", " ")} UTC</p><p className="text-sm text-muted-foreground">{Math.round(moonDistance(result.apogee)).toLocaleString()} km</p></CardContent></Card>
            </div>
          </>
        )}

        <Card>
          <CardContent className="p-5 sm:p-6">
            <CardTitle className="text-lg mb-2">{t("aboutCalculation")}</CardTitle>
            <p className="text-sm text-muted-foreground leading-relaxed">{t("moonDistanceAbout")}</p>
            <div className="flex flex-wrap gap-2 mt-4">
              <Link href="/astronomy/moon-phase" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent">{t("moonPhase")} →</Link>
              <Link href="/astronomy/night-sky" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent">{tAstro("nightSky")} →</Link>
              <Link href="/astronomy" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent">{commonT("nav.astronomy")} →</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </ErrorBoundary>
  );
}
