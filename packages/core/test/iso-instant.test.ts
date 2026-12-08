import { describe, expect, it } from "vitest";
import { parseIsoInstant } from "../src/isoInstant.js";

describe("parseIsoInstant", () => {
  it("reads GitHub's form, the epoch and a leap day", () => {
    expect(parseIsoInstant("1970-01-01T00:00:00Z")).toBe(0);
    expect(parseIsoInstant("2026-10-20T12:00:00Z")).toBe(1_792_497_600_000);
    expect(parseIsoInstant("2024-02-29T00:00:00Z")).toBe(1_709_164_800_000);
    expect(parseIsoInstant("2026-10-20T12:00:01Z")).toBe((parseIsoInstant("2026-10-20T12:00:00Z") as number) + 1000);
  });

  it("reads the fraction as a decimal fraction of a second, cut and never rounded", () => {
    const base = parseIsoInstant("2026-10-20T12:00:00Z") as number;
    expect(parseIsoInstant("2026-10-20T12:00:00.5Z")).toBe(base + 500);
    expect(parseIsoInstant("2026-10-20T12:00:00.05Z")).toBe(base + 50);
    expect(parseIsoInstant("2026-10-20T12:00:00.10Z")).toBe(base + 100);
    expect(parseIsoInstant("2026-10-20T12:00:00.123456789Z")).toBe(base + 123);
    expect(parseIsoInstant("2026-10-20T12:00:00.1234Z")).toBe(parseIsoInstant("2026-10-20T12:00:00.123Z"));
    expect(parseIsoInstant("2026-10-20T12:00:00.5Z") as number).toBeGreaterThan(
      parseIsoInstant("2026-10-20T12:00:00.10Z") as number,
    );
  });

  it("refuses everything that is not GitHub's form", () => {
    for (const bad of [
      "2026-02-30T00:00:00Z",
      "2025-02-29T00:00:00Z",
      "2026-10-20T24:00:00Z",
      "2026-10-20T12:00:60Z",
      "2026-10-20T12:00:00+02:00",
      "2026-10-20T12:00:00z",
      "2026-10-20t12:00:00Z",
      "",
      0,
      undefined,
      null,
      "not-a-time",
      "yesterday",
      "soon",
      "2026-10-20",
      "2026-10-20 12:00:00Z",
      "2026-10-20T12:00:00",
      " 2026-10-20T12:00:00Z",
      "2026-10-20T12:00:00Z ",
    ]) {
      expect(parseIsoInstant(bad), String(bad)).toBeUndefined();
    }
  });
});
