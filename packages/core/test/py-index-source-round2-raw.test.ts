import { describe, expect, it } from "vitest";
import { pythonIndexFromRaw } from "../src/testIndex/pythonRaw.js";
import { MAX_PYTHON_REBOUND_NAMES } from "../src/testIndex/pythonTypes.js";

// CORE-643 round 2, S5: `reboundAttrs` and the class `hasBases` and `rebound` keys of a parsed source entry are
// required and checked strictly; each list has the count cap and the UTF-16 length cap, and over either cap the one
// source is refused as too-large (decided after every field passed its check) and the rest of the output is used.

const def = (over: Record<string, unknown> = {}) => ({
  name: "f",
  kind: "def",
  line: 1,
  endLine: 2,
  parent: null,
  ...over,
});
const klass = (over: Record<string, unknown> = {}) =>
  def({ name: "C", kind: "class", hasBases: false, rebound: [], ...over });
const entry = (id: number, extra: Record<string, unknown> = {}) => ({
  id,
  parsed: true,
  defs: [def()],
  binds: [],
  star: false,
  rebound: [],
  reboundAttrs: [],
  ...extra,
});
const run = (entries: unknown[]) => pythonIndexFromRaw(JSON.stringify(entries), 0, entries.length);

function omit(object: Record<string, unknown>, key: string): Record<string, unknown> {
  const { [key]: _gone, ...rest } = object;
  return rest;
}

const names = (count: number) => Array.from({ length: count }, (_, i) => `n${i}`);
const paths = (count: number) => Array.from({ length: count }, (_, i) => `A.n${i}`);

describe("the reboundAttrs key of a parsed source entry", () => {
  it("is required and is carried when present, empty or not", () => {
    expect(run([omit(entry(0), "reboundAttrs")])).toMatchObject({ available: false, reason: "bad-output" });
    for (const reboundAttrs of [[], ["Client.get", "A.b.c"]]) {
      const result = run([entry(0, { reboundAttrs })]);
      expect(result).toMatchObject({ available: true });
      if (!result.available) continue;
      expect(result.sources?.[0]).toMatchObject({ parsed: true, reboundAttrs });
    }
  });

  const BAD: [string, unknown][] = [
    ["a value that is not an array", "A.b"],
    ["null", null],
    ["a non-string entry", ["A.b", 1]],
    ["an empty entry", ["A.b", ""]],
    ["a one-part path", ["Client"]],
    ["a doubled dot", ["A..b"]],
    ["a leading dot", [".A.b"]],
    ["a trailing dot", ["A.b."]],
  ];
  for (const [title, reboundAttrs] of BAD) {
    it(`is bad-output for ${title}`, () => {
      expect(run([entry(0, { reboundAttrs })])).toMatchObject({ available: false, reason: "bad-output" });
    });
  }

  it("refuses the one source over the count cap and keeps the others", () => {
    const result = run([
      entry(0, { reboundAttrs: paths(MAX_PYTHON_REBOUND_NAMES + 1) }),
      entry(1, { reboundAttrs: paths(MAX_PYTHON_REBOUND_NAMES) }),
      entry(2, { reboundAttrs: ["A.b"] }),
    ]);
    expect(result).toMatchObject({ available: true });
    if (!result.available) return;
    expect(result.sources?.[0]).toEqual({ parsed: false, reason: "too-large" });
    expect(result.sources?.[1]).toMatchObject({ parsed: true });
    expect(result.sources?.[2]).toMatchObject({ parsed: true, reboundAttrs: ["A.b"] });
  });

  it("refuses the one source with a path over 500 UTF-16 units and keeps the others", () => {
    const fits = `A.${"\u{1D4D0}".repeat(249)}`;
    expect(fits.length).toBe(500);
    const result = run([entry(0, { reboundAttrs: [`${fits}x`] }), entry(1, { reboundAttrs: [fits] })]);
    expect(result).toMatchObject({ available: true });
    if (!result.available) return;
    expect(result.sources?.[0]).toEqual({ parsed: false, reason: "too-large" });
    expect(result.sources?.[1]).toMatchObject({ parsed: true, reboundAttrs: [fits] });
  });

  it("is bad-output for a malformed field after an over-cap list, and for a malformed entry after a long one", () => {
    const over = paths(MAX_PYTHON_REBOUND_NAMES + 1);
    expect(run([entry(0, { reboundAttrs: over, star: 1 })])).toMatchObject({ available: false, reason: "bad-output" });
    expect(run([entry(0, { reboundAttrs: [`A.${"x".repeat(600)}`, "Client"] })])).toMatchObject({
      available: false,
      reason: "bad-output",
    });
  });
});

describe("the hasBases and rebound keys of a class definition", () => {
  it("are required on a class and carried", () => {
    const result = run([
      entry(0, { defs: [klass({ hasBases: true, rebound: ["get"] }), def({ name: "m", parent: 0 })] }),
    ]);
    expect(result).toMatchObject({ available: true });
    if (!result.available) return;
    expect(result.sources?.[0]).toMatchObject({
      parsed: true,
      definitions: [
        { name: "C", kind: "class", hasBases: true, rebound: ["get"] },
        { name: "m", kind: "def", parent: 0 },
      ],
    });
    for (const key of ["hasBases", "rebound"]) {
      expect(run([entry(0, { defs: [omit(klass(), key)] })]), `${key} missing`).toMatchObject({
        available: false,
        reason: "bad-output",
      });
    }
  });

  it("are extra keys on a def", () => {
    expect(run([entry(0, { defs: [def({ hasBases: false })] })])).toMatchObject({ available: false });
    expect(run([entry(0, { defs: [def({ rebound: [] })] })])).toMatchObject({ available: false });
  });

  const BAD: [string, Record<string, unknown>][] = [
    ["hasBases that is not a boolean", klass({ hasBases: 1 })],
    ["hasBases that is null", klass({ hasBases: null })],
    ["a rebound that is not an array", klass({ rebound: "get" })],
    ["a non-string rebound entry", klass({ rebound: ["get", 2] })],
    ["an empty rebound entry", klass({ rebound: [""] })],
    ["an extra key", klass({ extra: 1 })],
  ];
  for (const [title, definition] of BAD) {
    it(`are bad-output for ${title}`, () => {
      expect(run([entry(0, { defs: [definition] })])).toMatchObject({ available: false, reason: "bad-output" });
    });
  }

  it("refuse only their own source over the count cap or the length cap", () => {
    const over = names(MAX_PYTHON_REBOUND_NAMES + 1);
    const long = ["x".repeat(501)];
    const result = run([
      entry(0, { defs: [klass({ rebound: over })] }),
      entry(1, { defs: [klass({ rebound: long })] }),
      entry(2, { defs: [klass({ rebound: names(MAX_PYTHON_REBOUND_NAMES) })] }),
    ]);
    expect(result).toMatchObject({ available: true });
    if (!result.available) return;
    expect(result.sources?.[0]).toEqual({ parsed: false, reason: "too-large" });
    expect(result.sources?.[1]).toEqual({ parsed: false, reason: "too-large" });
    expect(result.sources?.[2]).toMatchObject({ parsed: true });
  });

  it("are bad-output for a malformed later field even when an earlier class list is over a cap", () => {
    const over = names(MAX_PYTHON_REBOUND_NAMES + 1);
    expect(run([entry(0, { defs: [klass({ rebound: over }), def({ name: "m", parent: 0, line: 0 })] })])).toMatchObject(
      { available: false, reason: "bad-output" },
    );
    expect(run([entry(0, { defs: [klass({ rebound: over })], binds: "x" })])).toMatchObject({
      available: false,
      reason: "bad-output",
    });
  });
});
