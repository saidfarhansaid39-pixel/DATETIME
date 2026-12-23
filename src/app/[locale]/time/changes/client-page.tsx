"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatUtcOffset } from "@/lib/time-utils";
import type { WorldTimeChange } from "@/lib/dst-transitions";

interface TimeChangesClientProps {
  initialYear: number;
  years: number[];
  dataByYear: Record<number, WorldTimeChange[]>;
}

export default function TimeChangesClient({ initialYear, years, dataByYear }: TimeChangesClientProps) {
  const te = useTranslations("toolExtras");
  const commonT = useTranslations("common");

  const [year, setYear] = useState(String(initialYear));
  const [region, setRegion] = useState("all");
  const [direction, setDirection] = useState("all");
  const [query, setQuery] = useState("");

  const allChanges = useMemo(() => dataByYear[Number(year)] ?? [], [dataByYear, year]);

  const regions = useMemo(
    () => [...new Set(allChanges.map((c) => c.region).filter((r): r is string => Boolean(r)))].sort(),
    [allChanges]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allChanges.filter((c) => {
      if (region !== "all" && c.region !== region) return false;
      if (direction !== "all" && c.type !== direction) return false;
      if (q) {
        const haystack = `${c.timezoneName} ${c.countryName ?? ""} ${c.representativeCity ?? ""} ${c.countryCode ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allChanges, region, direction, query]);

  const groups = useMemo(() => {
    const map = new Map<string, WorldTimeChange[]>();
    for (const c of filtered) {
      const list = map.get(c.utcDate) ?? [];
      list.push(c);
      map.set(c.utcDate, list);
    }
    return [...map.entries()];
  }, [filtered]);

  const zonesCount = new Set(filtered.map((c) => c.timeZone)).size;
  const forwardCount = filtered.filter((c) => c.type === "spring-forward").length;
  const backCount = filtered.length - forwardCount;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[{ label: commonT("nav.home"), href: "/" }, { label: commonT("nav.time"), href: "/time" }, { label: te("timeChangesTitle") }]}
        className="mb-6"
      />
      <h1 className="text-3xl sm:text-4xl font-bold mb-3">{te("timeChangesTitle")}</h1>
      <p className="text-lg text-muted-foreground mb-6 max-w-3xl">{te("timeChangesDesc")}</p>
      <p className="text-sm text-muted-foreground mb-8 max-w-3xl">{te("timeChangesIntro")}</p>

      <Card className="mb-8">
        <CardContent className="p-4 sm:p-6 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="tc-year">{te("timeChangesYear")}</label>
              <Select value={year} onValueChange={setYear}>
                <SelectTrigger id="tc-year"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {years.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="tc-region">{te("timeChangesRegion")}</label>
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger id="tc-region"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{te("timeChangesAllRegions")}</SelectItem>
                  {regions.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="tc-direction">{te("timeChangesDirection")}</label>
              <Select value={direction} onValueChange={setDirection}>
                <SelectTrigger id="tc-direction"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{te("timeChangesAllDirections")}</SelectItem>
                  <SelectItem value="spring-forward">{te("timeChangesSpringForward")}</SelectItem>
                  <SelectItem value="fall-back">{te("timeChangesFallBack")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="tc-search">{te("timeChangesSearch")}</label>
              <Input id="tc-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={te("timeChangesSearch")} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="rounded-xl bg-primary/5 border border-primary/10 p-3 text-center">
              <p className="text-xs text-muted-foreground">{te("timeChangesTotal")}</p>
              <p className="text-xl font-bold">{filtered.length}</p>
            </div>
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 p-3 text-center">
              <p className="text-xs text-muted-foreground">{te("timeChangesSpringForward")}</p>
              <p className="text-xl font-bold">⏩ {forwardCount}</p>
            </div>
            <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800 p-3 text-center">
              <p className="text-xs text-muted-foreground">{te("timeChangesFallBack")}</p>
              <p className="text-xl font-bold">⏪ {backCount}</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{te("timeChangesZones")}: {zonesCount}</p>
        </CardContent>
      </Card>

      {groups.length === 0 && (
        <Card><CardContent className="p-8 text-center text-muted-foreground">{te("timeChangesNoResults")}</CardContent></Card>
      )}

      <div className="space-y-6">
        {groups.map(([date, changes]) => (
          <section key={date} aria-label={date}>
            <h2 className="text-lg font-semibold mb-3">{date}</h2>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left">
                  <tr>
                    <th className="p-3 font-medium whitespace-nowrap">{te("timeChangesUtcTime")}</th>
                    <th className="p-3 font-medium whitespace-nowrap">{te("timeChangesLocalTime")}</th>
                    <th className="p-3 font-medium">{te("timeChangesZone")}</th>
                    <th className="p-3 font-medium whitespace-nowrap">{te("timeChangesOffset")}</th>
                    <th className="p-3 font-medium whitespace-nowrap">{te("timeChangesDirection")}</th>
                  </tr>
                </thead>
                <tbody>
                  {changes.map((c) => (
                    <tr key={`${c.utcMs}-${c.timeZone}`} className="border-t border-border">
                      <td className="p-3 font-mono whitespace-nowrap">{c.utcTime} UTC</td>
                      <td className="p-3 whitespace-nowrap" dir="ltr">
                        <span className="font-medium">{c.localTimeBefore}</span>
                        <span className="mx-1 text-muted-foreground">→</span>
                        <span className="font-medium">{c.localTimeAfter}</span>
                      </td>
                      <td className="p-3">
                        <div className="font-medium">{c.timezoneName}</div>
                        <div className="text-xs text-muted-foreground">
                          {c.countryName ? `${c.countryName} · ` : ""}
                          {c.representativeCitySlug ? (
                            <Link href={`/time/city/${c.representativeCitySlug}`} className="hover:underline">
                              {c.representativeCity}
                            </Link>
                          ) : c.representativeCity}
                          {" · "}
                          <Link href={`/timezones/${c.timezoneId}`} className="hover:underline">
                            {te("timeChangesViewZone")}
                          </Link>
                        </div>
                      </td>
                      <td className="p-3 whitespace-nowrap font-mono text-xs">
                        {formatUtcOffset(c.offsetBeforeMinutes)} → {formatUtcOffset(c.offsetAfterMinutes)}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <Badge variant={c.type === "spring-forward" ? "default" : "secondary"}>
                          {c.type === "spring-forward" ? te("timeChangesSpringForward") : te("timeChangesFallBack")}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>

      <p className="mt-8 text-xs text-muted-foreground leading-relaxed">
        {te("timeChangesNote")}{" "}
        <Link href="/time/dst-changes" className="text-primary hover:underline">
          {commonT("nav.time")} · DST
        </Link>
      </p>
    </div>
  );
}
