export interface WorldTimeResult {
  abbreviation: string;
  dst: boolean;
  dst_from: string | null;
  dst_until: string | null;
  dst_offset: number;
  raw_offset: number;
  utc_offset: string;
  unixtime: number;
  datetime: string;
  timezone: string;
}

function isValidTimezone(timezoneName: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezoneName }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

function getOffsetMinutes(timezoneName: string, date: Date): number | null {
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezoneName,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const parts: Record<string, string> = {};
    for (const part of formatter.formatToParts(date)) {
      if (part.type !== "literal") parts[part.type] = part.value;
    }
    const asUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour) % 24,
      Number(parts.minute),
      Number(parts.second)
    );
    return Math.round((asUtc - date.getTime()) / 60000);
  } catch {
    return null;
  }
}

function formatUtcOffset(totalMinutes: number): string {
  const sign = totalMinutes >= 0 ? "+" : "-";
  const absolute = Math.abs(totalMinutes);
  const hours = String(Math.floor(absolute / 60)).padStart(2, "0");
  const minutes = String(absolute % 60).padStart(2, "0");
  return `${sign}${hours}:${minutes}`;
}

function getAbbreviation(timezoneName: string, date: Date): string {
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezoneName,
      timeZoneName: "short",
    });
    const part = formatter.formatToParts(date).find((p) => p.type === "timeZoneName");
    return part?.value || formatUtcOffset(getOffsetMinutes(timezoneName, date) ?? 0);
  } catch {
    return "";
  }
}

/**
 * Computes live timezone information from the IANA timezone database built into
 * the JavaScript runtime (Intl). This replaces unreliable third-party APIs.
 */
export async function getTimezoneInfo(timezoneName: string): Promise<WorldTimeResult | null> {
  if (!timezoneName || !isValidTimezone(timezoneName)) return null;

  const now = new Date();
  const currentOffset = getOffsetMinutes(timezoneName, now);
  if (currentOffset === null) return null;

  const year = now.getUTCFullYear();
  const januaryOffset = getOffsetMinutes(timezoneName, new Date(Date.UTC(year, 0, 1, 12))) ?? currentOffset;
  const julyOffset = getOffsetMinutes(timezoneName, new Date(Date.UTC(year, 6, 1, 12))) ?? currentOffset;

  // Daylight saving time always shifts the clock forward, so the smaller
  // offset of January/July is the standard (non-DST) offset.
  const standardOffset = Math.min(januaryOffset, julyOffset);
  const dst = currentOffset > standardOffset;
  const dstOffsetSeconds = Math.max(0, (currentOffset - standardOffset) * 60);

  return {
    abbreviation: getAbbreviation(timezoneName, now),
    dst,
    dst_from: null,
    dst_until: null,
    dst_offset: dstOffsetSeconds,
    raw_offset: standardOffset * 60,
    utc_offset: formatUtcOffset(currentOffset),
    unixtime: Math.floor(now.getTime() / 1000),
    datetime: now.toISOString(),
    timezone: timezoneName,
  };
}
