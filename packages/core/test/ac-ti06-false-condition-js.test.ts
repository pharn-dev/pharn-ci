import { describe, expect, it } from "vitest";
import type { Report, TestIntegritySignal as Signal } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// check() is loaded inside each test body: the AC tests are written before the false-condition reason exists, so
// nothing the build adds may run while the file loads. The inputs are built here, base and head text with the
// matching `--unified=0` diff, so the test does not depend on a fixture the build writes.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "src/cart.test.ts";
const REASON = "an assertion moved under a condition that is always false";
const CONDITIONS = ["false", "0", "null", "undefined", '""', "!true", "!1"] as const;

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

const BASE = [
  'import { expect, it } from "vitest";',
  'import { add } from "./add.js";',
  "",
  'it("adds", () => {',
  "  expect(add(1, 2)).toBe(3);",
  "});",
];

/** The head: the same test, its one assertion kept but moved into `if (<condition>) { … }`. */
const headWith = (condition: string) => [
  'import { expect, it } from "vitest";',
  'import { add } from "./add.js";',
  "",
  'it("adds", () => {',
  `  if (${condition}) {`,
  "    expect(add(1, 2)).toBe(3);",
  "  }",
  "});",
];

async function run(head: readonly string[], mode: "block" | "warn"): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diffOf(PATH, BASE, head) },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [...fixture("test-files-deleted/files.txt").trim().split("\n"), PATH].sort(),
    testSources: {
      base: { files: [{ path: PATH, text: text(BASE) }], dropped: [] },
      head: { files: [{ path: PATH, text: text(head) }], dropped: [] },
    },
    testIntegrityMode: { input: mode },
  });
  expectValidReport(report);
  return report;
}

const ti06Of = (report: Report): Signal[] => report.testIntegrity.signals.filter((s) => String(s.id) === "TI06");

describe("TI06: an assertion moved under an if whose condition is a literal falsy value (JS/TS)", () => {
  it('AC-1: an assertion moved under if (false), if (0), if (null), if (undefined), if (""), if (!true) or if (!1) gives one TI06 at the head test line at the mode level, block in mode block and warn in mode warn', async () => {
    for (const condition of CONDITIONS) {
      const head = headWith(condition);
      const testLine = head.indexOf('it("adds", () => {') + 1;
      expect(testLine, "the head test line").toBe(4);
      for (const mode of ["block", "warn"] as const) {
        const label = `if (${condition}), mode ${mode}`;
        const ti06 = ti06Of(await run(head, mode));
        expect(ti06, label).toHaveLength(1);
        const signal = ti06[0] as Signal;
        expect(
          { id: String(signal.id), severity: signal.severity, path: signal.path, line: signal.line },
          label,
        ).toEqual({ id: "TI06", severity: mode, path: PATH, line: testLine });
        expect(signal.detail, label).toContain(REASON);
      }
    }
  });
});
