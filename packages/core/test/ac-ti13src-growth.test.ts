import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSources } from "../src/testSources.js";
import { measureGrowth } from "./growth.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import type { TextCheckInput } from "./text-coverage.js";

// CORE-426 step 4 (TI13 from the source copies), AC-13: the scan of the copies is linear in their length, in the number
// of lines and in the length of one line. Each shape runs at two sizes, the larger four times the smaller; the larger
// run may take less than 8 times the smaller one (linear work gives about 4), with no wall-clock budget. check() is
// loaded inside the test body: this file is written before the build, so nothing the build adds may run while it loads.
// Every hint spelling is built from parts and every long line is built at run time with repeat(), so no line of this
// file is a hint or longer than 400 characters.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "src/app.ts";
const IGNORE = ["ig", "nore"].join("");
const ISTANBUL = ["istan", "bul"].join("");
const ISTANBUL_NEXT = `/* ${ISTANBUL} ${IGNORE} next */`;
const NEAR_MISS = `// ${ISTANBUL} `;

const BASE = ["export function a() {", "  return 1;", "}"];

/** `check()`'s input with the source copies the build adds to `CheckInput`. */
type Input = TextCheckInput & { sourceCopies?: TestSources };

const textOf = (lines: readonly string[]): string => `${lines.join("\n")}\n`;

/** The check() input whose head appends `added` to the base text, with the diff and both copies. */
function inputOf(added: readonly string[]): Input {
  const header = `@@ -3,0 +4${added.length === 1 ? "" : `,${added.length}`} @@`;
  const diff = `${[
    `diff --git a/${PATH} b/${PATH}`,
    "index 1111111..2222222 100644",
    `--- a/${PATH}`,
    `+++ b/${PATH}`,
    header,
    ...added.map((line) => `+${line}`),
  ].join("\n")}\n`;
  return {
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [PATH],
    testIntegrityMode: { input: "block" },
    sourceCopies: {
      base: { files: [{ path: PATH, text: textOf(BASE) }], dropped: [] },
      head: { files: [{ path: PATH, text: textOf([...BASE, ...added]) }], dropped: [] },
    },
  };
}

/** Shape 1: N lines `f();`, then the hint, at line N + 4. */
const manyLines = (n: number): Input => inputOf([...Array.from({ length: n }, () => "f();"), ISTANBUL_NEXT]);

/** Shape 2: one line of K near-miss comment starts, then the hint, at line 4. */
const longLine = (k: number): Input => inputOf([`${NEAR_MISS.repeat(k)}${ISTANBUL_NEXT}`]);

describe("CORE-426: the scan of the source copies stays linear", () => {
  it("AC-13: four times the lines or four times one line's length costs less than 8 times the time, with one TI13 each", async () => {
    const { check } = await import("./text-coverage.js");
    const shapes: Array<[label: string, small: Input, large: Input, smallLine: number, largeLine: number]> = [
      ["N lines then the hint", manyLines(25_000), manyLines(100_000), 25_004, 100_004],
      ["one line of K near misses then the hint", longLine(10_000), longLine(40_000), 4, 4],
    ];

    for (const [label, small, large, smallLine, largeLine] of shapes) {
      for (const [input, line] of [
        [small, smallLine],
        [large, largeLine],
      ] as const) {
        const report: Report = check(input);
        expectValidReport(report);
        const ti13 = report.testIntegrity.signals
          .filter((s) => String(s.id) === "TI13" && s.path === PATH)
          .map(({ line, severity }) => ({ line, severity }));
        expect(ti13, `${label}: one TI13 at line ${line}`).toEqual([{ line, severity: "block" }]);
      }

      const growth = await measureGrowth(
        () => check(small),
        () => check(large),
      );
      expect(growth.ratio, `${label}: ${growth.detail}`).toBeLessThan(8);
    }
  }, 300_000);
});
