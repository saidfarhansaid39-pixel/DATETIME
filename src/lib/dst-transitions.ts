import { getTimeZoneOffsetMinutes } from "@/lib/time-utils";

export interface TimeZoneTransition {
  timeZone: string;
  utcMs: number;
  utcDate: string;
  utcTime: string;
  localDate: string;
  localTimeBefore: string;
  localTimeAfter: string;
  offsetBeforeMinutes: number;
  offsetAfterMinutes: number;
  deltaMinutes: number;
  type: "spring-forward" | "fall-back";
}

export interface WorldTimeChange extends TimeZoneTransition {
  timezoneId: string;
  timezoneName: string;
  countryCode?: string;
  countryName?: string;
  region?: string;
  representativeCity?: string;
  representativeCitySlug?: string;
}

const STEP_MS = 24 * 3600000;

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function formatClock(hour: number, minute: number): string {
  return `${pad(hour)}:${pad(minute)}`;
}

/** Wall-clock date/time obtained by applying a fixed UTC offset to a UTC instant. */
function wallClockAt(utcMs: number, offsetMinutes: number): { date: string; time: string } {
  const shifted = new Date(utcMs + offsetMinutes * 60000);
  return {
    date: `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`,
    time: formatClock(shifted.getUTCHours(), shifted.getUTCMinutes()),
  };
}

/**
 * Finds exact UTC-offset transitions for an IANA time zone within [startYear, endYear]
 * using the host's IANA tzdb via Intl.DateTimeFormat. Handles northern and southern
 * hemispheres, half-hour offsets, and zones with multiple transitions per year.
 */
export function getTimeZoneTransitions(
  timeZone: string,
  startYear: number,
  endYear: number = startYear
): TimeZoneTransition[] {
  const out: TimeZoneTransition[] = [];
  const seen = new Set<number>();
  const firstYear = Math.min(startYear, endYear);
  const lastYear = Math.max(startYear, endYear);

  for (let year = firstYear; year <= lastYear; year++) {
    const start = Date.UTC(year, 0, 1, 0, 0, 0);
    const end = Date.UTC(year + 1, 0, 1, 0, 0, 0);
    let lo = start;
    let loOffset = getTimeZoneOffsetMinutes(new Date(lo), timeZone);

    for (let t = start + STEP_MS; t <= end; t += STEP_MS) {
      const hiOffset = getTimeZoneOffsetMinutes(new Date(t), timeZone);
      if (hiOffset !== loOffset) {
        // Bisect to the millisecond where the offset changes.
        let a = lo;
        let b = t;
        while (b - a > 1) {
          const m = Math.floor((a + b) / 2);
          if (getTimeZoneOffsetMinutes(new Date(m), timeZone) === loOffset) a = m;
          else b = m;
        }
        if (!seen.has(b)) {
          seen.add(b);
          const utc = new Date(b);
          const deltaMinutes = hiOffset - loOffset;
          const before = wallClockAt(b, loOffset);
          const after = wallClockAt(b, hiOffset);
          out.push({
            timeZone,
            utcMs: b,
            utcDate: `${utc.getUTCFullYear()}-${pad(utc.getUTCMonth() + 1)}-${pad(utc.getUTCDate())}`,
            utcTime: formatClock(utc.getUTCHours(), utc.getUTCMinutes()),
            localDate: after.date,
            localTimeBefore: before.time,
            localTimeAfter: after.time,
            offsetBeforeMinutes: loOffset,
            offsetAfterMinutes: hiOffset,
            deltaMinutes,
            type: deltaMinutes > 0 ? "spring-forward" : "fall-back",
          });
        }
        lo = b;
        loOffset = hiOffset;
      } else {
        lo = t;
      }
    }
  }
  return out;
}

const transitionListCache = new Map<string, TimeZoneTransition[]>();

function getCachedTransitions(timeZone: string, startYear: number, endYear: number): TimeZoneTransition[] {
  const key = `${timeZone}:${startYear}:${endYear}`;
  const hit = transitionListCache.get(key);
  if (hit) return hit;
  const list = getTimeZoneTransitions(timeZone, startYear, endYear);
  transitionListCache.set(key, list);
  return list;
}

export function getNextTimeZoneTransition(
  timeZone: string,
  from: Date = new Date()
): TimeZoneTransition | null {
  const year = from.getUTCFullYear();
  const transitions = getCachedTransitions(timeZone, year, year + 1);
  return transitions.find((t) => t.utcMs > from.getTime()) ?? null;
}
