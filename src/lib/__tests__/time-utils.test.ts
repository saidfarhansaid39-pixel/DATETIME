import { describe, expect, it } from "vitest";
import { detectLocalTimeIssue, formatUtcOffset, getTimeZoneOffsetMinutes, isDSTActive, zonedDateTimeToUtcMs } from "../time-utils";

describe("time-utils", () => {
  it("formats UTC offsets", () => {
    expect(formatUtcOffset(330)).toBe("UTC+05:30");
    expect(formatUtcOffset(-300)).toBe("UTC-05:00");
  });

  it("computes timezone offset (New York winter)", () => {
    const d = new Date("2026-01-15T12:00:00Z");
    expect(getTimeZoneOffsetMinutes(d, "America/New_York")).toBe(-300);
  });

  it("computes timezone offset (New York summer DST)", () => {
    const d = new Date("2026-07-15T12:00:00Z");
    expect(getTimeZoneOffsetMinutes(d, "America/New_York")).toBe(-240);
  });

  it("detects DST active", () => {
    expect(isDSTActive(new Date("2026-07-15T12:00:00Z"), "America/New_York")).toBe(true);
    expect(isDSTActive(new Date("2026-01-15T12:00:00Z"), "America/New_York")).toBe(false);
    expect(isDSTActive(new Date("2026-07-15T12:00:00Z"), "Asia/Tokyo")).toBe(false);
  });

  it("converts zoned local time to UTC", () => {
    const r = zonedDateTimeToUtcMs("2026-01-15", "12:00", "UTC");
    expect(new Date(r.utcMs).toISOString()).toBe("2026-01-15T12:00:00.000Z");
  });

  it("detects nonexistent spring-forward time", () => {
    // US DST spring forward 2026-03-08 02:30 does not exist in New York
    expect(detectLocalTimeIssue("2026-03-08", "02:30", "America/New_York")).toBe("nonexistent");
  });
});
