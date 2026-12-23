"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";

export default function Client() {
  const t = useTranslations("time");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [now, setNow] = useState(() => new Date(Date.UTC(2026, 0, 1, 0, 0, 0)));
  useEffect(() => { setNow(new Date()); const id = setInterval(() => setNow(new Date()), 250); return () => clearInterval(id); }, []);
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now);
  const date = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", year: "numeric", month: "long", day: "numeric" }).format(now);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.time"), href: "/time" }, { label: t("utcTime") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("utcTime")}</h1>
      <p className="text-muted-foreground mb-8">{t("utcTimeDesc")}</p>
      <Card><CardContent className="p-8 text-center space-y-4">
        <div className="text-5xl sm:text-7xl font-mono font-bold tabular-nums">{time}</div>
        <p className="text-lg text-muted-foreground">{date} (UTC)</p>
        <div className="grid grid-cols-2 gap-4 max-w-md mx-auto pt-4 border-t">
          <div><p className="text-sm text-muted-foreground">{te("unixTimestamp")}</p><p className="font-mono font-semibold tabular-nums">{Math.floor(now.getTime() / 1000)}</p></div>
          <div><p className="text-sm text-muted-foreground">{te("iso8601")}</p><p className="font-mono font-semibold">{now.toISOString()}</p></div>
        </div>
      </CardContent></Card>
    </div>
  );
}
