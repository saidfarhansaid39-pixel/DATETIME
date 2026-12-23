"use client";
import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { cities } from "@/lib/data";

function offsetMinutes(tz: string, date: Date): number {
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "longOffset" }).formatToParts(date);
    const value = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT";
    const match = value.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
    if (!match) return 0;
    const sign = match[1] === "-" ? -1 : 1;
    return sign * (Number(match[2]) * 60 + Number(match[3] || 0));
  } catch { return 0; }
}

const options = [...cities].sort((a, b) => b.population - a.population).slice(0, 400);

export default function Client() {
  const t = useTranslations("time");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [a, setA] = useState("new-york");
  const [b, setB] = useState("london");
  const [now, setNow] = useState(() => new Date(Date.UTC(2026, 0, 1, 0, 0, 0)));
  useEffect(() => { setNow(new Date()); const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);

  const ca = options.find((c) => c.slug === a) ?? options[0];
  const cb = options.find((c) => c.slug === b) ?? options[1];
  const info = useMemo(() => {
    if (!ca || !cb) return null;
    const oa = offsetMinutes(ca.timezone, now);
    const ob = offsetMinutes(cb.timezone, now);
    const diffMinutes = oa - ob;
    const localA = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: ca.timezone }).format(now);
    const localB = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: cb.timezone }).format(now);
    return { oa, ob, diffMinutes, localA, localB };
  }, [ca, cb, now]);

  const fmtOffset = (m: number) => {
    const sign = m < 0 ? "-" : "+";
    const abs = Math.abs(m);
    return `UTC${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
  };
  const fmtDiff = (m: number) => {
    if (m === 0) return te("sameTime");
    const abs = Math.abs(m);
    const h = Math.floor(abs / 60);
    const min = abs % 60;
    const partsText = [];
    if (h) partsText.push(`${h} ${h === 1 ? te("hour") : te("hoursLabel").toLowerCase()}`);
    if (min) partsText.push(`${min} ${min === 1 ? te("minute") : te("minutesLabel").toLowerCase()}`);
    const text = partsText.join(" ");
    return m > 0 ? `${text} ${te("ahead")}` : `${text} ${te("behind")}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.time"), href: "/time" }, { label: t("timeDifference") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("timeDifference")}</h1>
      <p className="text-muted-foreground mb-8">{t("timeDifferenceDesc")}</p>
      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="text-sm block">{te("firstCity")}
              <select value={a} onChange={(e) => setA(e.target.value)} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
                {options.map((c) => <option key={c.slug} value={c.slug}>{c.name}, {c.countryCode}</option>)}
              </select>
            </label>
            <label className="text-sm block">{te("secondCity")}
              <select value={b} onChange={(e) => setB(e.target.value)} className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
                {options.map((c) => <option key={c.slug} value={c.slug}>{c.name}, {c.countryCode}</option>)}
              </select>
            </label>
          </div>
          {info && ca && cb && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-border bg-primary/5 p-5">
                <p className="font-semibold text-lg">{ca.name}</p>
                <p className="text-xs text-muted-foreground mb-3">{ca.countryName} · {ca.timezone}</p>
                <p className="text-3xl font-mono font-bold tabular-nums">{info.localA}</p>
                <p className="text-sm text-muted-foreground mt-1">{fmtOffset(info.oa)}</p>
              </div>
              <div className="rounded-xl border border-border bg-primary/5 p-5">
                <p className="font-semibold text-lg">{cb.name}</p>
                <p className="text-xs text-muted-foreground mb-3">{cb.countryName} · {cb.timezone}</p>
                <p className="text-3xl font-mono font-bold tabular-nums">{info.localB}</p>
                <p className="text-sm text-muted-foreground mt-1">{fmtOffset(info.ob)}</p>
              </div>
            </div>
          )}
          {info && ca && cb && (
            <div className="rounded-xl border border-primary/30 bg-primary/10 p-6 text-center">
              <p className="text-sm text-muted-foreground">{ca.name} is</p>
              <p className="text-2xl sm:text-3xl font-bold">{fmtDiff(info.diffMinutes)}</p>
              <p className="text-sm text-muted-foreground mt-1">relative to {cb.name}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
