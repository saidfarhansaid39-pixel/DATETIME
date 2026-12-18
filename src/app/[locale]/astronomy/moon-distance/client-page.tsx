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
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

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
  const t = useTranslations("common");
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
        <Breadcrumbs items={[{ label: t("nav.astronomy"), href: "/astronomy" }, { label: "Moon Distance" }]} className="mb-6" />
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">Moon Distance Calculator</h1>
        <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
          How far is the Moon from Earth? Enter any date and time (UTC) to see the approximate distance,
          lunar phase, and the nearest perigee and apogee.
        </p>

        <Card className="mb-8">
          <CardContent className="p-5 sm:p-6">
            <div className="flex flex-wrap items-end gap-3">
              <label className="text-sm block">Date
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1.5" />
              </label>
              <label className="text-sm block">Time (UTC)
                <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="mt-1.5" />
              </label>
              <Button variant="outline" onClick={() => { setDate(new Date().toISOString().slice(0, 10)); setTime(new Date().toISOString().slice(11, 16)); }}>
                Now
              </Button>
            </div>
          </CardContent>
        </Card>

        {result && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
              <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Distance from Earth</p><p className="text-2xl font-bold mt-1">{Math.round(result.km).toLocaleString()} km</p><p className="text-sm text-muted-foreground">{Math.round(result.miles).toLocaleString()} mi</p></CardContent></Card>
              <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Light travel time</p><p className="text-2xl font-bold mt-1">{result.lightSeconds.toFixed(2)} s</p><p className="text-sm text-muted-foreground">one way</p></CardContent></Card>
              <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Lunar phase</p><p className="text-xl font-bold mt-1">{result.phase.name}</p><p className="text-sm text-muted-foreground">{Math.round(result.phase.illumination * 100)}% illuminated</p></CardContent></Card>
              <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Orbital position</p><Badge className="mt-2">{result.km < 380000 ? "Near perigee" : result.km > 400000 ? "Near apogee" : "Between extremes"}</Badge></CardContent></Card>
            </div>

            <Card className="mb-8">
              <CardContent className="p-5 sm:p-6">
                <CardTitle className="text-lg mb-4">Distance over 31 days</CardTitle>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={result.chart}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" tick={{ fontSize: 10 }} minTickGap={20} />
                    <YAxis domain={["dataMin - 1000", "dataMax + 1000"]} tick={{ fontSize: 10 }} tickFormatter={(v: number) => `${Math.round(v / 1000)}k`} />
                    <Tooltip formatter={(v) => [`${Number(v).toLocaleString()} km`, "Distance"]} />
                    <Line type="monotone" dataKey="km" stroke="#6366f1" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2 mb-8">
              <Card><CardContent className="p-5"><p className="text-sm font-semibold">Nearest perigee (closest)</p><p className="text-lg mt-1">{result.perigee.toISOString().slice(0, 16).replace("T", " ")} UTC</p><p className="text-sm text-muted-foreground">{Math.round(moonDistance(result.perigee)).toLocaleString()} km</p></CardContent></Card>
              <Card><CardContent className="p-5"><p className="text-sm font-semibold">Nearest apogee (farthest)</p><p className="text-lg mt-1">{result.apogee.toISOString().slice(0, 16).replace("T", " ")} UTC</p><p className="text-sm text-muted-foreground">{Math.round(moonDistance(result.apogee)).toLocaleString()} km</p></CardContent></Card>
            </div>
          </>
        )}

        <Card>
          <CardContent className="p-5 sm:p-6">
            <CardTitle className="text-lg mb-2">About this calculation</CardTitle>
            <p className="text-sm text-muted-foreground leading-relaxed">
              The Moon travels around Earth on an elliptical orbit, so its distance changes from about 356,500 km
              at perigee to about 406,700 km at apogee. This tool uses a simplified mean-anomaly approximation,
              which is accurate to within roughly a few hundred kilometres — useful for planning, not for spacecraft navigation.
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              <Link href="/astronomy/moon-phase" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent">Moon phase →</Link>
              <Link href="/astronomy/night-sky" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent">Night sky →</Link>
              <Link href="/astronomy" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent">Astronomy →</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </ErrorBoundary>
  );
}
