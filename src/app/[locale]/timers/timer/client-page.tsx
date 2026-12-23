"use client";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function fmt(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export default function TimerClient() {
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const [remaining, setRemaining] = useState(5 * 60 * 1000);
  const [running, setRunning] = useState(false);
  const endRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const left = endRef.current - Date.now();
      if (left <= 0) { setRemaining(0); setRunning(false); try { void new AudioContext().close(); } catch {} alert(te("timerFinished")); return; }
      setRemaining(left);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [running]);

  const apply = () => { const ms = ((hours * 3600) + (minutes * 60) + seconds) * 1000; setRemaining(ms); setRunning(false); };
  const start = () => { if (remaining <= 0) return; endRef.current = Date.now() + remaining; setRunning(true); };
  const stop = () => setRunning(false);
  const reset = () => { setRunning(false); const ms = ((hours * 3600) + (minutes * 60) + seconds) * 1000; setRemaining(ms); };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.timers"), href: "/timers" }, { label: te("timerTitle") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{te("timerTitle")}</h1>
      <p className="text-muted-foreground mb-8">{te("timerDesc")}</p>
      <Card><CardContent className="p-8 space-y-6 text-center">
        <div className="text-5xl sm:text-7xl font-mono font-bold tabular-nums">{fmt(remaining)}</div>
        <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto text-left">
          <label className="text-sm">{te("hoursShort")}<Input type="number" min={0} value={hours} onChange={e=>setHours(Number(e.target.value||0))} /></label>
          <label className="text-sm">{te("minutesShort")}<Input type="number" min={0} max={59} value={minutes} onChange={e=>setMinutes(Number(e.target.value||0))} /></label>
          <label className="text-sm">{te("secondsShort")}<Input type="number" min={0} max={59} value={seconds} onChange={e=>setSeconds(Number(e.target.value||0))} /></label>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="outline" onClick={apply}>{te("setLabel")}</Button>
          {!running ? <Button onClick={start}>{te("startLabel")}</Button> : <Button variant="secondary" onClick={stop}>{te("pause")}</Button>}
          <Button variant="ghost" onClick={reset}>{te("reset")}</Button>
        </div>
      </CardContent></Card>
    </div>
  );
}
