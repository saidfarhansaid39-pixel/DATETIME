"use client";

import { useState, useEffect, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { timezones } from "@/lib/data";

interface Props {
  cityName: string;
  cityTimezone: string;
  citySlug: string;
}

interface CityOption {
  slug: string;
  name: string;
  countryName: string;
  timezone: string;
}

const COMMON_CITIES: CityOption[] = [
  { slug: "new-york", name: "New York", countryName: "United States", timezone: "America/New_York" },
  { slug: "london", name: "London", countryName: "United Kingdom", timezone: "Europe/London" },
  { slug: "tokyo", name: "Tokyo", countryName: "Japan", timezone: "Asia/Tokyo" },
  { slug: "dubai", name: "Dubai", countryName: "United Arab Emirates", timezone: "Asia/Dubai" },
  { slug: "paris", name: "Paris", countryName: "France", timezone: "Europe/Paris" },
  { slug: "sydney", name: "Sydney", countryName: "Australia", timezone: "Australia/Sydney" },
  { slug: "mumbai", name: "Mumbai", countryName: "India", timezone: "Asia/Kolkata" },
  { slug: "beijing", name: "Beijing", countryName: "China", timezone: "Asia/Shanghai" },
  { slug: "berlin", name: "Berlin", countryName: "Germany", timezone: "Europe/Berlin" },
  { slug: "moscow", name: "Moscow", countryName: "Russia", timezone: "Europe/Moscow" },
  { slug: "los-angeles", name: "Los Angeles", countryName: "United States", timezone: "America/Los_Angeles" },
  { slug: "chicago", name: "Chicago", countryName: "United States", timezone: "America/Chicago" },
  { slug: "toronto", name: "Toronto", countryName: "Canada", timezone: "America/Toronto" },
  { slug: "sao-paulo", name: "São Paulo", countryName: "Brazil", timezone: "America/Sao_Paulo" },
  { slug: "istanbul", name: "Istanbul", countryName: "Turkey", timezone: "Europe/Istanbul" },
  { slug: "seoul", name: "Seoul", countryName: "South Korea", timezone: "Asia/Seoul" },
  { slug: "singapore", name: "Singapore", countryName: "Singapore", timezone: "Asia/Singapore" },
  { slug: "hong-kong", name: "Hong Kong", countryName: "Hong Kong", timezone: "Asia/Hong_Kong" },
];

export function CompareTime({ cityName, cityTimezone: tzName, citySlug }: Props) {
  const te = useTranslations("toolExtras");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<CityOption | null>(null);
  const [timeLeft, setTimeLeft] = useState("");
  const [timeRight, setTimeRight] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return COMMON_CITIES;
    const q = search.toLowerCase();
    return COMMON_CITIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.countryName.toLowerCase().includes(q)
    );
  }, [search]);

  const localTz = useMemo(() => timezones.find((tz) => tz.name === tzName), [tzName]);
  const compareTz = useMemo(
    () => (selected ? timezones.find((tz) => tz.name === selected.timezone) : null),
    [selected]
  );

  const diffLabel = useMemo(() => {
    if (!localTz || !compareTz) return "";
    const diff = compareTz.offsetMinutes - localTz.offsetMinutes;
    if (diff === 0) return "Same time";
    const abs = Math.abs(diff);
    const hr = Math.floor(abs / 60);
    const min = abs % 60;
    const dir = diff > 0 ? "ahead" : "behind";
    return min > 0 ? `${hr}h ${min}m ${dir}` : `${hr}h ${dir}`;
  }, [localTz, compareTz]);

  useEffect(() => {
    const update = () => {
      const d = new Date();
      try {
        setTimeLeft(
          d.toLocaleTimeString("en-US", { timeZone: tzName, hour: "2-digit", minute: "2-digit", hour12: true })
        );
      } catch { setTimeLeft("--"); }
      if (selected) {
        try {
          setTimeRight(
            d.toLocaleTimeString("en-US", { timeZone: selected.timezone, hour: "2-digit", minute: "2-digit", hour12: true })
          );
        } catch { setTimeRight("--"); }
      }
    };
    update();
    const interval = setInterval(update, 10000);
    return () => clearInterval(interval);
  }, [tzName, selected]);

  return (
    <Card className="mb-6">
      <CardContent className="p-4 sm:p-6">
        <h2 className="text-lg font-semibold mb-2">{te("compareTime")}</h2>
        <p className="text-sm text-muted-foreground mb-4">
          {te("compareTimeDesc", { city: cityName })}
        </p>

        <Input
          type="text"
          placeholder={te("searchForCity")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-3"
        />

        {search && (
          <div className="max-h-40 overflow-y-auto mb-3 space-y-1 border rounded-lg p-1">
            {filtered.map((c) => (
              <button
                key={c.slug}
                onClick={() => { setSelected(c); setSearch(""); }}
                className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-muted transition-colors"
              >
                <span className="font-medium">{c.name}</span>
                <span className="text-muted-foreground ml-1">({c.countryName})</span>
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="text-xs text-muted-foreground px-3 py-2">{te("noCitiesFound")}</p>
            )}
          </div>
        )}

        {selected && (
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div className="text-center">
              <p className="font-semibold">{cityName}</p>
              <p className="text-2xl font-bold tabular-nums">{timeLeft}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-1">{diffLabel}</p>
              <p className="text-lg">⟷</p>
            </div>
            <div className="text-center">
              <p className="font-semibold">{selected.name}</p>
              <p className="text-2xl font-bold tabular-nums">{timeRight}</p>
            </div>
          </div>
        )}

        {!selected && (
          <div className="flex gap-2 flex-wrap">
            {COMMON_CITIES.slice(0, 6).map((c) => (
              <button
                key={c.slug}
                onClick={() => setSelected(c)}
                className="px-3 py-1.5 text-xs rounded-full border border-border hover:bg-muted transition-colors"
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        {selected && (
          <button
            onClick={() => setSelected(null)}
            className="mt-3 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Clear selection
          </button>
        )}
      </CardContent>
    </Card>
  );
}
