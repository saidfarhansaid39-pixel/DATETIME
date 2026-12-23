"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function Client() {
  const t = useTranslations("date");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [birth, setBirth] = useState("2000-01-01T00:00");
  const [now, setNow] = useState(() => new Date(Date.UTC(2026, 0, 1, 0, 0, 0)));
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const b = new Date(birth);
  const valid = !isNaN(b.getTime()) && b.getTime() <= now.getTime();
  const seconds = valid ? Math.floor((now.getTime() - b.getTime()) / 1000) : 0;
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  const years = valid ? now.getFullYear() - b.getFullYear() - (now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate()) ? 1 : 0) : 0;
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.date"), href: "/date" }, { label: t("ageSeconds") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("ageSeconds")}</h1>
      <p className="text-muted-foreground mb-8">{t("ageSecondsDesc")}</p>
      <Card>
        <CardContent className="p-6 space-y-5">
          <label className="text-sm block">{te("dateTimeOfBirth")}<Input type="datetime-local" value={birth} onChange={(e) => setBirth(e.target.value)} /></label>
          {valid ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  [te("yearsLabel"), years],
                  [te("daysLabel"), days],
                  [te("hoursShort"), hours],
                  [te("minutesShort"), minutes],
                  [te("secondsShort"), secs],
                ].map(([l, v]) => (
                  <div key={String(l)} className="rounded-xl bg-primary/5 border p-4">
                    <p className="text-xs text-muted-foreground">{l as string}</p>
                    <p className="text-2xl font-bold tabular-nums">{Number(v).toLocaleString()}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-primary/30 bg-primary/10 p-5 text-center">
                <p className="text-sm text-muted-foreground">{te("totalSecondsLived")}</p>
                <p className="text-3xl font-bold tabular-nums">{seconds.toLocaleString()}</p>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">{te("enterPastDateTime")}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
