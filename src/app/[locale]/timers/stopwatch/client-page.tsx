"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function fmt(ms: number) {
  const total = Math.max(0, Math.floor(ms));
  const h = Math.floor(total / 3600000);
  const m = Math.floor((total % 3600000) / 60000);
  const s = Math.floor((total % 60000) / 1000);
  const cs = Math.floor((total % 1000) / 10);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${h > 0 ? pad(h) + ":" : ""}${pad(m)}:${pad(s)}.${pad(cs)}`;
}

export default function StopwatchClient() {
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const startRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      setElapsed(Date.now() - startRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [running]);

  const start = () => { startRef.current = Date.now() - elapsed; setRunning(true); };
  const stop = () => setRunning(false);
  const reset = () => { setRunning(false); setElapsed(0); setLaps([]); };
  const lap = () => { if (running) setLaps((l) => [elapsed, ...l]); };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.timers"), href: "/timers" }, { label: te("stopwatchTitle") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{te("stopwatchTitle")}</h1>
      <p className="text-muted-foreground mb-8">{te("stopwatchDesc")}</p>
      <Card>
        <CardContent className="p-8 text-center space-y-6">
          <div className="text-5xl sm:text-7xl font-mono font-bold tabular-nums">{fmt(elapsed)}</div>
          <div className="flex flex-wrap justify-center gap-3">
            {!running ? <Button onClick={start}>{te("startLabel")}</Button> : <Button variant="secondary" onClick={stop}>{te("stop")}</Button>}
            <Button variant="outline" onClick={lap} disabled={!running}>{te("lap")}</Button>
            <Button variant="ghost" onClick={reset}>{te("reset")}</Button>
          </div>
        </CardContent>
      </Card>
      {laps.length > 0 && (
        <Card className="mt-6">
          <CardContent className="p-4">
            <h2 className="font-semibold mb-3">{te("laps")}</h2>
            <ul className="space-y-2 text-sm font-mono">
              {laps.map((l, i) => (
                <li key={i} className="flex justify-between border-b border-border/50 pb-1"><span>{te("lap")} {laps.length - i}</span><span>{fmt(l)}</span></li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
