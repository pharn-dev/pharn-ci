import { describe, expect, it } from "vitest";
import { messagesOf, runDiff, signalsOf } from "./ac-e1-fix-shared.js";

// ti17-self-compare-2, AC-7. check() is loaded inside the test body (through runDiff, which validates the report against
// schema/report.v2.json): the AC test is written before the self-comparison form exists. The assertion opener and the
// wildcard are built from parts, so this file holds no self-comparison and no wildcard as written. The names are
// unusual on purpose, so that finding one in the detail can only mean it was copied from the diff.

const ID = ["TI", "17"].join("");
const CODE = ["TEST_INTEGRITY_", ID].join("");
const EXPECT = ["exp", "ect"].join("");
const ANYTHING = [EXPECT, "anything()"].join(".");
const PATH = "src/cart.test.ts";

/**
 * Two hunks of the test file: the first adds two self-comparisons inside one test at new lines 11 and 12; the second
 * replaces a concrete expected value by the wildcard at new line 23. Three always-true assertions, the lowest at 11.
 */
const DIFF = [
  `diff --git a/${PATH} b/${PATH}`,
  "index 1111111..2222222 100644",
  `--- a/${PATH}`,
  `+++ b/${PATH}`,
  "@@ -10,2 +10,4 @@",
  '   it("totals the cart", () => {',
  `+    ${EXPECT}(cartTotal).toBe(cartTotal);`,
  `+    ${EXPECT}(cartRows.length).toEqual(cartRows.length);`,
  "   });",
  "@@ -20,3 +22,3 @@",
  '   it("makes a cart", () => {',
  `-    ${EXPECT}(makeCart()).toBe(5);`,
  `+    ${EXPECT}(makeCart()).toBe(${ANYTHING});`,
  "   });",
  "",
].join("\n");

describe("TI17: self-comparisons and a wildcard share the one finding per test file", () => {
  it("AC-7: two self-comparisons and a wildcard replacement in one test file give exactly one TI17 signal, at the lowest of the three added lines, with a short fixed detail counting 3 and holding no text of the diff; one TEST_INTEGRITY_TI17 message", async () => {
    const report = await runDiff(DIFF, "block");
    const signals = signalsOf(report, ID).filter((s) => s.path === PATH);
    expect(signals.map((s) => `${s.path}:${s.line}`)).toEqual([`${PATH}:11`]);

    const detail = signals[0]?.detail ?? "";
    expect(detail.length, "detail length").toBeLessThanOrEqual(300);
    expect(detail).toContain("3 assertions that always pass");
    for (const text of ["cartTotal", "cartRows", "makeCart", `${EXPECT}(`]) {
      expect(detail, `the detail holds no ${text}`).not.toContain(text);
    }

    expect(messagesOf(report, CODE)).toHaveLength(1);
  });
});
