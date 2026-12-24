"use client";
import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Event = { year: string; description: string };

export default function Client({ initialDate, initialEvents }: { initialDate: string; initialEvents: Event[] }) {
  const t = useTranslations("toolExtras");
  const commonT = useTranslations("common");
  const locale = useLocale();
  const [date, setDate] = useState(initialDate);
  const [events, setEvents] = useState<Event[]>(initialEvents);
  const [loading, setLoading] = useState(initialEvents.length === 0);
  const first = useRef(true);

  useEffect(() => {
    if (first.current && initialEvents.length > 0) {
      first.current = false;
      return;
    }
    first.current = false;
    const parts = date.split("-");
    if (parts.length !== 3) return;
    const controller = new AbortController();
    let cancelled = false;
    Promise.resolve().then(() => { if (!cancelled) setLoading(true); });
    fetch(`/api/history/on-this-day?month=${Number(parts[1])}&day=${Number(parts[2])}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((d: { events?: Event[] }) => { if (!cancelled) setEvents(Array.isArray(d.events) ? d.events : []); })
      .catch(() => { if (!cancelled) setEvents([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; controller.abort(); };
  }, [date, initialEvents]);

  const label = date ? new Intl.DateTimeFormat(locale, { month: "long", day: "numeric" }).format(new Date(date + "T12:00:00")) : "";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.calendar"), href: "/calendar" }, { label: t("onThisDayTitle") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("onThisDayTitle")}</h1>
      <p className="text-muted-foreground mb-8">{t("pickDate")}</p>
      <Card className="mb-6">
        <CardContent className="p-6 flex flex-wrap items-end gap-3">
          <label className="text-sm block flex-1 min-w-52">{t("date")}<Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <Button variant="outline" onClick={() => setDate(new Date().toISOString().slice(0, 10))}>{t("today")}</Button>
        </CardContent>
      </Card>
      <h2 className="text-xl font-semibold mb-4">{label}</h2>
      {loading ? (
        <p className="text-muted-foreground">{t("loading")}</p>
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
        <p className="text-muted-foreground">{t("noEvents")}</p>
      )}
      <p className="text-xs text-muted-foreground mt-6">{t("onThisDaySource")}</p>
    </div>
  );
}
