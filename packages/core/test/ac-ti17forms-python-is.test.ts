import { describe, expect, it } from "vitest";
import { runDiff, signalsOf } from "./ac-e1-fix-shared.js";

// ti17-assert-forms, AC-5. check() is loaded inside the test body (through runDiff, which validates the report against
// schema/report.v2.json): the AC test is written before `assert E is E` is read. The diff alone is given: no test
// sources and no Python index. The `assert` keyword is built from parts.

const ID = ["TI", "17"].join("");
const ASSERT = ["ass", "ert"].join("");
const PATH = "tests/test_cart.py";

/** A one-hunk diff adding `added` to a pytest `def test_…():` of the test file, at new line 12. */
function addInTest(added: string): string {
  return [
    `diff --git a/${PATH} b/${PATH}`,
    "index 1111111..2222222 100644",
    `--- a/${PATH}`,
    `+++ b/${PATH}`,
    "@@ -10,2 +10,3 @@",
    " def test_total():",
    "     total = cart_total()",
    `+    ${added}`,
    "",
  ].join("\n");
}

const CASES = [`${ASSERT} total is total`, `${ASSERT} result["total"] is result["total"], "same total"`];

describe("TI17: a value compared with itself (Python assert E is E)", () => {
  for (const added of CASES) {
    it(`AC-5: ${added} added to a pytest test of ${PATH} gives one TI17 block signal at the added line`, async () => {
      const signals = signalsOf(await runDiff(addInTest(added), "block"), ID);
      expect(signals.map((s) => `${s.severity} ${s.path}:${s.line}`)).toEqual([`block ${PATH}:12`]);
    });
  }
});
