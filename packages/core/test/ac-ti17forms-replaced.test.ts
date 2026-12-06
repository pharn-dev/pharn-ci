import { describe, expect, it } from "vitest";
import { runDiff, signalsOf } from "./ac-e1-fix-shared.js";

// ti17-assert-forms, AC-7. check() is loaded inside the test body (through runDiff, which validates the report against
// schema/report.v2.json): the AC test is written before the new spellings are read. The diff alone is given. Other
// signals may also report these changes; only TI17 is asserted. Every assertion opener is built from parts, so this
// file holds no self-comparison as written.

const ID = ["TI", "17"].join("");
const ASSERT = ["ass", "ert"].join("");
const EXPECT = ["exp", "ect"].join("");
const ASSERT_IS = ["assert", "Is"].join("");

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
    `    ${ASSERT}.strictEqual(total, 3);`,
    `    ${ASSERT}.strictEqual(total, total);`,
    "  });",
  ],
  [
    "src/cart.test.ts",
    '  it("totals the cart", () => {',
    `    ${EXPECT}(total).to.equal(3);`,
    `    ${EXPECT}(total).to.equal(total);`,
    "  });",
  ],
  [
    "tests/test_cart.py",
    "    def test_total(self):",
    `        self.${ASSERT_IS}(r, expected)`,
    `        self.${ASSERT_IS}(r, r)`,
    "        self.assertTrue(r)",
  ],
];

describe("TI17: an expected value replaced by the value itself (new spellings)", () => {
  for (const [path, above, removed, added, below] of CASES) {
    it(`AC-7: ${removed.trim()} replaced by ${added.trim()} in one hunk of ${path} gives one TI17 block signal at the added line`, async () => {
      const signals = signalsOf(await runDiff(replaceLine(path, above, removed, added, below), "block"), ID);
      expect(signals.map((s) => `${s.severity} ${s.path}:${s.line}`)).toEqual([`block ${path}:11`]);
    });
  }
});
