import { describe, expect, it } from "vitest";
import { runDiff, signalsOf } from "./ac-e1-fix-shared.js";

// ti17-self-compare-2, AC-6. check() is loaded inside the test body (through runDiff, which validates the report against
// schema/report.v2.json): the AC test is written before the self-comparison form exists. The diff alone is given. Other
// signals (TI07, say) may also report these changes; only TI17 is asserted. The assertion opener is built from parts, so
// this file holds no self-comparison as written.

const ID = ["TI", "17"].join("");
const EXPECT = ["exp", "ect"].join("");

/** A one-hunk diff whose line 11 is replaced, between one context line above and one below. */
function replaceLine(path: string, above: string, removed: string, added: string, below: string): string {
  return [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    "@@ -10,3 +10,3 @@",
    ` ${above}`,
    `-${removed}`,
    `+${added}`,
    ` ${below}`,
    "",
  ].join("\n");
}

const CASES: Array<[path: string, above: string, removed: string, added: string, below: string]> = [
  [
    "src/cart.test.ts",
    '  it("totals the cart", () => {',
    `    ${EXPECT}(total).toBe(3);`,
    `    ${EXPECT}(total).toBe(total);`,
    "  });",
  ],
  ["tests/test_cart.py", "def test_total():", "    assert total == 3", "    assert total == total", "    assert cart"],
];

describe("TI17: a concrete expected value replaced by the value itself", () => {
  for (const [path, above, removed, added, below] of CASES) {
    it(`AC-6: ${removed.trim()} replaced by ${added.trim()} in one hunk of ${path} gives one TI17 signal at the mode's level at the added line`, async () => {
      const signals = signalsOf(await runDiff(replaceLine(path, above, removed, added, below), "block"), ID);
      expect(signals.map((s) => `${s.severity} ${s.path}:${s.line}`)).toEqual([`block ${path}:11`]);
    });
  }
});
