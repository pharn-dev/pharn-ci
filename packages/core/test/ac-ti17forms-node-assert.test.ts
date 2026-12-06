import { describe, expect, it } from "vitest";
import { messagesOf, runDiff, signalsOf } from "./ac-e1-fix-shared.js";

// ti17-assert-forms, AC-1. check() is loaded inside the test body (through runDiff, which validates the report against
// schema/report.v2.json): the AC test is written before the node:assert spellings are read. The diff alone is given.
// Every assertion opener is built from parts, so this file holds no self-comparison as written.

const ID = ["TI", "17"].join("");
const CODE = ["TEST_INTEGRITY_", ID].join("");
const ASSERT = ["ass", "ert"].join("");
const PATH = "src/cart.test.ts";

/** `assert.<method>(<a>, <b>);`, built from parts. */
const call = (method: string, a: string, b: string) => `${ASSERT}.${method}(${a}, ${b});`;

/** A one-hunk diff adding `added` inside an `it("…", () => {` of the test file, at new line 12. */
function addInTest(added: string): string {
  return [
    `diff --git a/${PATH} b/${PATH}`,
    "index 1111111..2222222 100644",
    `--- a/${PATH}`,
    `+++ b/${PATH}`,
    "@@ -10,3 +10,4 @@",
    '   it("totals the cart", () => {',
    "     const cart = makeCart();",
    `+    ${added}`,
    "   });",
    "",
  ].join("\n");
}

const CASES = [
  call("strictEqual", "total", "total"),
  call("deepStrictEqual", "cart.items", "cart.items"),
  call("equal", "rows[0]", "rows[0]"),
  call("deepEqual", "cart?.total", "cart?.total"),
];

describe("TI17: a value compared with itself (node:assert spellings)", () => {
  for (const added of CASES) {
    it(`AC-1: ${added} added inside a test of ${PATH} gives one TI17 block signal at the added line and one TEST_INTEGRITY_TI17 error message, in a schema-valid report`, async () => {
      const report = await runDiff(addInTest(added), "block");
      const signals = signalsOf(report, ID);
      expect(signals.map((s) => `${s.severity} ${s.path}:${s.line}`)).toEqual([`block ${PATH}:12`]);
      const messages = messagesOf(report, CODE);
      expect(messages.map((m) => m.level)).toEqual(["error"]);
    });
  }
});
