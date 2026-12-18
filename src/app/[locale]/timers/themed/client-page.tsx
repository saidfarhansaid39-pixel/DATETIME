"use client";
import { useEffect, useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
type Theme = { name: string; emoji: string; month: number; day: number };
const themes: Theme[] = [
  { name: "New Year", emoji: "🎊", month: 1, day: 1 },
  { name: "Christmas", emoji: "🎄", month: 12, day: 25 },
  { name: "Halloween", emoji: "🎃", month: 10, day: 31 },
  { name: "Valentine's Day", emoji: "💝", month: 2, day: 14 },
  { name: "Independence Day (US)", emoji: "🎆", month: 7, day: 4 },
  { name: "April Fools' Day", emoji: "🤡", month: 4, day: 1 },
];
function next(t: Theme, now: Date) {
  let year = now.getFullYear();
  const target = new Date(year, t.month - 1, t.day, 0, 0, 0);
  if (target.getTime() <= now.getTime()) { year++; }
  return new Date(year, t.month - 1, t.day);
}
export default function Client() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  return (<div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"><Breadcrumbs items={[{ label: "Timers", href: "/timers" }, { label: "Themed Countdowns" }]} className="mb-6" /><h1 className="text-3xl sm:text-4xl font-bold mb-4">Themed Countdowns</h1><p className="text-muted-foreground mb-8">Live countdowns to popular dates around the world.</p><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{themes.map((t) => { const target = next(t, now); const days = Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 86400000)); return (<Card key={t.name}><CardContent className="p-6"><div className="text-3xl mb-2">{t.emoji}</div><p className="font-semibold text-lg">{t.name}</p><p className="text-sm text-muted-foreground">{new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(target)}</p><p className="text-3xl font-bold mt-4">{days}<span className="text-base font-normal text-muted-foreground"> days</span></p><Link href={`/timers/countdown`} className="inline-block mt-3 text-sm text-primary hover:underline">Create your own →</Link></CardContent></Card>); })}</div></div>);
}
