import { describe, expect, it } from "vitest";
import { calculateMoonTimesUTC } from "@/lib/lunar-position";

describe("lunar-position", () => {
  it("returns moonrise, transit and moonset in chronological order", () => {
    const t = calculateMoonTimesUTC(40.7128, -74.006, new Date("2026-06-21T12:00:00Z"));
    if (t.moonrise && t.moonset) {
      expect(t.moonrise.getTime()).toBeLessThan(t.upperTransit.getTime());
      expect(t.upperTransit.getTime()).toBeLessThan(t.moonset.getTime());
    }
    expect(Number.isFinite(t.upperTransit.getTime())).toBe(true);
  });

  it("handles high latitudes without producing invalid dates", () => {
    const t = calculateMoonTimesUTC(69.6492, 18.9553, new Date("2026-12-21T12:00:00Z"));
    expect(Number.isFinite(t.upperTransit.getTime())).toBe(true);
    if (t.moonrise) expect(t.moonrise.getUTCFullYear()).toBe(2026);
    if (t.moonset) expect(t.moonset.getUTCFullYear()).toBe(2026);
  });
});
