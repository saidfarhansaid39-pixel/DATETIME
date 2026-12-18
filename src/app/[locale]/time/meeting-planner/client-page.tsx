"use client";

import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { cities } from "@/lib/data";
import { Input } from "@/components/ui/input";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const hours = Array.from({ length: 24 }, (_, i) => {
  const h = i % 12 || 12;
  const ampm = i < 12 ? "AM" : "PM";
  return { value: i, label: `${h}:00 ${ampm}` };
});

interface ChartDatum {
  city: string;
  startUTC: number;
  endUTC: number;
  dummy: number;
}

function formatHour(h: number) {
  const hour = Math.floor(h);
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 || 12;
  return `${h12}:00 ${period}`;
}

interface WorkWindowShapeProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  payload?: ChartDatum;
}

function WorkWindowShape({ x = 0, y = 0, width = 0, height = 0, payload }: WorkWindowShapeProps) {
  if (!payload) return null;
  const { startUTC, endUTC } = payload;
  const scale = width / 24;
  const barY = y + 2;
  const barH = height - 4;

  if (startUTC <= endUTC) {
    return (
      <rect
        x={x + startUTC * scale}
        y={barY}
        width={(endUTC - startUTC) * scale}
        height={barH}
        fill="#2563eb"
        opacity={0.6}
        rx={4}
      />
    );
  }

  return (
    <>
      <rect
        x={x + startUTC * scale}
        y={barY}
        width={(24 - startUTC) * scale}
        height={barH}
        fill="#2563eb"
        opacity={0.6}
        rx={4}
      />
      <rect
        x={x}
        y={barY}
        width={endUTC * scale}
        height={barH}
        fill="#2563eb"
        opacity={0.6}
        rx={4}
      />
    </>
  );
}

interface GanttTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartDatum }>;
}

function GanttTooltip({ active, payload }: GanttTooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-background border rounded-lg p-2 shadow-lg text-sm">
      <p className="font-medium">{d.city}</p>
      <p className="text-muted-foreground">
        {formatHour(d.startUTC)} – {formatHour(d.endUTC)} UTC
      </p>
    </div>
  );
}

export default function TimeMeetingPlannerClient() {
  const t = useTranslations("time");
  const commonT = useTranslations("common");
  const [primaryCity, setPrimaryCity] = useState("new-york");
  const [secondaryCities, setSecondaryCities] = useState<string[]>(["london", "tokyo"]);
  const [selectedHour, setSelectedHour] = useState(14);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

  const primary = cities.find((c) => c.slug === primaryCity);

  const getTimeInCity = (citySlug: string, hour: number) => {
    const city = cities.find((c) => c.slug === citySlug);
    if (!city || !primary) return "";
    const primaryOffset = cities.find((c) => c.slug === primaryCity)?.timezone;
    const targetOffset = city.timezone;
    const diff = getOffsetMinutes(targetOffset, selectedDate) - getOffsetMinutes(primaryOffset || "", selectedDate);
    const totalMin = hour * 60 + diff;
    const h = (((totalMin % 1440) + 1440) % 1440) / 60;
    const rh = Math.floor(h);
    const ampm = rh >= 12 ? "PM" : "AM";
    const rh12 = rh % 12 || 12;
    return `${String(rh12).padStart(2, "0")}:00 ${ampm}`;
  };

  const getOffsetMinutes = (tzName: string, refDate?: string) => {
    const date = refDate ? new Date(refDate + "T12:00:00Z") : new Date();
    const utc = date.getTime() + date.getTimezoneOffset() * 60000;
    const local = new Date(utc).toLocaleString("en-US", { timeZone: tzName });
    const localDate = new Date(local);
    return (localDate.getTime() - new Date(utc).getTime()) / 60000;
  };

  const addCity = () => {
    const available = cities.find((c) => c.slug !== primaryCity && !secondaryCities.includes(c.slug));
    if (available) setSecondaryCities([...secondaryCities, available.slug]);
  };

  const normalizeHour = (h: number) => ((h % 24) + 24) % 24;

  const allSelected = [primaryCity, ...secondaryCities];

  const chartData = allSelected
    .map((slug) => {
      const city = cities.find((c) => c.slug === slug);
      if (!city) return null;
      const offsetMin = getOffsetMinutes(city.timezone, selectedDate);
      const offsetHr = offsetMin / 60;
      const startUTC = normalizeHour(8 - offsetHr);
      const endUTC = normalizeHour(18 - offsetHr);
      return { city: `${city.name}, ${city.countryName}`, startUTC, endUTC, dummy: 24 };
    })
    .filter((d): d is NonNullable<typeof d> => d !== null);

  return (
    <ErrorBoundary type="time">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: commonT("nav.time"), href: "/time" },
            { label: t("meetingPlanner") },
          ]}
          className="mb-6"
        />
        <p className="text-lg text-muted-foreground mb-8">{t("meetingPlannerDesc")}</p>

        <Card>
          <CardContent className="space-y-5 p-4 sm:space-y-6 sm:p-8">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Your Location</label>
                <Select value={primaryCity} onValueChange={setPrimaryCity}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((c, index) => (
                      <SelectItem key={`${c.slug}-${index}`} value={c.slug}>
                        {c.name}, {c.countryName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Date</label>
                <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Time</label>
                <Select
                  value={String(selectedHour)}
                  onValueChange={(v) => setSelectedHour(Number(v))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {hours.map((h) => (
                      <SelectItem key={h.value} value={String(h.value)}>
                        {h.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-medium">Participants</label>
                <Button variant="outline" size="sm" onClick={addCity}>
                  + Add City
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3 sm:flex-nowrap sm:p-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{primary?.name}, {primary?.countryName}</p>
                    <p className="truncate text-sm text-muted-foreground">{primary?.timezone}</p>
                  </div>
                  <p className="shrink-0 whitespace-nowrap text-base font-bold tabular-nums sm:text-xl">{hours[selectedHour]?.label}</p>
                </div>
                {secondaryCities.map((citySlug, i) => {
                  const city = cities.find(c => c.slug === citySlug);
                  if (!city) return null;
                  return (
                    <div
                      key={`${city.slug}-${i}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3 sm:flex-nowrap sm:p-4"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{city.name}, {city.countryName}</p>
                        <p className="truncate text-sm text-muted-foreground">{city.timezone}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1 sm:gap-3">
                        <p className="whitespace-nowrap text-base font-bold tabular-nums sm:text-xl">
                          {getTimeInCity(city.slug, selectedHour)}
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="px-2 text-red-500 hover:text-red-600 sm:px-3"
                          onClick={() =>
                            setSecondaryCities(secondaryCities.filter((_, idx) => idx !== i))
                          }
                        >
                          ✕
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-8">
          <CardContent className="p-4 sm:p-8">
            <h2 className="text-xl font-semibold mb-4">🕐 Best Overlap Hours</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Shows 8:00–18:00 local time windows for each city
            </p>
            <ResponsiveContainer width="100%" height={Math.max(160, allSelected.length * 56)}>
              <BarChart data={chartData} layout="vertical" barSize={20}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 24]}
                  tickCount={7}
                  tick={{ fontSize: 10 }}
                  tickFormatter={(v: number) => {
                    const h = v % 12 || 12;
                    return `${h}${v < 12 ? "AM" : "PM"}`;
                  }}
                />
                <YAxis type="category" dataKey="city" width={96} tick={{ fontSize: 10 }} tickFormatter={(v: string) => { const city = v.split(",")[0]; return city.length > 12 ? city.slice(0, 11) + "…" : city; }} />
                <Tooltip content={<GanttTooltip />} />
                <Bar dataKey="dummy" shape={<WorkWindowShape />} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </ErrorBoundary>
  );
}
