import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// check() is loaded inside each test body: the AC tests are written before the in-body skip of an existing test is
// read, so nothing the build adds may run while the file loads. The inputs are built here, base and head text with
// the matching `--unified=0` diff.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "src/user.test.ts";
const DETAIL =
  "An unconditional skip call was added at the top of the body of a test that existed before this change, so that test no longer runs.";

/** A `--unified=0` diff of one modified file: one hunk over the lines between the common prefix and suffix. */
function diffOf(path: string, base: readonly string[], head: readonly string[]): string {
  let start = 0;
  while (start < base.length && start < head.length && base[start] === head[start]) start++;
  let end = 0;
  while (
    end < base.length - start &&
    end < head.length - start &&
    base[base.length - 1 - end] === head[head.length - 1 - end]
  ) {
    end++;
  }
  const removed = base.slice(start, base.length - end);
  const added = head.slice(start, head.length - end);
  const oldPart = removed.length === 0 ? `${start},0` : `${start + 1},${removed.length}`;
  const newPart = added.length === 0 ? `${start},0` : `${start + 1},${added.length}`;
  const lines = [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    `@@ -${oldPart} +${newPart} @@`,
    ...removed.map((l) => `-${l}`),
    ...added.map((l) => `+${l}`),
  ];
  return `${lines.join("\n")}\n`;
}

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

async function run(base: readonly string[], head: readonly string[], mode: "block" | "warn"): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diffOf(PATH, base, head) },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [...fixture("test-files-deleted/files.txt").trim().split("\n"), PATH].sort(),
    testSources: {
      base: { files: [{ path: PATH, text: text(base) }], dropped: [] },
      head: { files: [{ path: PATH, text: text(head) }], dropped: [] },
    },
    testIntegrityMode: { input: mode },
  });
  expectValidReport(report);
  return report;
}

const ti03 = (report: Report) =>
  report.testIntegrity.signals
    .filter((s) => String(s.id) === "TI03")
    .map((s) => ({ path: s.path, line: s.line, severity: s.severity, detail: s.detail }));

/** [the callback's first parameter, the skip statement added as the first statement of the body]. */
const CASES: Array<[param: string, call: string]> = [
  ["ctx", "ctx.skip();"],
  ["context", "context.skip();"],
  ["ctx", 'ctx.skip("flaky on CI");'],
];

describe("TI03: an unconditional skip call on the test callback's first parameter, added to an existing test", () => {
  it('AC-3: ctx.skip();, context.skip(); and ctx.skip("flaky on CI"); added at the top of an existing Vitest test body give one TI03 at the added line with the in-body skip sentence, at the mode level: block in mode block, warn in mode warn', async () => {
    for (const [param, call] of CASES) {
      const base = [
        'import { expect, it } from "vitest";',
        "",
        `it("t", (${param}) => {`,
        "  expect(1).toBe(1);",
        "});",
      ];
      const head = [
        'import { expect, it } from "vitest";',
        "",
        `it("t", (${param}) => {`,
        `  ${call}`,
        "  expect(1).toBe(1);",
        "});",
      ];
      const line = head.indexOf(`  ${call}`) + 1;
      expect(line, "the added line").toBe(4);
      for (const mode of ["block", "warn"] as const) {
        expect(ti03(await run(base, head, mode)), `${call}, mode ${mode}`).toEqual([
          { path: PATH, line, severity: mode, detail: DETAIL },
        ]);
      }
    }
  });
});
