import { describe, expect, it } from "vitest";
import { calculateSolarPosition, calculateSunTimesUTC } from "@/lib/solar-position";
import { getTimeZoneParts } from "@/lib/time-utils";

describe("solar-position (NOAA)", () => {
  it("computes accurate New York summer solstice sun times in local time", () => {
    const t = calculateSunTimesUTC(40.7128, -74.006, new Date("2026-06-21T12:00:00Z"));
    const parts = (d: Date | null) => {
      if (!d) return null;
      const p = getTimeZoneParts(d, "America/New_York");
      return `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
    };
    expect(parts(t.sunrise)).toBe("05:25");
    expect(parts(t.sunset)).toBe("20:30");
    expect(t.dayLengthHours).toBeGreaterThan(15);
    expect(t.dayLengthHours).toBeLessThan(15.2);
    expect(t.maxAltitude).toBeGreaterThan(72);
    expect(t.maxAltitude).toBeLessThan(73.5);
  });

  it("computes accurate New York winter solstice sun times", () => {
    const t = calculateSunTimesUTC(40.7128, -74.006, new Date("2026-12-21T12:00:00Z"));
    const p = t.sunrise ? getTimeZoneParts(t.sunrise, "America/New_York") : null;
    expect(p && `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`).toBe("07:16");
    expect(t.dayLengthHours).toBeLessThan(9.5);
    expect(t.maxAltitude).toBeGreaterThan(25);
    expect(t.maxAltitude).toBeLessThan(27);
  });

  it("handles polar day and polar night", () => {
    const summer = calculateSunTimesUTC(69.6492, 18.9553, new Date("2026-06-21T12:00:00Z"));
    expect(summer.sunrise).toBeNull();
    expect(summer.sunset).toBeNull();
    expect(summer.dayLengthHours).toBe(24);
    const winter = calculateSunTimesUTC(69.6492, 18.9553, new Date("2026-12-21T12:00:00Z"));
    expect(winter.dayLengthHours).toBe(0);
  });

  it("reports sun near zenith at solar noon near the equator", () => {
    const times = calculateSunTimesUTC(0, 0, new Date("2026-03-20T12:00:00Z"));
    const pos = calculateSolarPosition(0, 0, times.solarNoon);
    expect(pos.altitude).toBeGreaterThan(89);
    expect(pos.azimuth).toBeGreaterThanOrEqual(0);
    expect(pos.azimuth).toBeLessThanOrEqual(360);
  });
});
