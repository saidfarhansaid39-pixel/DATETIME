import { describe, expect, it } from "vitest";
import { decodeSharePayload, encodeSharePayload } from "../share-state";

describe("share-state", () => {
  it("round-trips payload", () => {
    const payload = { c: ["london", "tokyo"], h: 24, name: "Meeting" };
    const encoded = encodeSharePayload(payload);
    expect(decodeSharePayload(encoded)).toEqual(payload);
  });

  it("returns null for invalid payload", () => {
    expect(decodeSharePayload("not-base64!!")).toBeNull();
  });
});
