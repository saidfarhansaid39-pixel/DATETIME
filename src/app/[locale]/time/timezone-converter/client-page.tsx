"use client";

import { useTranslations } from "next-intl";
import { useState, useMemo } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowLeftRight } from "lucide-react";
import { timezones } from "@/lib/data";

function getOffsetAtDate(tzName: string, date: Date): number {
  const localStr = date.toLocaleString("sv-SE", { timeZone: tzName });
  const localDate = new Date(localStr + "Z");
  return (localDate.getTime() - date.getTime()) / 60000;
}

function getAbbreviation(tzName: string, date: Date): string {
  const formatted = date.toLocaleString("en-US", { timeZone: tzName, timeZoneName: "short" });
  return formatted.split(" ").pop() || "";
}

function getCurrentAbbreviation(tzName: string): string {
  try {
    return new Date().toLocaleString("en-US", { timeZone: tzName, timeZoneName: "short" }).split(" ").pop() || "";
  } catch { return ""; }
}

export default function TimeTimezoneConverterClient() {
  const t = useTranslations("time");
  const commonT = useTranslations("common");
  const [fromTz, setFromTz] = useState("america_new_york");
  const [toTz, setToTz] = useState("asia_tokyo");
  const [time, setTime] = useState("12:00");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const fromTimezone = timezones.find((tz) => tz.id === fromTz);
  const toTimezone = timezones.find((tz) => tz.id === toTz);

  const result = useMemo(() => {
    if (!fromTimezone || !toTimezone) return null;
    const refDate = new Date(date + "T12:00:00Z");
    const fromOff = getOffsetAtDate(fromTimezone.name, refDate);
    const toOff = getOffsetAtDate(toTimezone.name, refDate);
    const [hours, minutes] = time.split(":").map(Number);
    const localMinutes = hours * 60 + minutes;
    const utcMinutes = localMinutes - fromOff;
    const toLocalMinutes = ((utcMinutes + toOff) % 1440 + 1440) % 1440;
    const rh = Math.floor(toLocalMinutes / 60);
    const rm = toLocalMinutes % 60;
    const ampm = rh >= 12 ? "PM" : "AM";
    const rh12 = rh % 12 || 12;
    return {
      time: `${String(rh12).padStart(2, "0")}:${String(rm).padStart(2, "0")} ${ampm}`,
      toAbbr: getAbbreviation(toTimezone.name, refDate),
      toOffset: `${toOff >= 0 ? "+" : ""}${toOff / 60}`,
      fromAbbr: getAbbreviation(fromTimezone.name, refDate),
      fromOffset: `${fromOff >= 0 ? "+" : ""}${fromOff / 60}`,
    };
  }, [fromTimezone, toTimezone, time, date]);

  const swap = () => {
    setFromTz(toTz);
    setToTz(fromTz);
  };

  return (
    <ErrorBoundary type="converter">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: commonT("nav.time"), href: "/time" },
          { label: t("timezoneConverter") },
        ]}
        className="mb-6"
      />
      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t("timezoneConverter")}</h1>
      <p className="text-lg text-muted-foreground mb-8">{t("timezoneConverterDesc")}</p>

      <Card className="max-w-2xl">
        <CardContent className="space-y-5 p-4 sm:space-y-6 sm:p-8">
          <div className="grid sm:grid-cols-[1fr,auto,1fr] gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("fromLabel")}</label>
              <Select value={fromTz} onValueChange={setFromTz}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {timezones.map((tz) => (
                    <SelectItem key={tz.id} value={tz.id}>
                      {getCurrentAbbreviation(tz.name)} — {tz.name.split("/").pop()?.replace("_", " ")} ({tz.offset})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="ghost" size="icon" onClick={swap} className="mx-auto mb-0.5 rotate-90 sm:mx-0 sm:rotate-0" aria-label={t("swapLabel")}>
              <ArrowLeftRight className="h-5 w-5" />
            </Button>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("toLabel")}</label>
              <Select value={toTz} onValueChange={setToTz}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {timezones.map((tz) => (
                    <SelectItem key={tz.id} value={tz.id}>
                      {getCurrentAbbreviation(tz.name)} — {tz.name.split("/").pop()?.replace("_", " ")} ({tz.offset})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("dateLabel")}</label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("timeLabel")}</label>
              <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
          </div>

          {result && (
            <div className="space-y-2 rounded-2xl border border-primary/10 bg-primary/5 p-4 text-center sm:p-6">
              <div className="flex flex-col items-center justify-center gap-1 text-xs text-muted-foreground sm:flex-row sm:gap-4 sm:text-sm">
                <span>{fromTimezone?.name.split("/").pop()?.replace("_", " ")} ({result.fromAbbr}, UTC{result.fromOffset})</span>
                <ArrowLeftRight className="h-4 w-4 shrink-0 rotate-90 sm:rotate-0" />
                <span>{toTimezone?.name.split("/").pop()?.replace("_", " ")} ({result.toAbbr}, UTC{result.toOffset})</span>
              </div>
              <p className="break-words text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">{result.time}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
    </ErrorBoundary>
  );
}
