const offsetFormatters = new Map<string, Intl.DateTimeFormat>();
const partsFormatters = new Map<string, Intl.DateTimeFormat>();

function getOffsetFormatter(timeZone: string): Intl.DateTimeFormat {
  let dtf = offsetFormatters.get(timeZone);
  if (!dtf) {
    dtf = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    offsetFormatters.set(timeZone, dtf);
  }
  return dtf;
}

function getPartsFormatter(timeZone: string): Intl.DateTimeFormat {
  let dtf = partsFormatters.get(timeZone);
  if (!dtf) {
    dtf = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short",
      hour12: false,
    });
    partsFormatters.set(timeZone, dtf);
  }
  return dtf;
}

export function getTimeZoneOffsetMinutes(date: Date, timeZone: string): number {
  const dtf = getOffsetFormatter(timeZone);
  const parts = dtf.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) if (p.type !== "literal") map[p.type] = p.value;
  const hour = map.hour === "24" ? 0 : Number(map.hour);
  const asUTC = Date.UTC(Number(map.year), Number(map.month) - 1, Number(map.day), hour, Number(map.minute), Number(map.second));
  return Math.round((asUTC - date.getTime()) / 60000);
}

export function formatUtcOffset(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function getUtcOffsetLabel(date: Date, timeZone: string): string {
  return formatUtcOffset(getTimeZoneOffsetMinutes(date, timeZone));
}

export function isDSTActive(date: Date, timeZone: string): boolean {
  const year = date.getUTCFullYear();
  const jan = getTimeZoneOffsetMinutes(new Date(Date.UTC(year, 0, 1, 12, 0, 0)), timeZone);
  const jul = getTimeZoneOffsetMinutes(new Date(Date.UTC(year, 6, 1, 12, 0, 0)), timeZone);
  if (jan === jul) return false;
  // DST is the offset with greater absolute value in most zones; but southern hemisphere flips.
  // Determine standard offset as the one in winter.
  const std = Math.min(jan, jul); // more negative = further west; DST usually adds +60
  // Better: in northern hemisphere standard is Jan, DST is Jul. In southern, opposite.
  const northernStd = jan;
  const southernStd = jul;
  const current = getTimeZoneOffsetMinutes(date, timeZone);
  // if offsets differ, the one matching "summer" side is DST.
  const dstOffset = jan > jul ? jan : jul; // larger numeric offset (e.g. +2 vs +1, or -4 vs -5)
  // Use hemisphere heuristic: pick the offset that is not the standard for that hemisphere.
  // A zone observes DST now if current != standard. Standard is the min absolute-shift-from-utc? 
  // Simpler: standard is jan for latitudes mostly north; but we don't know latitude. Use the smaller daylight-saving-magnitude rule:
  // DST offset is usually standard+60. So current is DST if it equals max(jan,jul) and jan!=jul.
  return current === dstOffset;
}

export function getTimeZoneParts(date: Date, timeZone: string) {
  const dtf = getPartsFormatter(timeZone);
  const parts = dtf.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) if (p.type !== "literal") map[p.type] = p.value;
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: map.hour === "24" ? 0 : Number(map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
    weekday: map.weekday || "",
  };
}

export function formatTimeInZone(date: Date, timeZone: string, opts?: { hour12?: boolean; showSeconds?: boolean; locale?: string }) {
  return new Intl.DateTimeFormat(opts?.locale || "en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: opts?.showSeconds === false ? undefined : "2-digit",
    hour12: opts?.hour12 ?? false,
  }).format(date);
}

export function formatDateInZone(date: Date, timeZone: string, opts?: { locale?: string; weekday?: boolean }) {
  return new Intl.DateTimeFormat(opts?.locale || "en-US", {
    timeZone,
    weekday: opts?.weekday === false ? undefined : "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function getLocalHourInZone(date: Date, timeZone: string): number {
  const p = getTimeZoneParts(date, timeZone);
  return p.hour + p.minute / 60;
}

export function isDayTimeInZone(date: Date, timeZone: string): boolean {
  const h = getLocalHourInZone(date, timeZone);
  return h >= 6 && h < 18;
}

export function zonedDateTimeToUtcMs(localDate: string, localTime: string, timeZone: string): { utcMs: number; offsetMinutes: number } {
  // localDate YYYY-MM-DD, localTime HH:mm
  const [y, mo, d] = localDate.split("-").map(Number);
  const [h, mi] = localTime.split(":").map(Number);
  // initial guess: treat as UTC
  let guess = Date.UTC(y, mo - 1, d, h, mi, 0);
  for (let i = 0; i < 3; i++) {
    const offset = getTimeZoneOffsetMinutes(new Date(guess), timeZone);
    const next = Date.UTC(y, mo - 1, d, h, mi, 0) - offset * 60000;
    if (next === guess) break;
    guess = next;
  }
  const offsetMinutes = getTimeZoneOffsetMinutes(new Date(guess), timeZone);
  return { utcMs: guess, offsetMinutes };
}

export function detectLocalTimeIssue(localDate: string, localTime: string, timeZone: string): "ok" | "nonexistent" | "ambiguous" {
  const [y, mo, d] = localDate.split("-").map(Number);
  const [h, mi] = localTime.split(":").map(Number);
  const targetKey = `${y}-${mo}-${d}-${h}-${mi}`;
  // check what local time the resolved UTC maps back to
  const { utcMs } = zonedDateTimeToUtcMs(localDate, localTime, timeZone);
  const p = getTimeZoneParts(new Date(utcMs), timeZone);
  const actualKey = `${p.year}-${p.month}-${p.day}-${p.hour}-${p.minute}`;
  if (actualKey !== targetKey) return "nonexistent";
  // ambiguity: an hour earlier UTC also maps to same local wall time (fall back)
  const before = new Date(utcMs - 30 * 60000);
  const after = new Date(utcMs + 30 * 60000);
  const offBefore = getTimeZoneOffsetMinutes(before, timeZone);
  const offAfter = getTimeZoneOffsetMinutes(after, timeZone);
  if (offBefore !== offAfter) {
    // if offset decreases around this time, local wall time repeats
    const offAt = getTimeZoneOffsetMinutes(new Date(utcMs), timeZone);
    // ambiguous when we are in fall-back window: offset was higher before than after
    if (offBefore > offAfter) {
      // check the other occurrence maps to same wall time
      const alt = new Date(utcMs - (offBefore - offAfter) * 60000);
      const ap = getTimeZoneParts(alt, timeZone);
      const altKey = `${ap.year}-${ap.month}-${ap.day}-${ap.hour}-${ap.minute}`;
      if (altKey === targetKey) return "ambiguous";
    }
  }
  return "ok";
}
