import { describe, expect, it } from "vitest";
import { addDaysISO, addMonthsISO, addYearsISO, countBusinessDays, diffCalendarDays, diffYMD, formatDurationSummary, isLeapYear } from "../date-math";

describe("date-math", () => {
  it("adds days/months/years with month-length clamping", () => {
    expect(addDaysISO("2024-02-29", 1)).toBe("2024-03-01");
    expect(addMonthsISO("2024-01-31", 1)).toBe("2024-02-29");
    expect(addYearsISO("2024-02-29", 1)).toBe("2025-02-28");
  });

  it("diffs calendar days and YMD", () => {
    expect(diffCalendarDays("2026-01-01", "2026-01-08")).toBe(7);
    expect(diffYMD("2024-01-15", "2026-03-20")).toEqual({ years: 2, months: 2, days: 5, sign: 1 });
    expect(diffYMD("2026-03-20", "2024-01-15")).toEqual({ years: 2, months: 2, days: 5, sign: -1 });
  });

  it("handles leap years", () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
  });

  it("counts business days excluding weekends and holidays", () => {
    // Mon 2026-01-05 to Fri 2026-01-09 (end-inclusive, start-exclusive) => Mon? start Mon, count Tue-Fri = 4
    const r = countBusinessDays("2026-01-05", "2026-01-09", { holidays: [] });
    expect(r.totalCalendarDays).toBe(4);
    expect(r.businessDays).toBe(4);
    expect(r.weekendDays).toBe(0);
  });

  it("excludes weekends and public holidays", () => {
    // 2026-01-01 (Thu, holiday) to 2026-01-05 (Mon)
    const r = countBusinessDays("2026-01-01", "2026-01-05", { holidays: ["2026-01-01"] });
    // days counted: 02(Fri)=biz,03(Sat)=weekend,04(Sun)=weekend,05(Mon)=biz => 2 business, 2 weekend, holiday 01 not in range (start excluded)
    expect(r.businessDays).toBe(2);
    expect(r.weekendDays).toBe(2);
  });

  it("counts holiday on a weekday", () => {
    // Mon to Fri with Wed holiday
    const r = countBusinessDays("2026-01-05", "2026-01-09", { holidays: ["2026-01-07"] });
    expect(r.businessDays).toBe(3);
    expect(r.holidayDays).toBe(1);
  });

  it("formats duration summary", () => {
    expect(formatDurationSummary(10)).toEqual({ weeks: 1, remainingDays: 3 });
  });
});
