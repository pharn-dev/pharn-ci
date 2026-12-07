import { describe, expect, it } from "vitest";
import { pythonIndexFromRaw } from "../src/testIndex/pythonRaw.js";

// The optional `tableRows` block key of the Python index (TI02's row rule, CORE-413): an integer of at least 1, mapped
// to `TestBlock.tableRows`; anything else breaks the format and gives `bad-output`, naming the field, never the value.

const NORMALIZED = "def test_a(x): assert x";

function raw(extra: Record<string, unknown>): string {
  return JSON.stringify([
    {
      id: 0,
      parsed: true,
      normalized: NORMALIZED,
      tests: [
        {
          kind: "test",
          name: "test_a",
          path: ["test_a"],
          line: 1,
          endLine: 2,
          modifiers: ["each"],
          bodyStart: NORMALIZED.indexOf("assert"),
          bodyEnd: NORMALIZED.length,
          assertions: [],
          ...extra,
        },
      ],
      mocks: [],
    },
  ]);
}

describe("pythonIndexFromRaw: the tableRows block key", () => {
  it("maps an integer of at least 1, and leaves the field out when the key is absent", () => {
    for (const rows of [1, 2, 1_000_000]) {
      const mapped = pythonIndexFromRaw(raw({ tableRows: rows }), 1);
      if (!mapped.available) throw new Error(mapped.detail);
      const result = mapped.results[0];
      if (result === undefined || !result.parsed) throw new Error("not parsed");
      expect(result.tests[0]?.tableRows).toBe(rows);
    }
    const absent = pythonIndexFromRaw(raw({}), 1);
    if (!absent.available) throw new Error(absent.detail);
    const result = absent.results[0];
    if (result === undefined || !result.parsed) throw new Error("not parsed");
    expect(Object.hasOwn(result.tests[0] ?? {}, "tableRows")).toBe(false);
  });

  it.each([
    ["0", 0, "below 1"],
    ["a negative number", -3, "below 1"],
    ["a non-integer", 1.5, "not an integer"],
    ["a string", "2", "not an integer"],
    ["null", null, "not an integer"],
  ])("refuses %s as bad-output", (_label, value, what) => {
    const mapped = pythonIndexFromRaw(raw({ tableRows: value }), 1);
    expect(mapped).toEqual({
      available: false,
      reason: "bad-output",
      detail: `entry 0 test 0: block tableRows is ${what}`,
    });
  });
});
