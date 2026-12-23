import { describe, expect, it } from "vitest";
import { getMonthGridCells, isoWeekNumber } from "../calendar-utils";

describe("calendar-utils", () => {
  it("builds Feb 2024 leap year grid", () => {
    const r = getMonthGridCells(2024, 1, 0); // Feb 2024 starts Thu
    expect(r.daysInMonth).toBe(29);
    expect(r.startDay).toBe(4);
    expect(r.cells.filter(Boolean)).toHaveLength(29);
  });

  it("respects Monday-first week start", () => {
    const sun = getMonthGridCells(2024, 1, 0);
    const mon = getMonthGridCells(2024, 1, 1);
    expect(mon.startDay).toBe((sun.startDay + 6) % 7);
  });

  it("computes ISO week numbers", () => {
    expect(isoWeekNumber(2026, 0, 1)).toBe(1); // 2026-01-01 is Thu
    expect(isoWeekNumber(2020, 11, 31)).toBe(53);
  });
});
