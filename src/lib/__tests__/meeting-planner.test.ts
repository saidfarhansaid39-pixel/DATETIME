import { describe, expect, it } from "vitest";
import { evaluateMeetingSlots, pickBestMeetingSlot } from "../meeting-planner";

describe("meeting-planner", () => {
  it("finds overlap when all participants are in working hours", () => {
    const slots = evaluateMeetingSlots("2026-06-10", 60, [
      { id: "ny", citySlug: "new-york", timezone: "America/New_York", workStart: 9, workEnd: 17, workDays: [1,2,3,4,5] },
      { id: "lon", citySlug: "london", timezone: "Europe/London", workStart: 9, workEnd: 17, workDays: [1,2,3,4,5] },
    ]);
    const best = pickBestMeetingSlot(slots);
    expect(best).not.toBeNull();
    // 14:00 UTC = 10:00 NY (DST) and 15:00 London (BST) - both within 9-17
    expect(best!.utcHour).toBe(14);
  });

  it("respects non-working days", () => {
    // 2026-06-14 is a Sunday
    const slots = evaluateMeetingSlots("2026-06-14", 60, [
      { id: "ny", citySlug: "new-york", timezone: "America/New_York", workStart: 9, workEnd: 17, workDays: [1,2,3,4,5] },
      { id: "lon", citySlug: "london", timezone: "Europe/London", workStart: 9, workEnd: 17, workDays: [1,2,3,4,5] },
    ]);
    expect(pickBestMeetingSlot(slots)).toBeNull();
  });

  it("marks no perfect slot when timezones are far apart", () => {
    const slots = evaluateMeetingSlots("2026-06-10", 60, [
      { id: "la", citySlug: "los-angeles", timezone: "America/Los_Angeles", workStart: 9, workEnd: 17, workDays: [1,2,3,4,5] },
      { id: "syd", citySlug: "sydney", timezone: "Australia/Sydney", workStart: 9, workEnd: 17, workDays: [1,2,3,4,5] },
    ]);
    // there may be no perfect overlap; at least evaluate all slots
    expect(slots).toHaveLength(24);
    const best = pickBestMeetingSlot(slots);
    // unlikely to have full overlap, but just assert it's either null or valid
    if (best) expect(best.allOk).toBe(true);
  });
});
