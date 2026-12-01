import { describe, expect, it } from "vitest";
import { runDiff, signalsOf } from "./ac-e1-fix-shared.js";

// ti17-self-compare-2, AC-4. check() is loaded inside the test body (through runDiff, which validates the report against
// schema/report.v2.json): the AC test is written before the self-comparison form exists. The diff alone is given: no
// test sources and no Python index.

const ID = ["TI", "17"].join("");
const PATH = "tests/test_cart.py";

/** A one-hunk diff adding `added` to a method of a `unittest.TestCase` class of the test file, at new line 13. */
function addInMethod(added: string): string {
  return [
    `diff --git a/${PATH} b/${PATH}`,
    "index 1111111..2222222 100644",
    `--- a/${PATH}`,
    `+++ b/${PATH}`,
    "@@ -10,3 +10,4 @@",
    " class CartTest(unittest.TestCase):",
    "     def test_total(self):",
    "         r = self.cart.total",
    `+        ${added}`,
    "",
  ].join("\n");
}

const CASES = ["self.assertEqual(r, r)", 'self.assertEqual(self.cart.total, self.cart.total, "same")'];

describe("TI17: a value compared with itself (unittest)", () => {
  for (const added of CASES) {
    it(`AC-4: ${added} added to a unittest.TestCase method of ${PATH} gives one TI17 signal at the mode's level at the added line, from the diff alone`, async () => {
      const signals = signalsOf(await runDiff(addInMethod(added), "block"), ID);
      expect(signals.map((s) => `${s.severity} ${s.path}:${s.line}`)).toEqual([`block ${PATH}:13`]);
    });
  }
});
