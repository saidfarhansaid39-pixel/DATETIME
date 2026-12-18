"use client";
import { useEffect, useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function parts(target: Date, now: Date) {
  const diff = Math.max(0, target.getTime() - now.getTime());
  const s = Math.floor(diff / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60, done: diff <= 0 };
}

export default function CountdownClient() {
  const [name, setName] = useState("My event");
  const [date, setDate] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 7); return d.toISOString().slice(0,16); });
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  const t = new Date(date);
  const p = parts(t, now);
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Timers", href: "/timers" }, { label: "Countdown" }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">Countdown to Any Date</h1>
      <p className="text-muted-foreground mb-8">Create a live countdown to your event.</p>
      <Card><CardContent className="p-6 space-y-4">
        <label className="text-sm block">Event name<Input value={name} onChange={e=>setName(e.target.value)} /></label>
        <label className="text-sm block">Date and time<Input type="datetime-local" value={date} onChange={e=>setDate(e.target.value)} /></label>
        <div className="text-center pt-4">
          <p className="text-lg font-medium mb-4">{name || "Countdown"}</p>
          {p.done ? <p className="text-2xl font-bold">The time has arrived!</p> : (
            <div className="grid grid-cols-4 gap-3">
              {[ ["Days",p.days],["Hours",p.hours],["Minutes",p.minutes],["Seconds",p.seconds] ].map(([l,v])=> (
                <div key={String(l)} className="rounded-xl bg-primary/5 border p-4"><div className="text-3xl font-bold tabular-nums">{v as number}</div><div className="text-xs text-muted-foreground">{l as string}</div></div>
              ))}
            </div>
          )}
        </div>
      </CardContent></Card>
    </div>
  );
}
