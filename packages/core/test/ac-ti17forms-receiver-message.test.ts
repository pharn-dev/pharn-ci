import { describe, expect, it } from "vitest";
import { runDiff, signalsOf } from "./ac-e1-fix-shared.js";

// ti17-assert-forms, AC-3. check() is loaded inside the test body (through runDiff, which validates the report against
// schema/report.v2.json): the AC test is written before the node:assert and chai assert spellings are read. The diff
// alone is given. Every assertion opener is built from parts, so this file holds no self-comparison as written.

const ID = ["TI", "17"].join("");
const ASSERT = ["ass", "ert"].join("");

/** A one-hunk diff adding `added` inside an `it("…", () => {` of the test file at `path`, at new line 12. */
function addInTest(path: string, added: string): string {
  return [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    "@@ -10,3 +10,4 @@",
    '   it("totals the cart", () => {',
    "     const cart = makeCart();",
    `+    ${added}`,
    "   });",
    "",
  ].join("\n");
}

const CASES: Array<[path: string, added: string]> = [
  ["src/cart.test.ts", `chai.${ASSERT}.equal(total, total);`],
  ["src/cart.test.ts", `${ASSERT}.strictEqual(total, total, "same total");`],
  ["src/cart.test.js", `${ASSERT}.deepEqual(cart.total, cart.total);`],
];

describe("TI17: a value compared with itself after a receiver, with a message, and in a JavaScript test file", () => {
  for (const [path, added] of CASES) {
    it(`AC-3: ${added} added inside a test of ${path} gives one TI17 block signal for ${path} at the added line`, async () => {
      const signals = signalsOf(await runDiff(addInTest(path, added), "block"), ID);
      expect(signals.map((s) => `${s.severity} ${s.path}:${s.line}`)).toEqual([`block ${path}:12`]);
    });
  }
});
