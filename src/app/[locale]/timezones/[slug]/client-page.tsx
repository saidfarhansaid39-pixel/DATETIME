"use client";

import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { timezones, getTimezoneSlug, getCitiesByTimezone, countries } from "@/lib/data";
import { notFound } from "next/navigation";
import { useState, useEffect } from "react";

function getDSTInfo(tzName: string): { hasDST: boolean; currentOffset: string; standardOffset: string; dstOffset: string | null } {
  const jan = new Date(new Date().getFullYear(), 0, 1);
  const jul = new Date(new Date().getFullYear(), 6, 1);
  const janOff = -new Date(jan.toLocaleString("sv-SE", { timeZone: tzName }) + "Z").getTimezoneOffset();
  const julOff = -new Date(jul.toLocaleString("sv-SE", { timeZone: tzName }) + "Z").getTimezoneOffset();
  const janOffset = (new Date(jan.toLocaleString("sv-SE", { timeZone: tzName }) + "Z").getTime() - jan.getTime()) / 60000;
  const julOffset = (new Date(jul.toLocaleString("sv-SE", { timeZone: tzName }) + "Z").getTime() - jul.getTime()) / 60000;
  const hasDST = janOffset !== julOffset;
  return {
    hasDST,
    currentOffset: jan.toLocaleString("en-US", { timeZone: tzName, timeZoneName: "short" }).split(" ").pop() || "",
    standardOffset: `UTC${janOffset >= 0 ? "+" : ""}${janOffset / 60}`,
    dstOffset: hasDST ? `UTC${julOffset >= 0 ? "+" : ""}${julOffset / 60}` : null,
  };
}

export default function TimezonesSlugClient() {
  const params = useParams();
  const locale = useLocale();
  const slug = params.slug as string;
  const t = useTranslations("timezones");
  const te = useTranslations("toolExtras");
  const commonT = useTranslations("common");
  const [currentTime, setCurrentTime] = useState("");
  const [liveTzInfo, setLiveTzInfo] = useState<{ abbreviation: string; dst: boolean; utcOffset: string; rawOffset: number; datetime: string } | null>(null);

  const timezone = timezones.find((tz) => getTimezoneSlug(tz) === slug);
  if (!timezone) notFound();

  const tzCities = getCitiesByTimezone(timezone.name);
  const tzCountries = [...new Set(tzCities.map((c) => c.countryCode))].map((code) => countries.find((c) => c.code === code)).filter(Boolean);
  const nearbyTimezones = timezones.filter((tz) => Math.abs(tz.offsetMinutes - timezone.offsetMinutes) <= 60 && tz.id !== timezone.id).slice(0, 8);

  useEffect(() => {
    const update = () => {
      try {
        setCurrentTime(
          new Date().toLocaleString("en-US", {
            timeZone: timezone.name,
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
          })
        );
      } catch {
        setCurrentTime("N/A");
      }
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [timezone]);

  useEffect(() => {
    fetch(`/api/timezone/info?tz=${encodeURIComponent(timezone.name)}`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data?.timezone) setLiveTzInfo(data);
      })
      .catch(() => {});
  }, [timezone.name]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: t("title"), href: "/timezones" }, { label: timezone.name.split("/").pop()?.replace(/_/g, " ") || "" }]} className="mb-6" />

      <div className="grid lg:grid-cols-[1fr,300px] gap-8">
        <div>
          <div className="mb-6">
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">{timezone.name.split("/").pop()?.replace(/_/g, " ") || timezone.name}</h1>
            <p className="text-muted-foreground">{timezone.name}</p>
          </div>

          {/* Current Time */}
          <Card className="mb-6">
            <CardContent className="p-4 sm:p-8 text-center">
              <p className="text-sm text-muted-foreground mb-1">{t("currentTime")}</p>
              <p className="text-4xl sm:text-5xl font-bold tabular-nums tracking-tight">{currentTime || "--:--:--"}</p>
            </CardContent>
          </Card>

          {/* TZ Info Grid */}
          <div className="grid sm:grid-cols-3 gap-4 mb-6">
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{t("abbreviation")}</p><p className="font-semibold text-lg">{timezone.abbreviation}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{t("utcOffset")}</p><p className="font-semibold text-lg">{timezone.offset}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">{t("offsetMinutes")}</p><p className="font-semibold text-lg">{timezone.offsetMinutes >= 0 ? "+" : ""}{timezone.offsetMinutes}</p></CardContent></Card>
          </div>

          {/* Cities */}
          {tzCities.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">{t("citiesInTimezone")}</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                 {tzCities.map((city, index) => (
                   <Link key={`${city.slug}-${index}`} href={`/time/city/${city.slug}`}>
                     <Card className="hover:border-primary/20 transition-all group">
                       <CardContent className="p-4">
                         <CardTitle className="text-sm group-hover:text-primary">{city.name}</CardTitle>
                         <CardDescription className="text-xs">{city.countryName}</CardDescription>
                       </CardContent>
                     </Card>
                   </Link>
                 ))}
               </div>
             </div>
           )}
           
          {/* Countries */}
          {tzCountries.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">{t("countriesUsing")}</h2>
              <div className="flex flex-wrap gap-2">
                {tzCountries.map((c) => c && (
                  <Link key={c.code} href={`/countries/${c.name.toLowerCase().replace(/\s+/g, "-")}`}>
                    <Badge variant="secondary" className="text-sm cursor-pointer hover:bg-accent">
                      {c.flag} {c.name}
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* DST Info */}
          <Card className="mb-8">
            <CardContent className="p-4 sm:p-6">
              <h2 className="text-lg font-semibold mb-2">{t("dstInfo")}</h2>
              {(() => {
                const dst = getDSTInfo(timezone.name);
                return (
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p><span className="font-medium">{t("dstObserved")}:</span> {dst.hasDST ? t("yes") : t("no")}</p>
                    <p><span className="font-medium">{t("currentOffset")}:</span> {dst.currentOffset} ({dst.standardOffset})</p>
                    {dst.dstOffset && <p><span className="font-medium">{t("dstOffset")}:</span> {dst.dstOffset}</p>}
                  </div>
                );
              })()}
            </CardContent>
          </Card>

          {liveTzInfo && (
            <Card className="mb-8">
              <CardContent className="p-4 sm:p-6">
                <h2 className="text-lg font-semibold mb-2">{te("liveTimezoneData")}</h2>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p><span className="font-medium">{t("abbreviation")}:</span> {liveTzInfo.abbreviation}</p>
                  <p><span className="font-medium">{te("dstActive")}:</span> {liveTzInfo.dst ? t("yes") : t("no")}</p>
                  <p><span className="font-medium">{t("utcOffset")}:</span> {liveTzInfo.utcOffset}</p>
                  <p><span className="font-medium">{te("standardOffset")}:</span> UTC{liveTzInfo.rawOffset >= 0 ? "+" : ""}{(liveTzInfo.rawOffset / 3600).toFixed(1)}h</p>
                  <p><span className="font-medium">{t("serverTime")}:</span> {new Date(liveTzInfo.datetime).toLocaleString(locale, { timeZone: timezone.name })}</p>
                </div>
                <p className="text-xs text-muted-foreground mt-2">{te("liveFromIana")}</p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardContent className="p-5">
              <h3 className="font-semibold mb-3">{commonT("quickLinks")}</h3>
              <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                <Link href="/time/timezone-converter">🔄 {commonT("time.timezoneConverter")}</Link>
              </Button>
              <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                <Link href="/time/world-clock">🕐 {commonT("time.worldClock")}</Link>
              </Button>
              <Button variant="ghost" size="sm" className="w-full justify-start" asChild>
                <Link href="/time/meeting-planner">🤝 {commonT("time.meetingPlanner")}</Link>
              </Button>
            </CardContent>
          </Card>

          {nearbyTimezones.length > 0 && (
            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold mb-3">{t("relatedTimezones")}</h3>
                <div className="space-y-1">
                  {nearbyTimezones.map((tz) => (
                    <Link key={tz.id} href={`/timezones/${getTimezoneSlug(tz)}`} className="block text-sm text-muted-foreground hover:text-foreground transition-colors py-1">
                      {tz.abbreviation} — {tz.name.split("/").pop()?.replace(/_/g, " ")} ({tz.offset})
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
