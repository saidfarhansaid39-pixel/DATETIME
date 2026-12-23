import { describe, expect, it } from "vitest";
import { getNextTimeZoneTransition, getTimeZoneTransitions } from "@/lib/dst-transitions";

describe("dst-transitions", () => {
  it("finds exact US spring-forward and fall-back transitions in 2026", () => {
    const t = getTimeZoneTransitions("America/New_York", 2026);
    expect(t).toHaveLength(2);
    expect(t[0]).toMatchObject({
      utcDate: "2026-03-08",
      utcTime: "07:00",
      localDate: "2026-03-08",
      localTimeBefore: "02:00",
      localTimeAfter: "03:00",
      offsetBeforeMinutes: -300,
      offsetAfterMinutes: -240,
      deltaMinutes: 60,
      type: "spring-forward",
    });
    expect(t[1]).toMatchObject({
      utcDate: "2026-11-01",
      utcTime: "06:00",
      localTimeBefore: "02:00",
      localTimeAfter: "01:00",
      offsetBeforeMinutes: -240,
      offsetAfterMinutes: -300,
      deltaMinutes: -60,
      type: "fall-back",
    });
  });

  it("finds exact UK transitions in 2026", () => {
    const t = getTimeZoneTransitions("Europe/London", 2026);
    expect(t).toHaveLength(2);
    expect(t[0].utcDate).toBe("2026-03-29");
    expect(t[0].utcTime).toBe("01:00");
    expect(t[0].type).toBe("spring-forward");
    expect(t[1].utcDate).toBe("2026-10-25");
    expect(t[1].utcTime).toBe("01:00");
    expect(t[1].type).toBe("fall-back");
  });

  it("handles southern hemisphere DST order", () => {
    const t = getTimeZoneTransitions("Australia/Sydney", 2026);
    expect(t).toHaveLength(2);
    expect(t[0].utcDate).toBe("2026-04-04");
    expect(t[0].type).toBe("fall-back");
    expect(t[1].utcDate).toBe("2026-10-03");
    expect(t[1].type).toBe("spring-forward");
  });

  it("returns no transitions for fixed-offset zones", () => {
    expect(getTimeZoneTransitions("Asia/Tokyo", 2026)).toEqual([]);
    expect(getTimeZoneTransitions("Asia/Kolkata", 2026)).toEqual([]);
  });

  it("returns the next future transition", () => {
    const next = getNextTimeZoneTransition(
      "America/New_York",
      new Date("2026-06-01T00:00:00Z")
    );
    expect(next?.utcDate).toBe("2026-11-01");
  });
});
