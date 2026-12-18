"use client";
import { useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Event = { name: string; date: string };
const EVENTS: Event[] = [
  { name: "March equinox", date: "2025-03-20" }, { name: "June solstice", date: "2025-06-21" }, { name: "September equinox", date: "2025-09-22" }, { name: "December solstice", date: "2025-12-21" },
  { name: "March equinox", date: "2026-03-20" }, { name: "June solstice", date: "2026-06-21" }, { name: "September equinox", date: "2026-09-23" }, { name: "December solstice", date: "2026-12-21" },
  { name: "March equinox", date: "2027-03-20" }, { name: "June solstice", date: "2027-06-21" }, { name: "September equinox", date: "2027-09-23" }, { name: "December solstice", date: "2027-12-21" },
  { name: "March equinox", date: "2028-03-20" }, { name: "June solstice", date: "2028-06-20" }, { name: "September equinox", date: "2028-09-22" }, { name: "December solstice", date: "2028-12-21" },
  { name: "March equinox", date: "2029-03-20" }, { name: "June solstice", date: "2029-06-20" }, { name: "September equinox", date: "2029-09-22" }, { name: "December solstice", date: "2029-12-21" },
  { name: "March equinox", date: "2030-03-20" }, { name: "June solstice", date: "2030-06-21" }, { name: "September equinox", date: "2030-09-22" }, { name: "December solstice", date: "2030-12-21" },
];

const day = (iso: string) => Math.floor(new Date(iso + "T00:00:00Z").getTime() / 86400000);

export default function Client() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const t = date ? day(date) : NaN;
  const seasonNames = ["Winter", "Spring", "Summer", "Autumn", "Winter"];
  let season = "-";
  let next: Event | null = null;
  if (!isNaN(t)) {
    const year = new Date(date + "T00:00:00Z").getUTCFullYear();
    const evs = EVENTS.filter((e) => new Date(e.date + "T00:00:00Z").getUTCFullYear() === year);
    const marks = evs.map((e) => day(e.date));
    let idx = 0;
    for (let i = 0; i < marks.length; i++) if (t >= marks[i]) idx = i + 1;
    season = seasonNames[idx];
    next = evs[idx] ?? null;
    if (!next) {
      const nextYear = year + 1;
      const ny = EVENTS.find((e) => new Date(e.date + "T00:00:00Z").getUTCFullYear() === nextYear);
      if (ny) next = ny;
    }
  }
  const daysLeft = next && !isNaN(t) ? day(next.date) - t : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Astronomy", href: "/astronomy" }, { label: "Seasons" }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">Seasons Calculator</h1>
      <p className="text-muted-foreground mb-8">Find the astronomical season for any date and when the next equinox or solstice occurs (Northern Hemisphere, approximate UTC dates).</p>
      <Card className="mb-6">
        <CardContent className="p-6 space-y-4">
          <label className="text-sm block max-w-xs">Choose a date<Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-primary/5 border p-5"><p className="text-sm text-muted-foreground">Season</p><p className="text-3xl font-bold">{season}</p></div>
            <div className="rounded-xl bg-primary/5 border p-5"><p className="text-sm text-muted-foreground">Next astronomical event</p><p className="text-2xl font-bold">{next ? next.name : "-"}</p><p className="text-sm text-muted-foreground mt-1">{next ? `${next.date}${daysLeft !== null ? ` · in ${daysLeft} day${daysLeft === 1 ? "" : "s"}` : ""}` : ""}</p></div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <h2 className="font-semibold text-lg mb-3">Equinox and solstice dates</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left"><th className="py-2 pr-4">Year</th><th className="py-2 pr-4">March equinox</th><th className="py-2 pr-4">June solstice</th><th className="py-2 pr-4">September equinox</th><th className="py-2">December solstice</th></tr></thead>
              <tbody>
                {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => {
                  const evs = EVENTS.filter((e) => new Date(e.date + "T00:00:00Z").getUTCFullYear() === y);
                  return <tr key={y} className="border-b border-border/50"><td className="py-2 pr-4 font-medium">{y}</td>{evs.map((e) => <td key={e.name} className="py-2 pr-4 text-muted-foreground">{e.date}</td>)}</tr>;
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground mt-3">Dates are approximate in UTC and may vary by a day depending on your time zone.</p>
        </CardContent>
      </Card>
    </div>
  );
}
