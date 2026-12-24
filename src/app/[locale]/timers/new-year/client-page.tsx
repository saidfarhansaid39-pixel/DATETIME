"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";

type Zone = { label: string; offset: number; note: string };

const ZONES: (Zone & { noteKey?: string })[] = [
  { label: "Kiritimati, Kiribati", offset: 14, note: "", noteKey: "nyNoteKiritimati" },
  { label: "Samoa", offset: 13, note: "", noteKey: "nyNoteSamoa" },
  { label: "Auckland, New Zealand", offset: 12, note: "", noteKey: "nyNoteAuckland" },
  { label: "Sydney, Australia", offset: 11, note: "", noteKey: "nyNoteSydney" },
  { label: "Tokyo, Japan", offset: 9, note: "" },
  { label: "Dubai, UAE", offset: 4, note: "" },
  { label: "London, UK", offset: 0, note: "", noteKey: "nyNoteLondon" },
  { label: "New York, USA", offset: -5, note: "", noteKey: "nyNoteNewYork" },
  { label: "Los Angeles, USA", offset: -8, note: "", noteKey: "nyNoteLosAngeles" },
  { label: "Honolulu, USA", offset: -10, note: "", noteKey: "nyNoteHonolulu" },
];

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

function Countdown({ target, now }: { target: number; now: number }) {
  const t = useTranslations("toolExtras");
  const p = parts(target - now);
  return (
    <div className="grid grid-cols-4 gap-2 text-center mt-3">
      {([
        [p.days, t("days")], [p.hours, t("hrs")], [p.minutes, t("min")], [p.seconds, t("sec")],
      ] as const).map(([value, label]) => (
        <div key={label} className="rounded-lg bg-muted/60 py-2">
          <p className="text-xl font-bold tabular-nums">{String(value).padStart(2, "0")}</p>
          <p className="text-[11px] text-muted-foreground">{label}</p>
        </div>
      ))}
    </div>
  );
}

export default function NewYearClient() {
  const t = useTranslations("toolExtras");
  const commonT = useTranslations("common");
  const timeT = useTranslations("time");
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const localNow = new Date(now);
  const nextLocalYear = localNow.getFullYear() + 1;
  const localTarget = new Date(nextLocalYear, 0, 1, 0, 0, 0, 0).getTime();
  const utcYear = localNow.getUTCFullYear() + 1;
  const baseUtc = Date.UTC(utcYear, 0, 1, 0, 0, 0);

  const sorted = [...ZONES].sort((a, b) => b.offset - a.offset);

  return (
    <ErrorBoundary type="timers">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: commonT("nav.timers"), href: "/timers" }, { label: t("newYearTitle") }]} className="mb-6" />
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("newYearTitle")}</h1>
        <p className="text-lg text-muted-foreground mb-8 max-w-2xl">{t("newYearIntro")}</p>

        <Card className="mb-8 bg-primary/5 border-primary/20">
          <CardContent className="p-6 text-center">
            <p className="text-sm text-muted-foreground">{t("localNewYear")} · {nextLocalYear}</p>
            <p className="text-5xl font-bold mt-2 tabular-nums">
              {parts(localTarget - now).days} {t("days")} {String(parts(localTarget - now).hours).padStart(2, "0")}:
              {String(parts(localTarget - now).minutes).padStart(2, "0")}:
              {String(parts(localTarget - now).seconds).padStart(2, "0")}
            </p>
          </CardContent>
        </Card>

        <h2 className="text-xl font-semibold mb-4">{t("whoFirst")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-8">
          {sorted.map((zone, i) => (
            <Card key={zone.label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">{zone.label}</CardTitle>
                  <Badge variant={i === 0 ? "default" : "secondary"}>UTC{zone.offset >= 0 ? "+" : ""}{zone.offset}</Badge>
                </div>
                {(zone.noteKey ? t(zone.noteKey as Parameters<typeof t>[0]) : zone.note) && <p className="text-xs text-muted-foreground mt-1">{zone.noteKey ? t(zone.noteKey as Parameters<typeof t>[0]) : zone.note}</p>}
                <Countdown target={baseUtc - zone.offset * 3_600_000} now={now} />
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardContent className="p-5 sm:p-6">
            <CardTitle className="text-lg mb-2">{t("howTravels")}</CardTitle>
            <p className="text-sm text-muted-foreground leading-relaxed">{t("newYearAbout")}</p>
            <div className="flex flex-wrap gap-2 mt-4">
              <Link href="/time/utc" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent">About UTC →</Link>
              <Link href="/guides/timezone-anomalies" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent">Time zone anomalies →</Link>
              <Link href="/time/world-clock" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent">{commonT("time.worldClock")} →</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </ErrorBoundary>
  );
}
