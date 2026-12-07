import { describe, expect, it } from "vitest";
import { pythonIndexFromRaw } from "../src/testIndex/pythonRaw.js";
import { MAX_PYTHON_REBOUND_NAMES } from "../src/testIndex/pythonTypes.js";

// CORE-643 review fixes, R4: the optional `rebound` key of a parsed source entry is checked strictly, with a count cap
// and a UTF-16 length cap; over either cap the one source is refused as too-large and the rest of the output is used.

const entry = (id: number, extra: Record<string, unknown> = {}) => ({
  id,
  parsed: true,
  defs: [{ name: "f", kind: "def", line: 1, endLine: 2, parent: null }],
  binds: [],
  star: false,
  ...extra,
});

const run = (entries: unknown[]) => pythonIndexFromRaw(JSON.stringify(entries), 0, entries.length);

describe("the rebound key of a parsed source entry", () => {
  it("is optional: an entry without it parses and carries no rebound list", () => {
    const result = run([entry(0)]);
    expect(result).toMatchObject({ available: true });
    if (!result.available) return;
    const source = result.sources?.[0];
    expect(source?.parsed).toBe(true);
    expect(source !== undefined && "rebound" in source).toBe(false);
  });

  it("is carried when present, empty or not", () => {
    for (const rebound of [[], ["VERSION", "get"]]) {
      const result = run([entry(0, { rebound })]);
      expect(result).toMatchObject({ available: true });
      if (!result.available) continue;
      expect(result.sources?.[0]).toMatchObject({ parsed: true, rebound });
    }
  });

  const BAD: [string, unknown][] = [
    ["a value that is not an array", "VERSION"],
    ["null", null],
    ["an object", { a: 1 }],
    ["a non-string entry", ["a", 1]],
    ["a null entry", [null]],
    ["an empty entry", ["a", ""]],
  ];
  for (const [title, rebound] of BAD) {
    it(`is bad-output for ${title}`, () => {
      expect(run([entry(0, { rebound })])).toMatchObject({ available: false, reason: "bad-output" });
    });
  }

  it("is bad-output for a malformed definition even when the list is over a cap", () => {
    const over = Array.from({ length: MAX_PYTHON_REBOUND_NAMES + 1 }, (_, i) => `n${i}`);
    const broken = entry(0, { rebound: over, star: 1 });
    expect(run([broken])).toMatchObject({ available: false, reason: "bad-output" });
  });

  it("is bad-output for a malformed entry that follows an entry over the length cap", () => {
    expect(run([entry(0, { rebound: ["x".repeat(501), 7] })])).toMatchObject({ available: false });
  });

  it("refuses the one source over the count cap and keeps the others", () => {
    const over = Array.from({ length: MAX_PYTHON_REBOUND_NAMES + 1 }, (_, i) => `n${i}`);
    const exact = Array.from({ length: MAX_PYTHON_REBOUND_NAMES }, (_, i) => `n${i}`);
    const result = run([entry(0, { rebound: over }), entry(1, { rebound: exact }), entry(2, { rebound: ["a"] })]);
    expect(result).toMatchObject({ available: true });
    if (!result.available) return;
    expect(result.sources?.[0]).toEqual({ parsed: false, reason: "too-large" });
    expect(result.sources?.[1]).toMatchObject({ parsed: true });
    expect(result.sources?.[2]).toMatchObject({ parsed: true, rebound: ["a"] });
  });

  it("refuses the one source with an entry over 500 UTF-16 units, 250 non-BMP characters being exactly 500", () => {
    const fits = "\u{1D4D0}".repeat(250);
    expect(fits.length).toBe(500);
    const result = run([entry(0, { rebound: [`${fits}x`] }), entry(1, { rebound: [fits] })]);
    expect(result).toMatchObject({ available: true });
    if (!result.available) return;
    expect(result.sources?.[0]).toEqual({ parsed: false, reason: "too-large" });
    expect(result.sources?.[1]).toMatchObject({ parsed: true, rebound: [fits] });
  });
});
