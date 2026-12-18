import { describe, it, expect } from "vitest";

describe("Intl timezone offsets", () => {
  function getOffsetAtDate(tzName: string, date: Date): number {
    const localStr = date.toLocaleString("sv-SE", { timeZone: tzName });
    const localDate = new Date(localStr + "Z");
    return (localDate.getTime() - date.getTime()) / 60000;
  }

  it("New York is EST (-300) in January", () => {
    const jan = new Date("2026-01-15T12:00:00Z");
    expect(getOffsetAtDate("America/New_York", jan)).toBe(-300);
  });

  it("New York is EDT (-240) in July", () => {
    const jul = new Date("2026-07-15T12:00:00Z");
    expect(getOffsetAtDate("America/New_York", jul)).toBe(-240);
  });

  it("London is GMT (0) in January", () => {
    const jan = new Date("2026-01-15T12:00:00Z");
    expect(getOffsetAtDate("Europe/London", jan)).toBe(0);
  });

  it("London is BST (+60) in July", () => {
    const jul = new Date("2026-07-15T12:00:00Z");
    expect(getOffsetAtDate("Europe/London", jul)).toBe(60);
  });

  it("Tokyo is always JST (+540)", () => {
    const jan = new Date("2026-01-15T12:00:00Z");
    const jul = new Date("2026-07-15T12:00:00Z");
    expect(getOffsetAtDate("Asia/Tokyo", jan)).toBe(540);
    expect(getOffsetAtDate("Asia/Tokyo", jul)).toBe(540);
  });

  it("Sydney is AEST (+600) in winter", () => {
    const jul = new Date("2026-07-15T12:00:00Z");
    expect(getOffsetAtDate("Australia/Sydney", jul)).toBe(600);
  });

  it("Sydney is AEDT (+660) in summer", () => {
    const jan = new Date("2026-01-15T12:00:00Z");
    expect(getOffsetAtDate("Australia/Sydney", jan)).toBe(660);
  });
});
