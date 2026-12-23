"use client";

import { useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type EventKind = "marchEquinox" | "juneSolstice" | "septemberEquinox" | "decemberSolstice";
type Event = { kind: EventKind; date: string };
type Labels = {
  chooseDate: string;
  season: string;
  nextEvent: string;
  tableTitle: string;
  year: string;
  marchEquinox: string;
  juneSolstice: string;
  septemberEquinox: string;
  decemberSolstice: string;
  note: string;
  day: string;
  days: string;
  inDays: string;
  empty: string;
};

const EVENTS: Event[] = [
  { kind: "marchEquinox", date: "2025-03-20" }, { kind: "juneSolstice", date: "2025-06-21" }, { kind: "septemberEquinox", date: "2025-09-22" }, { kind: "decemberSolstice", date: "2025-12-21" },
  { kind: "marchEquinox", date: "2026-03-20" }, { kind: "juneSolstice", date: "2026-06-21" }, { kind: "septemberEquinox", date: "2026-09-23" }, { kind: "decemberSolstice", date: "2026-12-21" },
  { kind: "marchEquinox", date: "2027-03-20" }, { kind: "juneSolstice", date: "2027-06-21" }, { kind: "septemberEquinox", date: "2027-09-23" }, { kind: "decemberSolstice", date: "2027-12-21" },
  { kind: "marchEquinox", date: "2028-03-20" }, { kind: "juneSolstice", date: "2028-06-20" }, { kind: "septemberEquinox", date: "2028-09-22" }, { kind: "decemberSolstice", date: "2028-12-21" },
  { kind: "marchEquinox", date: "2029-03-20" }, { kind: "juneSolstice", date: "2029-06-20" }, { kind: "septemberEquinox", date: "2029-09-22" }, { kind: "decemberSolstice", date: "2029-12-21" },
  { kind: "marchEquinox", date: "2030-03-20" }, { kind: "juneSolstice", date: "2030-06-21" }, { kind: "septemberEquinox", date: "2030-09-22" }, { kind: "decemberSolstice", date: "2030-12-21" },
];

const day = (iso: string) => Math.floor(new Date(iso + "T00:00:00Z").getTime() / 86400000);

export default function Client({
  crumbs,
  title,
  intro,
  labels,
  eventNames,
  seasonNames,
}: {
  crumbs: { label: string; href?: string }[];
  title: string;
  intro: string;
  labels: Labels;
  eventNames: Record<EventKind, string>;
  seasonNames: { winter: string; spring: string; summer: string; autumn: string };
}) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const t = date ? day(date) : NaN;
  const seasons = [seasonNames.winter, seasonNames.spring, seasonNames.summer, seasonNames.autumn, seasonNames.winter];
  let season = labels.empty;
  let next: Event | null = null;
  if (!isNaN(t)) {
    const year = new Date(date + "T00:00:00Z").getUTCFullYear();
    const evs = EVENTS.filter((e) => new Date(e.date + "T00:00:00Z").getUTCFullYear() === year);
    const marks = evs.map((e) => day(e.date));
    let idx = 0;
    for (let i = 0; i < marks.length; i++) if (t >= marks[i]) idx = i + 1;
    season = seasons[idx];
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
      <Breadcrumbs items={[...crumbs, { label: title }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{title}</h1>
      <p className="text-muted-foreground mb-8">{intro}</p>
      <Card className="mb-6">
        <CardContent className="p-6 space-y-4">
          <label className="text-sm block max-w-xs">{labels.chooseDate}<Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-primary/5 border p-5"><p className="text-sm text-muted-foreground">{labels.season}</p><p className="text-3xl font-bold">{season}</p></div>
            <div className="rounded-xl bg-primary/5 border p-5">
              <p className="text-sm text-muted-foreground">{labels.nextEvent}</p>
              <p className="text-2xl font-bold">{next ? eventNames[next.kind] : labels.empty}</p>
              {next && <p className="text-sm text-muted-foreground mt-1">{next.date}{daysLeft !== null ? ` · ${labels.inDays.replace("{count}", String(daysLeft))}` : ""}</p>}
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <h2 className="font-semibold text-lg mb-3">{labels.tableTitle}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left"><th className="py-2 pr-4">{labels.year}</th><th className="py-2 pr-4">{eventNames.marchEquinox}</th><th className="py-2 pr-4">{eventNames.juneSolstice}</th><th className="py-2 pr-4">{eventNames.septemberEquinox}</th><th className="py-2">{eventNames.decemberSolstice}</th></tr></thead>
              <tbody>
                {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => {
                  const evs = EVENTS.filter((e) => new Date(e.date + "T00:00:00Z").getUTCFullYear() === y);
                  return <tr key={y} className="border-b border-border/50"><td className="py-2 pr-4 font-medium">{y}</td>{evs.map((e) => <td key={e.kind} className="py-2 pr-4 text-muted-foreground">{e.date}</td>)}</tr>;
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground mt-3">{labels.note}</p>
        </CardContent>
      </Card>
    </div>
  );
}
