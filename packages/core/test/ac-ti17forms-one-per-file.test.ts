import { describe, expect, it } from "vitest";
import { messagesOf, runDiff, signalsOf } from "./ac-e1-fix-shared.js";

// ti17-assert-forms, AC-8. check() is loaded inside the test body (through runDiff, which validates the report against
// schema/report.v2.json): the AC test is written before the new spellings are read. Each diff adds three
// self-comparisons, in old and new spellings, to one test of one file. Every assertion opener is built from parts, so
// this file holds no self-comparison as written. The names are unusual on purpose, so that finding one in the detail
// can only mean it was copied from the diff.

const ID = ["TI", "17"].join("");
const CODE = ["TEST_INTEGRITY_", ID].join("");
const ASSERT = ["ass", "ert"].join("");
const EXPECT = ["exp", "ect"].join("");
const STRICT_EQUAL = ["strict", "Equal"].join("");
const ASSERT_IS = ["assert", "Is"].join("");

/** A one-hunk diff adding the three `added` lines after one context line of the file, at new lines 11 to 13. */
function addThree(path: string, context: string, added: [string, string, string]): string {
  return [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    "@@ -10,2 +10,5 @@",
    ` ${context}`,
    ...added.map((line) => `+    ${line}`),
    "     return",
    "",
  ].join("\n");
}

const CASES: Array<[path: string, diff: string]> = [
  [
    "src/cart.test.ts",
    addThree("src/cart.test.ts", '  it("totals the cart", () => {', [
      `${EXPECT}(cartTotal).toBe(cartTotal);`,
      `${ASSERT}.${STRICT_EQUAL}(cartRows.length, cartRows.length);`,
      `${EXPECT}(cartName).to.equal(cartName);`,
    ]),
  ],
  [
    "tests/test_cart.py",
    addThree("tests/test_cart.py", "def test_total():", [
      `${ASSERT} cartTotal == cartTotal`,
      `self.${ASSERT_IS}(cartRows, cartRows)`,
      `${ASSERT} cartName is cartName`,
    ]),
  ],
];

const FORBIDDEN = ["cartTotal", "cartRows", "cartName", STRICT_EQUAL, ASSERT_IS, `${EXPECT}(`];

describe("TI17: old and new self-comparison spellings share the one finding per test file", () => {
  for (const [path, diff] of CASES) {
    it(`AC-8: three self-comparisons in old and new spellings added to one test of ${path} give exactly one TI17 signal at the lowest added line, with a short fixed detail counting 3 and no diff text; one TEST_INTEGRITY_TI17 message`, async () => {
      const report = await runDiff(diff, "block");
      const signals = signalsOf(report, ID).filter((s) => s.path === path);
      expect(signals.map((s) => `${s.path}:${s.line}`)).toEqual([`${path}:11`]);

      const detail = signals[0]?.detail ?? "";
      expect(detail.length, "detail length").toBeLessThanOrEqual(300);
      expect(detail).toContain("3 assertions that always pass");
      for (const text of FORBIDDEN) {
        expect(detail, `the detail holds no ${text}`).not.toContain(text);
      }

      expect(messagesOf(report, CODE)).toHaveLength(1);
    });
  }
});
