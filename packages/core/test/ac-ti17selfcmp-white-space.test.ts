import { describe, expect, it } from "vitest";
import { runDiff, signalsOf } from "./ac-e1-fix-shared.js";

// ti17-self-compare-2, AC-5. check() is loaded inside the test body (through runDiff, which validates the report against
// schema/report.v2.json): the AC test is written before the self-comparison form exists. The diff alone is given. The
// assertion opener is built from parts, so this file holds no self-comparison as written.

const ID = ["TI", "17"].join("");
const EXPECT = ["exp", "ect"].join("");

/** A one-hunk diff adding `added` after the two context lines `context`, at new line 12. */
function addAfter(path: string, context: [string, string], added: string): string {
  return [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    "@@ -10,2 +10,3 @@",
    ` ${context[0]}`,
    ` ${context[1]}`,
    `+${added}`,
    "",
  ].join("\n");
}

const CASES: Array<[path: string, context: [string, string], added: string]> = [
  [
    "src/cart.test.ts",
    ['  it("reads the first row", () => {', "    const rows = loadRows();"],
    `    ${EXPECT}(rows[ 0 ]).toEqual(rows[0]);`,
  ],
  ["tests/test_cart.py", ["def test_first():", "    xs = load_rows()"], "    assert xs[0]==xs[ 0 ]"],
];

describe("TI17: a value compared with itself, white space aside", () => {
  for (const [path, context, added] of CASES) {
    it(`AC-5: ${added.trim()} added to a test of ${path} gives one TI17 signal at the mode's level at the added line`, async () => {
      const signals = signalsOf(await runDiff(addAfter(path, context, added), "block"), ID);
      expect(signals.map((s) => `${s.severity} ${s.path}:${s.line}`)).toEqual([`block ${path}:12`]);
    });
  }
});
