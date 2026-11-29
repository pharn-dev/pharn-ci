import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// check() is loaded inside each test body: the AC tests are written before the in-body skip of a new test is read,
// so nothing the build adds may run while the file loads. The inputs are built here, base and head text with the
// matching `--unified=0` diff.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "src/user.test.ts";
const DETAIL = "A skip was added to a test that no removed line of this file opens, so the diff shows it as new.";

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

const BASE = ['import { expect, it } from "vitest";', "", 'it("t", () => {', "  expect(1).toBe(1);", "});"];
const HEAD = [...BASE, "", 'it("new", (ctx) => {', "  ctx.skip();", "  expect(2).toBe(2);", "});"];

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

describe("TI03: a new test whose first statement is ctx.skip()", () => {
  it("AC-5: a new Vitest test whose callback's first statement is ctx.skip(); gives one warn TI03 at that line with the sentence about a skip the diff shows as new, in mode block", async () => {
    const line = HEAD.indexOf("  ctx.skip();") + 1;
    expect(line, "the line of the skip call").toBe(8);
    const signals = (await run()).testIntegrity.signals.filter((s) => String(s.id) === "TI03");
    expect(signals.map((s) => ({ path: s.path, line: s.line, severity: s.severity, detail: s.detail }))).toEqual([
      { path: PATH, line, severity: "warn", detail: DETAIL },
    ]);
  });
});
