export type DateParts = { year: number; month: number; day: number };

export function isValidISODate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso.slice(0, 10))) return false;
  const y = Number(iso.slice(0, 4));
  const m = Number(iso.slice(5, 7));
  const d = Number(iso.slice(8, 10));
  if (m < 1 || m > 12 || d < 1) return false;
  return d <= daysInMonth(y, m);
}

export function parseISODate(iso: string): DateParts {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return { year: y, month: m, day: d };
}

export function toISODate(p: DateParts): string {
  return `${String(p.year).padStart(4, "0")}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

export function daysInMonth(year: number, month1: number): number {
  if (!Number.isFinite(year) || !Number.isFinite(month1) || month1 < 1 || month1 > 12) return 0;
  return new Date(Date.UTC(year, month1, 0)).getUTCDate();
}

export function addDaysISO(iso: string, days: number): string {
  if (!isValidISODate(iso) || !Number.isFinite(days)) return "";
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function addMonthsISO(iso: string, months: number): string {
  if (!isValidISODate(iso) || !Number.isFinite(months)) return "";
  const { year, month, day } = parseISODate(iso);
  const total = year * 12 + (month - 1) + months;
  const ny = Math.floor(total / 12);
  const nm = ((total % 12) + 12) % 12 + 1;
  const nd = Math.min(day, daysInMonth(ny, nm));
  return toISODate({ year: ny, month: nm, day: nd });
}

export function addYearsISO(iso: string, years: number): string {
  if (!isValidISODate(iso) || !Number.isFinite(years)) return "";
  const { year, month, day } = parseISODate(iso);
  const ny = year + years;
  const nd = Math.min(day, daysInMonth(ny, month));
  return toISODate({ year: ny, month, day: nd });
}

export function diffCalendarDays(startISO: string, endISO: string): number {
  if (!isValidISODate(startISO) || !isValidISODate(endISO)) return 0;
  const a = Date.parse(`${startISO.slice(0, 10)}T00:00:00Z`);
  const b = Date.parse(`${endISO.slice(0, 10)}T00:00:00Z`);
  return Math.round((b - a) / 86400000);
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function diffYMD(startISO: string, endISO: string): { years: number; months: number; days: number; sign: 1 | -1 | 0 } {
  let a = startISO.slice(0, 10);
  let b = endISO.slice(0, 10);
  if (!isValidISODate(a) || !isValidISODate(b)) return { years: 0, months: 0, days: 0, sign: 0 };
  const sign: 1 | -1 | 0 = a === b ? 0 : a < b ? 1 : -1;
  if (sign === -1) [a, b] = [b, a];
  const s = parseISODate(a);
  const e = parseISODate(b);
  let years = e.year - s.year;
  let months = e.month - s.month;
  let days = e.day - s.day;
  if (days < 0) {
    months -= 1;
    const prevMonth = e.month === 1 ? 12 : e.month - 1;
    const prevYear = e.month === 1 ? e.year - 1 : e.year;
    days += daysInMonth(prevYear, prevMonth);
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days, sign };
}

export function dayOfWeekISO(iso: string): number {
  // 0=Sun..6=Sat, -1 for invalid input
  if (!isValidISODate(iso)) return -1;
  return new Date(`${iso.slice(0, 10)}T00:00:00Z`).getUTCDay();
}

export function isWeekendISO(iso: string): boolean {
  const d = dayOfWeekISO(iso);
  return d === 0 || d === 6;
}

export type BusinessDayOptions = {
  excludeWeekends?: boolean;
  holidays?: string[]; // ISO dates
  includeStart?: boolean;
  includeEnd?: boolean;
};

export function countBusinessDays(startISO: string, endISO: string, opts: BusinessDayOptions = {}): { businessDays: number; weekendDays: number; holidayDays: number; totalCalendarDays: number } {
  const excludeWeekends = opts.excludeWeekends ?? true;
  const holidaySet = new Set((opts.holidays || []).map((d) => d.slice(0, 10)));
  const includeStart = opts.includeStart ?? false;
  const includeEnd = opts.includeEnd ?? true;
  let a = startISO.slice(0, 10);
  let b = endISO.slice(0, 10);
  if (!isValidISODate(a) || !isValidISODate(b)) {
    return { businessDays: 0, weekendDays: 0, holidayDays: 0, totalCalendarDays: 0 };
  }
  if (a > b) [a, b] = [b, a];
  const totalCalendarDays = Math.abs(diffCalendarDays(a, b));
  let businessDays = 0;
  let weekendDays = 0;
  let holidayDays = 0;
  // iterate from a+1..b by default (end-inclusive, start-exclusive) - common convention
  let cur = a;
  // normalize to exclusive-start
  if (!includeStart) cur = addDaysISO(cur, 1);
  const last = includeEnd ? b : addDaysISO(b, -1);
  while (cur && last && cur <= last) {
    const weekend = isWeekendISO(cur);
    const holiday = holidaySet.has(cur);
    if (weekend) {
      weekendDays++;
      if (!excludeWeekends && !holiday) businessDays++;
    } else if (holiday) {
      holidayDays++;
    } else {
      businessDays++;
    }
    if (cur === last) break;
    cur = addDaysISO(cur, 1);
    if (cur > b && includeEnd) break;
  }
  // Guard against infinite loop (should not happen)
  return { businessDays, weekendDays, holidayDays, totalCalendarDays };
}

export function formatDurationSummary(totalDays: number): { weeks: number; remainingDays: number } {
  const weeks = Math.floor(Math.abs(totalDays) / 7);
  const remainingDays = Math.abs(totalDays) % 7;
  return { weeks, remainingDays };
}
