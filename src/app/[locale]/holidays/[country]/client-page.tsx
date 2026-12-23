"use client";

import { useState, useMemo, useEffect } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { countries } from "@/lib/data";
import { notFound } from "next/navigation";
import { getHolidaysByYear } from "@/data/holidays";

const YEARS = [2026, 2027, 2028, 2029, 2030];

interface LiveHoliday {
  date: string;
  name: string;
  localName: string;
  types: string[];
}

export default function CountryHolidaysClient() {
  const params = useParams();
  const countryCode = params.country as string;
  const t = useTranslations("holidays");
  const te = useTranslations("toolExtras");

  const country = countries.find((c) => c.code === countryCode.toUpperCase());

  if (!country) notFound();

  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [search, setSearch] = useState("");
  const [liveHolidays, setLiveHolidays] = useState<LiveHoliday[] | null>(null);
  const [liveLoading, setLiveLoading] = useState(false);

  const allHolidays = useMemo(() => {
    return YEARS.flatMap((year) =>
      getHolidaysByYear(year).filter((h) =>
        h.countries.some((cc: string) => cc.toUpperCase() === countryCode.toUpperCase())
      )
    );
  }, [countryCode]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (!active) return;
      setLiveLoading(true);
      fetch(`/api/holidays?country=${countryCode}&year=${selectedYear}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!active) return;
          setLiveHolidays(data?.holidays?.length ? data.holidays : null);
        })
        .catch(() => {
          if (active) setLiveHolidays(null);
        })
        .finally(() => {
          if (active) setLiveLoading(false);
        });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [countryCode, selectedYear]);

  const activeHolidays = liveHolidays && liveHolidays.length > 0 ? liveHolidays : allHolidays.filter((h) => h.date.startsWith(String(selectedYear)));

  const filteredHolidays = useMemo(() => {
    return (activeHolidays || []).filter(
      (h) => search === "" || h.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [activeHolidays, search]);

  return (
    <ErrorBoundary>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: t("title"), href: "/holidays" },
            { label: country.name, href: `/holidays/${countryCode}` },
          ]}
        />

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-6 mb-2">
          {country.flag} {t("yearly", { country: country.name, year: selectedYear })}
        </h1>
        <p className="text-muted-foreground mb-6">
          {country.name} · {country.code}
        </p>

        <div className="flex flex-wrap gap-3 mb-6">
          {YEARS.map((year) => (
            <button
              key={year}
              onClick={() => setSelectedYear(year)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedYear === year
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted hover:bg-muted/80"
              }`}
            >
              {year}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          <a
            href={`/api/holidays/ical?country=${countryCode}&year=${selectedYear}`}
            download
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-muted hover:bg-muted/80 transition-colors"
          >
            Download {selectedYear} Calendar
          </a>
        </div>

        {filteredHolidays.length > 5 && (
          <Input
            placeholder={`Search holidays in ${country.name}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm mb-6"
          />
        )}

        {liveLoading && <p className="text-muted-foreground text-sm">{te("loadingLiveHolidayData")}</p>}

        {!liveLoading && filteredHolidays.length === 0 ? (
          <p className="text-muted-foreground">{te("noHolidaysFound")}</p>
        ) : (
          <div className="space-y-6">
            {liveHolidays && (
              <p className="text-xs text-muted-foreground">Data via Nager API · {filteredHolidays.length} holidays</p>
            )}
            {groupByMonth(filteredHolidays).map(({ month, holidays: monthHolidays }) => {
              const date = new Date(monthHolidays[0].date);
              return (
                <div key={month}>
                  <h2 className="text-xl font-semibold mb-4 capitalize">
                    {date.toLocaleString("default", { month: "long", year: "numeric" })}
                  </h2>
                  <div className="space-y-2">
                    {monthHolidays.map((h, i) => (
                      <Card key={`${h.date}-${h.name}-${i}`}>
                        <CardContent className="p-4 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <span className="text-sm font-medium text-muted-foreground w-10">
                              {new Date(h.date).getDate()}
                            </span>
                            <span className="font-medium">{h.name}</span>
                            {"localName" in h && h.localName !== h.name && (
                              <span className="text-xs text-muted-foreground">({h.localName})</span>
                            )}
                          </div>
                          <Badge variant="secondary" className="text-xs">{"type" in h ? h.type : ("types" in h ? h.types?.[0] : undefined) || "Public"}</Badge>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}

function groupByMonth<T extends { date: string }>(holidays: T[]) {
  const groups = new Map<string, T[]>();
  for (const h of holidays) {
    const month = h.date.slice(0, 7);
    if (!groups.has(month)) groups.set(month, []);
    groups.get(month)!.push(h);
  }
  return Array.from(groups.entries()).map(([month, holidays]) => ({ month, holidays }));
}
