export function formatClockParts(
  timezone: string,
  now: Date,
  withSeconds: boolean
): { time: string; date: string } {
  const timeOptions: Intl.DateTimeFormatOptions = {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    ...(withSeconds ? { second: "2-digit" } : {}),
    hour12: true,
  };
  const dateOptions: Intl.DateTimeFormatOptions = {
    timeZone: timezone,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  try {
    return {
      time: new Intl.DateTimeFormat("en-US", timeOptions).format(now),
      date: new Intl.DateTimeFormat("en-US", dateOptions).format(now),
    };
  } catch {
    return {
      time: new Intl.DateTimeFormat("en-US", { ...timeOptions, timeZone: "UTC" }).format(now),
      date: new Intl.DateTimeFormat("en-US", { ...dateOptions, timeZone: "UTC" }).format(now),
    };
  }
}

export function formatTimezoneDetailTime(timezone: string, now: Date): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(now);
  } catch {
    return "N/A";
  }
}
