import { formatClockParts } from "@/lib/clock-format";
import { LiveClockClient, LiveMinuteClockClient } from "./live-clock-client";

export function LiveClock({ timezone, className = "" }: { timezone: string; className?: string }) {
  const initial = formatClockParts(timezone, new Date(), true);
  return (
    <LiveClockClient
      timezone={timezone}
      className={className}
      initialTime={initial.time}
      initialDate={initial.date}
    />
  );
}

export function LiveMinuteClock({ timezone }: { timezone: string }) {
  const initial = formatClockParts(timezone, new Date(), false);
  return (
    <LiveMinuteClockClient
      timezone={timezone}
      initialTime={initial.time}
      initialDate={initial.date}
    />
  );
}
