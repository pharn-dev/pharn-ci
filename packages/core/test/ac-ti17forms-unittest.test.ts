import { describe, expect, it } from "vitest";
import { messagesOf, runDiff, signalsOf } from "./ac-e1-fix-shared.js";

// ti17-assert-forms, AC-4. check() is loaded inside the test body (through runDiff, which validates the report against
// schema/report.v2.json): the AC test is written before the assertIs and assertEquals spellings are read. The diff
// alone is given: no test sources and no Python index. The method names are built from parts.

const ID = ["TI", "17"].join("");
const CODE = ["TEST_INTEGRITY_", ID].join("");
const ASSERT_IS = ["assert", "Is"].join("");
const ASSERT_EQUALS = ["assert", "Equals"].join("");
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

/** A one-hunk diff adding `added` to a pytest `def test_…():` of the test file, at new line 12. */
function addInFunction(added: string): string {
  return [
    `diff --git a/${PATH} b/${PATH}`,
    "index 1111111..2222222 100644",
    `--- a/${PATH}`,
    `+++ b/${PATH}`,
    "@@ -10,2 +10,3 @@",
    " def test_total():",
    "     r = cart_total()",
    `+    ${added}`,
    "",
  ].join("\n");
}

const CASES: Array<[added: string, diff: string, line: number]> = [
  [`self.${ASSERT_IS}(r, r)`, addInMethod(`self.${ASSERT_IS}(r, r)`), 13],
  [`self.${ASSERT_EQUALS}(r, r)`, addInMethod(`self.${ASSERT_EQUALS}(r, r)`), 13],
  [
    `self.${ASSERT_EQUALS}(self.cart.total, self.cart.total, "same")`,
    addInMethod(`self.${ASSERT_EQUALS}(self.cart.total, self.cart.total, "same")`),
    13,
  ],
  [`${ASSERT_IS}(r, r)`, addInFunction(`${ASSERT_IS}(r, r)`), 12],
];

describe("TI17: a value compared with itself (unittest assertIs and assertEquals)", () => {
  for (const [added, diff, line] of CASES) {
    it(`AC-4: ${added} added to ${PATH} gives one TI17 block signal at the added line and one TEST_INTEGRITY_TI17 error message, from the diff alone`, async () => {
      const report = await runDiff(diff, "block");
      const signals = signalsOf(report, ID);
      expect(signals.map((s) => `${s.severity} ${s.path}:${s.line}`)).toEqual([`block ${PATH}:${line}`]);
      const messages = messagesOf(report, CODE);
      expect(messages.map((m) => m.level)).toEqual(["error"]);
    });
  }
});
