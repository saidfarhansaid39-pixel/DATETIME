"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type CalEvent = { id: string; date: string; name: string; type: string; personal?: boolean };

const events2026Base: CalEvent[] = [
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

const eventNamesByLocale: Record<string, Record<string, string>> = {
  fr: { e1:"Jour de l'An", e2:"Saint-Valentin", e3:"Journée internationale des femmes", e4:"Équinoxe de mars", e5:"Dimanche de Pâques", e6:"Fête du Travail", e7:"Fête des Mères", e8:"Solstice de juin", e9:"Jour de l'Indépendance (États-Unis)", e10:"Équinoxe de septembre", e11:"Halloween", e12:"Noël", e13:"Saint-Sylvestre" },
  ar: { e1:"رأس السنة الميلادية", e2:"عيد الحب", e3:"اليوم العالمي للمرأة", e4:"الاعتدال الربيعي", e5:"أحد الفصح", e6:"عيد العمال", e7:"عيد الأم", e8:"الانقلاب الصيفي", e9:"عيد الاستقلال (الولايات المتحدة)", e10:"الاعتدال الخريفي", e11:"الهالوين", e12:"عيد الميلاد", e13:"ليلة رأس السنة" },
  de: { e1:"Neujahrstag", e2:"Valentinstag", e3:"Internationaler Frauentag", e4:"März-Tagundnachtgleiche", e5:"Ostersonntag", e6:"Tag der Arbeit", e7:"Muttertag", e8:"Juni-Sonnenwende", e9:"Unabhängigkeitstag (USA)", e10:"September-Tagundnachtgleiche", e11:"Halloween", e12:"Weihnachtstag", e13:"Silvester" },
  es: { e1:"Año Nuevo", e2:"Día de San Valentín", e3:"Día Internacional de la Mujer", e4:"Equinoccio de marzo", e5:"Domingo de Pascua", e6:"Día del Trabajo", e7:"Día de la Madre", e8:"Solsticio de junio", e9:"Día de la Independencia (EE. UU.)", e10:"Equinoccio de septiembre", e11:"Halloween", e12:"Navidad", e13:"Nochevieja" },
  it: { e1:"Capodanno", e2:"San Valentino", e3:"Giornata internazionale della donna", e4:"Equinozio di marzo", e5:"Domenica di Pasqua", e6:"Festa del Lavoro", e7:"Festa della Mamma", e8:"Solstizio di giugno", e9:"Giorno dell'Indipendenza (USA)", e10:"Equinozio di settembre", e11:"Halloween", e12:"Natale", e13:"Vigilia di Capodanno" },
  pt: { e1:"Ano Novo", e2:"Dia dos Namorados", e3:"Dia Internacional da Mulher", e4:"Equinócio de março", e5:"Domingo de Páscoa", e6:"Dia do Trabalho", e7:"Dia das Mães", e8:"Solstício de junho", e9:"Dia da Independência (EUA)", e10:"Equinócio de setembro", e11:"Halloween", e12:"Natal", e13:"Véspera de Ano Novo" },
  ja: { e1:"元日", e2:"バレンタインデー", e3:"国際女性デー", e4:"春分の日", e5:"復活祭", e6:"メーデー", e7:"母の日", e8:"夏至", e9:"独立記念日（アメリカ）", e10:"秋分の日", e11:"ハロウィン", e12:"クリスマス", e13:"大晦日" },
};

const KEY = "uh_personal_calendar_events";

export default function CalendarEventsClient() {
  const t = useTranslations("calendar");
  const commonT = useTranslations("common");
  const x = useTranslations("toolExtras");
  const locale = useLocale();
  const baseLocale = locale.toLowerCase().split('-')[0];
  const eventNames = eventNamesByLocale[baseLocale] || {};
  const events2026 = events2026Base.map((e) => ({ ...e, name: eventNames[e.id] || e.name }));
  const [personal, setPersonal] = useState<CalEvent[]>([]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [name, setName] = useState("");
  const [type, setType] = useState("personal");

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) setPersonal(JSON.parse(raw) as CalEvent[]);
      } catch { /* ignore malformed storage */ }
    });
    return () => { cancelled = true; };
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
  }, [personal, locale]);

  return (
    <ErrorBoundary type="calendar">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: commonT("nav.calendar"), href: "/calendar" }, { label: t("events") }]} className="mb-6" />
        <h1 className="sr-only">{t("events")}</h1>
        <p className="text-lg text-muted-foreground mb-8">{x("personalEventsIntro")}</p>

        <Card className="mb-8">
          <CardContent className="p-6">
            <h2 className="font-semibold text-lg mb-4">{x("addYourOwn")}</h2>
            <div className="grid sm:grid-cols-[auto_1fr_auto_auto] gap-3 items-end">
              <label className="text-sm block">{x("date")}<Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
              <label className="text-sm block">{x("eventName")}<Input value={name} onChange={(e) => setName(e.target.value)} placeholder={x("eventNamePlaceholder")} onKeyDown={(e) => { if (e.key === "Enter") add(); }} /></label>
              <label className="text-sm block">{x("type")}
                <select value={type} onChange={(e) => setType(e.target.value)} className="mt-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm">
                  <option value="personal">{x("personal")}</option>
                  <option value="meeting">{x("meeting")}</option>
                  <option value="birthday">{x("birthday")}</option>
                  <option value="appointment">{x("appointment")}</option>
                  <option value="other">{x("other")}</option>
                </select>
              </label>
              <Button onClick={add} disabled={!name.trim()}>{x("addEvent")}</Button>
            </div>
            <p className="text-xs text-muted-foreground mt-3">{personal.length} {x("savedLocally")}</p>
          </CardContent>
        </Card>

        <div className="space-y-8">
          {Object.entries(byMonth).map(([month, events]) => {
            const d = new Date(month + "-01");
            return (
              <div key={month}>
                <h2 className="text-xl font-semibold mb-4 capitalize">
                  {d.toLocaleString(locale, { month: "long", year: "numeric" })}
                </h2>
                <div className="space-y-2">
                  {events.map((e) => (
                    <Card key={e.id}>
                      <CardContent className="p-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-4">
                          <span className="text-sm font-medium text-muted-foreground w-10">{new Date(e.date + "T12:00:00").getDate()}</span>
                          <span className="font-medium">{e.name}</span>
                          {e.personal && <Badge className="text-xs">{x("yours")}</Badge>}
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">{e.personal ? x(e.type) : e.type}</Badge>
                          {e.personal && <Button size="sm" variant="ghost" onClick={() => remove(e.id)}>{x("delete")}</Button>}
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
