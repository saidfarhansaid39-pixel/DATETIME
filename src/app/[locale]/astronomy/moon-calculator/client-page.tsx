"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cities } from "@/lib/data";
import { calculateMoonPhase, getMajorMoonPhases, type MajorMoonPhaseName } from "@/lib/astronomy";
import { calculateMoonTimesUTC } from "@/lib/lunar-position";
import { formatDateInZone, formatTimeInZone } from "@/lib/time-utils";

const sortedCities = [...cities].sort((a, b) => a.name.localeCompare(b.name));
const PHASE_ORDER = [
  "New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous",
  "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent",
];
const PHASE_KEYS = [
  "moonPhaseNew", "moonPhaseWaxingCrescent", "moonPhaseFirstQuarter", "moonPhaseWaxingGibbous",
  "moonPhaseFull", "moonPhaseWaningGibbous", "moonPhaseLastQuarter", "moonPhaseWaningCrescent",
];
const MAJOR_PHASE_KEYS: Record<MajorMoonPhaseName, string> = {
  "New Moon": "moonPhaseNew",
  "First Quarter": "moonPhaseFirstQuarter",
  "Full Moon": "moonPhaseFull",
  "Last Quarter": "moonPhaseLastQuarter",
};

export default function MoonCalculatorClient() {
  const te = useTranslations("toolExtras");
  const commonT = useTranslations("common");
  const [selectedCity, setSelectedCity] = useState("new-york");
  const [dateStr, setDateStr] = useState("2026-06-21");

  const city = useMemo(() => cities.find((c) => c.slug === selectedCity) ?? cities[0], [selectedCity]);
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = useMemo(() => new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1, 12)), [y, m, d]);
  const tz = city.timezone;

  const phase = useMemo(() => calculateMoonPhase(date), [date]);
  const phaseLabel = useMemo(() => {
    const idx = PHASE_ORDER.indexOf(phase.phase);
    return idx >= 0 ? te(PHASE_KEYS[idx]) : phase.phase;
  }, [phase.phase, te]);

  const moonTimes = useMemo(
    () => calculateMoonTimesUTC(city.lat, city.lng, date),
    [city.lat, city.lng, date]
  );
  const at = (value: Date | null) => (value ? formatTimeInZone(value, tz, { showSeconds: false }) : "—");

  const majorPhases = useMemo(() => getMajorMoonPhases(y), [y]);
  const calendar = useMemo(() => {
    const start = Date.UTC(y, m - 1, d, 12);
    return Array.from({ length: 30 }, (_, i) => {
      const day = new Date(start + i * 86400000);
      const p = calculateMoonPhase(day);
      const idx = PHASE_ORDER.indexOf(p.phase);
      return {
        date: day,
        icon: p.icon,
        label: idx >= 0 ? PHASE_KEYS[idx] : p.phase,
        illumination: p.illumination,
      };
    });
  }, [y, m, d]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: commonT("nav.home"), href: "/" },
          { label: commonT("nav.astronomy"), href: "/astronomy" },
          { label: te("moonCalTitle") },
        ]}
        className="mb-6"
      />
      <h1 className="text-3xl sm:text-4xl font-bold mb-3">{te("moonCalTitle")}</h1>
      <p className="text-lg text-muted-foreground mb-8 max-w-3xl">{te("moonCalDesc")}</p>

      <Card className="mb-8">
        <CardContent className="p-4 sm:p-6 grid gap-4 sm:grid-cols-2 max-w-2xl">
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="moon-city">{te("sunCalCity")}</label>
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger id="moon-city"><SelectValue /></SelectTrigger>
              <SelectContent>
                {sortedCities.map((c) => (
                  <SelectItem key={c.slug} value={c.slug}>{c.name}, {c.countryName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {city.lat.toFixed(4)}°, {city.lng.toFixed(4)}° · {city.timezone}
            </p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="moon-date">{te("sunCalDate")}</label>
            <Input id="moon-date" type="date" value={dateStr} onChange={(e) => setDateStr(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">{te("moonCalPhase")}</p>
            <p className="text-4xl my-2" aria-hidden="true">{phase.icon}</p>
            <p className="text-lg font-bold">{phaseLabel}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">{te("moonCalIllumination")}</p>
            <p className="text-3xl font-bold mt-2">{phase.illumination}%</p>
            <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-primary rounded-full" style={{ width: `${phase.illumination}%` }} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">{te("moonCalAge")}</p>
            <p className="text-3xl font-bold mt-2">{phase.age} <span className="text-base font-normal">d</span></p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 space-y-2 text-sm">
            <p className="text-xs text-muted-foreground">{tz}</p>
            <p className="flex justify-between gap-2"><span>{te("moonCalMoonrise")}</span><strong className="font-mono" dir="ltr">{at(moonTimes.moonrise)}</strong></p>
            <p className="flex justify-between gap-2"><span>{te("moonCalMoonset")}</span><strong className="font-mono" dir="ltr">{at(moonTimes.moonset)}</strong></p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-4">{te("moonCalMajorPhases")} — {y}</h2>
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left sticky top-0">
                  <tr>
                    <th className="p-2 font-medium">{te("sunCalDate")}</th>
                    <th className="p-2 font-medium">{te("moonCalPhase")}</th>
                    <th className="p-2 font-medium">{te("sunCalTime")}</th>
                  </tr>
                </thead>
                <tbody>
                  {majorPhases.map((event) => (
                    <tr key={`${event.date.toISOString()}-${event.phase}`} className="border-t border-border">
                      <td className="p-2 whitespace-nowrap">{formatDateInZone(event.date, tz, { weekday: false })}</td>
                      <td className="p-2">
                        <span aria-hidden="true" className="mr-1.5">
                          {event.phase === "Full Moon" ? "🌕" : event.phase === "New Moon" ? "🌑" : event.phase === "First Quarter" ? "🌓" : "🌗"}
                        </span>
                        {te(MAJOR_PHASE_KEYS[event.phase])}
                      </td>
                      <td className="p-2 font-mono whitespace-nowrap" dir="ltr">{formatTimeInZone(event.date, tz, { showSeconds: false })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-4">{te("moonCalMonthly")} — 30 {te("sunCalDay")}s</h2>
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left sticky top-0">
                  <tr>
                    <th className="p-2 font-medium">{te("sunCalDate")}</th>
                    <th className="p-2 font-medium">{te("moonCalPhase")}</th>
                    <th className="p-2 font-medium text-right">{te("moonCalIllumination")}</th>
                  </tr>
                </thead>
                <tbody>
                  {calendar.map((row) => (
                    <tr key={row.date.toISOString()} className="border-t border-border">
                      <td className="p-2 whitespace-nowrap">{formatDateInZone(row.date, tz, { weekday: false })}</td>
                      <td className="p-2"><span aria-hidden="true" className="mr-1.5">{row.icon}</span>{te(row.label)}</td>
                      <td className="p-2 text-right font-mono">{row.illumination}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      <p className="mt-8 text-xs text-muted-foreground leading-relaxed">{te("moonCalNote")}</p>
    </div>
  );
}
