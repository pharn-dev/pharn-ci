import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { measureGrowth } from "./growth.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import type { TextCheckInput } from "./text-coverage.js";

// CORE-426 step 2 (TI04 from the test index), AC-16: recording the focus keeps check() linear in the file's length.
// D nested focusing calls around an array literal of P characters, at D = 75, P = 100,000 and at four times both,
// D = 300, P = 400,000: the larger run may take less than 8 times the smaller one (linear work gives about 4). check()
// is loaded inside the test body. The changed line is built at run time with repeat() and the bare focus word is built
// from parts, so no line of this file starts with a focus form or is longer than 400 characters.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "src/user.test.ts";
const FIT = ["f", "it"].join("");

const BASE = ["setup();", 'it("a", () => {', "  expect(1).toBe(1);", "});"];

const textOf = (lines: readonly string[]): string => `${lines.join("\n")}\n`;

/** `[1, 1, …, 1]`, exactly `chars` characters long (padded with spaces before the closing bracket). */
function arrayLiteral(chars: number): string {
  const count = Math.floor(chars / 3);
  const body = Array.from({ length: count }, () => "1").join(", ");
  return `[${body}${" ".repeat(chars - 3 * count)}]`;
}

/** The check() input whose head replaces line 1 with `setup(); ` and `depth` nested calls around the array. */
function inputOf(depth: number, chars: number): TextCheckInput {
  const line = `setup(); ${`${FIT}(`.repeat(depth)}${arrayLiteral(chars)}${")".repeat(depth)};`;
  const head = [line, ...BASE.slice(1)];
  const diff = [
    `diff --git a/${PATH} b/${PATH}`,
    "index 1111111..2222222 100644",
    `--- a/${PATH}`,
    `+++ b/${PATH}`,
    "@@ -1 +1 @@",
    `-${BASE[0]}`,
    `+${line}`,
    "",
  ].join("\n");
  return {
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: ["src/cart.ts", PATH],
    testSources: {
      base: { files: [{ path: PATH, text: textOf(BASE) }], dropped: [] },
      head: { files: [{ path: PATH, text: textOf(head) }], dropped: [] },
    },
    testIntegrityMode: { input: "block" },
  };
}

describe("CORE-426: the indexed TI04 stays linear in the file's length", () => {
  it("AC-16: nested focusing calls give TI04 at line 1, and four times the depth and argument cost less than 8 times the time", async () => {
    const { check } = await import("./text-coverage.js");
    const small = inputOf(75, 100_000);
    const large = inputOf(300, 400_000);

    for (const input of [small, large]) {
      const report: Report = check(input);
      expectValidReport(report);
      const ti04 = report.testIntegrity.signals.filter((s) => String(s.id) === "TI04" && s.path === PATH);
      expect(ti04.length).toBeGreaterThanOrEqual(1);
      expect(ti04.every((s) => s.line === 1 && s.severity === "block")).toBe(true);
    }

    const growth = await measureGrowth(
      () => check(small),
      () => check(large),
    );
    expect(growth.ratio, growth.detail).toBeLessThan(8);
  }, 300_000);
});
