import { describe, expect, it } from "vitest";
import { runDiff, signalsOf } from "./ac-e1-fix-shared.js";

// ti17-self-compare-2, AC-2. check() is loaded inside the test body (through runDiff, which validates the report against
// schema/report.v2.json): the AC test is written before the self-comparison form exists. The diff alone is given. The
// assertion opener is built from parts, so this file holds no self-comparison as written.

const ID = ["TI", "17"].join("");
const EXPECT = ["exp", "ect"].join("");
const PATH = "src/cart.test.js";
const ADDED = `${EXPECT}(cart.total).toEqual(cart.total);`;

/** A one-hunk diff adding ADDED inside a jest `it("…", () => {` of the test file, at new line 12. */
const DIFF = [
  `diff --git a/${PATH} b/${PATH}`,
  "index 1111111..2222222 100644",
  `--- a/${PATH}`,
  `+++ b/${PATH}`,
  "@@ -10,3 +10,4 @@",
  '   it("totals the cart", () => {',
  "     const cart = makeCart();",
  `+    ${ADDED}`,
  "   });",
  "",
].join("\n");

describe("TI17: a value compared with itself (JavaScript)", () => {
  it(`AC-2: ${ADDED} added inside a test of ${PATH} gives one TI17 signal at the added line, at the mode's level`, async () => {
    const signals = signalsOf(await runDiff(DIFF, "block"), ID);
    expect(signals.map((s) => `${s.severity} ${s.path}:${s.line}`)).toEqual([`block ${PATH}:12`]);
  });
});
