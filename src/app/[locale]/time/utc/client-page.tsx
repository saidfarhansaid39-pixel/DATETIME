"use client";
import { useEffect, useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";

export default function Client() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 250); return () => clearInterval(id); }, []);
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now);
  const date = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", year: "numeric", month: "long", day: "numeric" }).format(now);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Time", href: "/time" }, { label: "UTC Time" }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">UTC Time</h1>
      <p className="text-muted-foreground mb-8">Coordinated Universal Time is the world's primary time standard. All time zones are expressed as offsets from UTC.</p>
      <Card><CardContent className="p-8 text-center space-y-4">
        <div className="text-5xl sm:text-7xl font-mono font-bold tabular-nums">{time}</div>
        <p className="text-lg text-muted-foreground">{date} (UTC)</p>
        <div className="grid grid-cols-2 gap-4 max-w-md mx-auto pt-4 border-t">
          <div><p className="text-sm text-muted-foreground">Unix timestamp</p><p className="font-mono font-semibold tabular-nums">{Math.floor(now.getTime() / 1000)}</p></div>
          <div><p className="text-sm text-muted-foreground">ISO 8601</p><p className="font-mono font-semibold">{now.toISOString()}</p></div>
        </div>
      </CardContent></Card>
    </div>
  );
}
