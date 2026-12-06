import { describe, expect, it } from "vitest";
import { runDiff, signalsOf } from "./ac-e1-fix-shared.js";

// ti17-assert-forms, AC-6. check() is loaded inside the test body (through runDiff, which validates the report against
// schema/report.v2.json): the AC test is written before the new spellings are read. The diff alone is given. The two
// operands differ only by blanks inside an index key. Every assertion opener is built from parts, so this file holds
// no self-comparison as written.

const ID = ["TI", "17"].join("");
const ASSERT = ["ass", "ert"].join("");
const EXPECT = ["exp", "ect"].join("");
const ASSERT_IS = ["assert", "Is"].join("");
const TS = "src/cart.test.ts";
const PY = "tests/test_cart.py";

/** A one-hunk diff adding `added` after two context lines of the file at `path`, at new line 12. */
function addAfter(path: string, context: [string, string], added: string, indent: string): string {
  return [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    "@@ -10,2 +10,3 @@",
    ` ${context[0]}`,
    ` ${context[1]}`,
    `+${indent}${added}`,
    "",
  ].join("\n");
}

const TS_CONTEXT: [string, string] = ['  it("totals the cart", () => {', "    const rows = makeRows();"];
const PY_CONTEXT: [string, string] = ["def test_total():", "    xs = cart_rows()"];

const CASES: Array<[path: string, context: [string, string], added: string]> = [
  [TS, TS_CONTEXT, `${ASSERT}.strictEqual(rows[ 0 ], rows[0]);`],
  [TS, TS_CONTEXT, `${EXPECT}(rows[ 0 ]).to.equal(rows[0]);`],
  [PY, PY_CONTEXT, `self.${ASSERT_IS}(xs[0], xs[ 0 ])`],
  [PY, PY_CONTEXT, `${ASSERT} xs[0] is xs[ 0 ]`],
];

describe("TI17: operands that differ only by blanks in an index key are the same operand (new spellings)", () => {
  for (const [path, context, added] of CASES) {
    it(`AC-6: ${added} added to ${path} gives one TI17 block signal at the added line`, async () => {
      const signals = signalsOf(await runDiff(addAfter(path, context, added, "    "), "block"), ID);
      expect(signals.map((s) => `${s.severity} ${s.path}:${s.line}`)).toEqual([`block ${path}:12`]);
    });
  }
});
