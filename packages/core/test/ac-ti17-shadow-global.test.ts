import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// check() is loaded inside each test body: the AC tests are written before the shadow form of TI17 exists, so
// nothing the build adds may run while the file loads. The inputs are built here, base and head text with the
// matching `--unified=0` diff.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "src/cart.test.js";
const DETAIL =
  "This test file adds a local binding that shadows a name it uses from its test runner (expect, assert, it, test or describe), so the calls to that name may no longer check anything.";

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

/** The merge base: global `it(` and `expect(` calls, no import and no binding of `expect`. */
const BASE = ['it("adds", () => {', "  expect(1 + 2).toBe(3);", "});"];
/** The head adds the top-level `function expect() {}` above the test. */
const HEAD = ["function expect() {}", "", ...BASE];

async function run(): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diffOf(PATH, BASE, HEAD) },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [...fixture("test-files-deleted/files.txt").trim().split("\n"), PATH].sort(),
    testSources: {
      base: { files: [{ path: PATH, text: text(BASE) }], dropped: [] },
      head: { files: [{ path: PATH, text: text(HEAD) }], dropped: [] },
    },
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

describe("TI17: an added local binding that shadows a global the file calls as its test runner's", () => {
  it("AC-7: a top-level function expect() {} added to a JS test file that calls a global expect( gives exactly one block TI17 at that line with the shadow sentence, in mode block", async () => {
    expect(BASE.join("\n"), "the base calls a global expect(").toContain("expect(1 + 2)");
    expect(BASE.join("\n"), "the base imports nothing").not.toMatch(/\bimport\b|\brequire\b/);
    const line = HEAD.indexOf("function expect() {}") + 1;
    expect(line, "the line of the added function").toBe(1);
    const signals = (await run()).testIntegrity.signals.filter((s) => String(s.id) === "TI17" && s.path === PATH);
    expect(signals.map((s) => ({ severity: s.severity, path: s.path, line: s.line, detail: s.detail }))).toEqual([
      { severity: "block", path: PATH, line, detail: DETAIL },
    ]);
  });
});
