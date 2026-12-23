"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cities } from "@/lib/data";

const options = [...cities].sort((a, b) => b.population - a.population).slice(0, 300);
const defaults = ["new-york", "london", "tokyo", "dubai"];

export default function Client() {
  const t = useTranslations("time");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [name, setName] = useState("Team meeting");
  const [date, setDate] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 1); return `${d.toISOString().slice(0, 10)}T09:00`; });
  const [selected, setSelected] = useState<string[]>(defaults);
  const toggle = (slug: string) => setSelected((s) => s.includes(slug) ? s.filter((x) => x !== slug) : s.length < 12 ? [...s, slug] : s);

  const moment = date ? new Date(date) : null;
  const valid = moment && !isNaN(moment.getTime());

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.time"), href: "/time" }, { label: t("eventAnnouncer") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("eventAnnouncer")}</h1>
      <p className="text-muted-foreground mb-8">{t("eventAnnouncerDesc")}</p>
      <Card className="mb-6">
        <CardContent className="p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="text-sm block">{te("eventName")}<Input value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label className="text-sm block">{te("dateAndTime")}<Input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          </div>
          <div>
            <p className="text-sm font-medium mb-2">{te("citiesToAnnounce")} <span className="text-muted-foreground font-normal">{te("upToN", { n: "12" })}</span></p>
            <div className="flex flex-wrap gap-2">
              {options.slice(0, 60).map((c) => (
                <Button key={c.slug} size="sm" variant={selected.includes(c.slug) ? "default" : "outline"} onClick={() => toggle(c.slug)}>
                  {c.name}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {valid && selected.map((slug) => {
          const city = options.find((c) => c.slug === slug);
          if (!city) return null;
          const local = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: city.timezone }).format(moment as Date);
          const zone = new Intl.DateTimeFormat("en-US", { timeZoneName: "short", timeZone: city.timezone }).formatToParts(moment as Date).find((p) => p.type === "timeZoneName")?.value;
          return (
            <Card key={slug}>
              <CardContent className="p-5">
                <p className="font-semibold text-lg">{city.name}</p>
                <p className="text-xs text-muted-foreground mb-3">{city.countryName} · {city.timezone}</p>
                <p className="text-xl font-bold">{local}</p>
                <p className="text-sm text-muted-foreground mt-1">{zone}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
      {!valid && <p className="text-sm text-muted-foreground">{te("chooseValidDateTime")}</p>}
    </div>
  );
}
