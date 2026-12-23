"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";

type Theme = { key: string; emoji: string; month: number; day: number };
const themes: Theme[] = [
  { key: "newYear", emoji: "🎊", month: 1, day: 1 },
  { key: "christmas", emoji: "🎄", month: 12, day: 25 },
  { key: "halloween", emoji: "🎃", month: 10, day: 31 },
  { key: "valentinesDay", emoji: "💝", month: 2, day: 14 },
  { key: "independenceDayUS", emoji: "🎆", month: 7, day: 4 },
  { key: "aprilFoolsDay", emoji: "🤡", month: 4, day: 1 },
];

function next(t: Theme, now: Date) {
  let year = now.getFullYear();
  const target = new Date(year, t.month - 1, t.day, 0, 0, 0);
  if (target.getTime() <= now.getTime()) {
    year++;
  }
  return new Date(year, t.month - 1, t.day);
}

export default function Client() {
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.timers"), href: "/timers" }, { label: te("themedCountdowns") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{te("themedCountdowns")}</h1>
      <p className="text-muted-foreground mb-8">{te("themedCountdownsDesc")}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {themes.map((t) => {
          const target = now ? next(t, now) : null;
          const days = now && target ? Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 86400000)) : null;
          return (
            <Card key={t.key}>
              <CardContent className="p-6">
                <div className="text-3xl mb-2">{t.emoji}</div>
                <p className="font-semibold text-lg">{te(t.key as any)}</p>
                <p className="text-sm text-muted-foreground">{target ? new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(target) : "—"}</p>
                <p className="text-3xl font-bold mt-4">
                  {days ?? "—"}
                  <span className="text-base font-normal text-muted-foreground"> {te("days")}</span>
                </p>
                <Link href={`/timers/countdown`} className="inline-block mt-3 text-sm text-primary hover:underline">{te("createYourOwn")} →</Link>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
