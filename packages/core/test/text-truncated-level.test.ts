import { describe, expect, it } from "vitest";
import { textTruncatedLevel } from "../src/report.js";

// CORE-407: one exported rule for the level of TEST_INTEGRITY_TEXT_TRUNCATED, reused by every kind of cut.
describe("textTruncatedLevel", () => {
  it.each([
    ["block", ["src/app.ts"], "error"],
    ["block", ["a.ts", "b.ts"], "error"],
    ["warn", ["src/app.ts"], "warn"],
    [undefined, ["src/app.ts"], "warn"],
    ["off", ["src/app.ts"], null],
    ["block", [], null],
    ["warn", [], null],
    ["off", [], null],
    [undefined, [], null],
  ] as const)("mode %s with cut files %j gives %s", (mode, files, expected) => {
    expect(textTruncatedLevel(mode, files)).toBe(expected);
  });
});
