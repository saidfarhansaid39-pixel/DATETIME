import { describe, it, expect } from "vitest";
import { computeEaster, getHolidaysByYear } from "../holidays";

describe("computeEaster", () => {
  it("returns correct Easter 2026", () => {
    const e = computeEaster(2026);
    expect(e.month).toBe(4); // April 5, 2026
    expect(e.day).toBe(5);
  });

  it("returns correct Easter 2025", () => {
    const e = computeEaster(2025);
    expect(e.month).toBe(4);
    expect(e.day).toBe(20);
  });

  it("returns correct Easter 2024", () => {
    const e = computeEaster(2024);
    expect(e.month).toBe(3);
    expect(e.day).toBe(31);
  });

  it("returns correct Easter 2023", () => {
    const e = computeEaster(2023);
    expect(e.month).toBe(4);
    expect(e.day).toBe(9);
  });
});

describe("getHolidaysByYear", () => {
  it("returns holidays for 2026", () => {
    const h = getHolidaysByYear(2026);
    expect(h.length).toBeGreaterThan(100);
    expect(h.some(hol => hol.date.startsWith("2026"))).toBe(true);
  });

  it("replaces Easter Sunday correctly", () => {
    const h = getHolidaysByYear(2027);
    const easter = h.find(hol => hol.name === "Easter Sunday");
    expect(easter).toBeDefined();
    expect(easter!.date).toBe("2027-03-28"); // Easter 2027 is March 28
  });
});
