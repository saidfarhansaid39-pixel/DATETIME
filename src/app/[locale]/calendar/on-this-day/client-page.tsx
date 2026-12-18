"use client";
import { useEffect, useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Event = { year: string; description: string };

export default function Client() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const parts = date.split("-");
    if (parts.length !== 3) return;
    const controller = new AbortController();
    setLoading(true);
    fetch(`/api/history/on-this-day?month=${Number(parts[1])}&day=${Number(parts[2])}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((d: { events?: Event[] }) => setEvents(Array.isArray(d.events) ? d.events : []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [date]);

  const label = date ? new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric" }).format(new Date(date + "T12:00:00")) : "";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Calendar", href: "/calendar" }, { label: "On This Day" }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">On This Day in History</h1>
      <p className="text-muted-foreground mb-8">Historical events that happened on a given date.</p>
      <Card className="mb-6">
        <CardContent className="p-6 flex flex-wrap items-end gap-3">
          <label className="text-sm block flex-1 min-w-52">Date<Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <Button variant="outline" onClick={() => setDate(new Date().toISOString().slice(0, 10))}>Today</Button>
        </CardContent>
      </Card>
      <h2 className="text-xl font-semibold mb-4">Events on {label}</h2>
      {loading ? (
        <p className="text-muted-foreground">Loading events…</p>
      ) : events.length > 0 ? (
        <div className="space-y-3">
          {events.map((e, i) => (
            <Card key={i}>
              <CardContent className="p-5 flex gap-4">
                <div className="shrink-0 text-sm font-bold text-primary w-20 tabular-nums">{e.year}</div>
                <p className="text-sm leading-relaxed">{e.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">No events available for this date right now.</p>
      )}
      <p className="text-xs text-muted-foreground mt-6">Historical event data is provided by a public open-data source and may be incomplete.</p>
    </div>
  );
}
