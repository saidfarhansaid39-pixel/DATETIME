"use client";

import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type CalEvent = { id: string; date: string; name: string; type: string; personal?: boolean };

const events2026: CalEvent[] = [
  { id: "e1", date: "2026-01-01", name: "New Year's Day", type: "public" },
  { id: "e2", date: "2026-02-14", name: "Valentine's Day", type: "observance" },
  { id: "e3", date: "2026-03-08", name: "International Women's Day", type: "observance" },
  { id: "e4", date: "2026-03-20", name: "March Equinox", type: "season" },
  { id: "e5", date: "2026-04-05", name: "Easter Sunday", type: "religious" },
  { id: "e6", date: "2026-05-01", name: "Labor Day", type: "public" },
  { id: "e7", date: "2026-05-10", name: "Mother's Day", type: "observance" },
  { id: "e8", date: "2026-06-21", name: "June Solstice", type: "season" },
  { id: "e9", date: "2026-07-04", name: "Independence Day (US)", type: "public" },
  { id: "e10", date: "2026-09-23", name: "September Equinox", type: "season" },
  { id: "e11", date: "2026-10-31", name: "Halloween", type: "observance" },
  { id: "e12", date: "2026-12-25", name: "Christmas Day", type: "public" },
  { id: "e13", date: "2026-12-31", name: "New Year's Eve", type: "observance" },
];

const KEY = "uh_personal_calendar_events";

export default function CalendarEventsClient() {
  const t = useTranslations("calendar");
  const commonT = useTranslations("common");
  const [personal, setPersonal] = useState<CalEvent[]>([]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [name, setName] = useState("");
  const [type, setType] = useState("personal");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setPersonal(JSON.parse(raw) as CalEvent[]);
    } catch { /* ignore malformed storage */ }
  }, []);

  const save = (next: CalEvent[]) => {
    setPersonal(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
  };
  const add = () => {
    if (!date || !name.trim()) return;
    save([...personal, { id: `${Date.now()}`, date, name: name.trim(), type, personal: true }].sort((a, b) => a.date.localeCompare(b.date)));
    setName("");
  };
  const remove = (id: string) => save(personal.filter((e) => e.id !== id));

  const byMonth = useMemo(() => {
    const all = [...events2026, ...personal];
    const grouped: Record<string, CalEvent[]> = {};
    all.forEach((e) => {
      const month = e.date.substring(0, 7);
      if (!grouped[month]) grouped[month] = [];
      grouped[month].push(e);
    });
    Object.values(grouped).forEach((list) => list.sort((a, b) => a.date.localeCompare(b.date)));
    return grouped;
  }, [personal]);

  return (
    <ErrorBoundary type="calendar">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: commonT("nav.calendar"), href: "/calendar" }, { label: t("events") }]} className="mb-6" />
        <h1 className="sr-only">{t("events")}</h1>
        <p className="text-lg text-muted-foreground mb-8">Important dates and events — plus your own events, saved in this browser.</p>

        <Card className="mb-8">
          <CardContent className="p-6">
            <h2 className="font-semibold text-lg mb-4">Add your own event</h2>
            <div className="grid sm:grid-cols-[auto_1fr_auto_auto] gap-3 items-end">
              <label className="text-sm block">Date<Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
              <label className="text-sm block">Event name<Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Birthday party" onKeyDown={(e) => { if (e.key === "Enter") add(); }} /></label>
              <label className="text-sm block">Type
                <select value={type} onChange={(e) => setType(e.target.value)} className="mt-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm">
                  <option value="personal">Personal</option>
                  <option value="meeting">Meeting</option>
                  <option value="birthday">Birthday</option>
                  <option value="appointment">Appointment</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <Button onClick={add} disabled={!name.trim()}>Add event</Button>
            </div>
            <p className="text-xs text-muted-foreground mt-3">{personal.length} personal event{personal.length === 1 ? "" : "s"} saved locally. Events stay on this device.</p>
          </CardContent>
        </Card>

        <div className="space-y-8">
          {Object.entries(byMonth).map(([month, events]) => {
            const d = new Date(month + "-01");
            return (
              <div key={month}>
                <h2 className="text-xl font-semibold mb-4 capitalize">
                  {d.toLocaleString("default", { month: "long", year: "numeric" })}
                </h2>
                <div className="space-y-2">
                  {events.map((e) => (
                    <Card key={e.id}>
                      <CardContent className="p-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-4">
                          <span className="text-sm font-medium text-muted-foreground w-10">{new Date(e.date + "T12:00:00").getDate()}</span>
                          <span className="font-medium">{e.name}</span>
                          {e.personal && <Badge className="text-xs">yours</Badge>}
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">{e.type}</Badge>
                          {e.personal && <Button size="sm" variant="ghost" onClick={() => remove(e.id)}>Delete</Button>}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ErrorBoundary>
  );
}
