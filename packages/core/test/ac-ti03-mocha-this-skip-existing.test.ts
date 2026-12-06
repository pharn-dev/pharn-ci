import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// check() is loaded inside each test body: the AC tests are written before the in-body skip of an existing test is
// read, so nothing the build adds may run while the file loads. The inputs are built here, base and head text with
// the matching `--unified=0` diff.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "src/user.test.js";
const DETAIL =
  "An unconditional skip call was added at the top of the body of a test that existed before this change, so that test no longer runs.";
const CANNOT_PLACE =
  "A skip was added inside a test body or hook, where the diff cannot tell which test it stops or whether a condition guards it.";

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

const BASE = ['const assert = require("node:assert");', "", 'it("t", function () {', "  assert.equal(1, 1);", "});"];
const HEAD = [
  'const assert = require("node:assert");',
  "",
  'it("t", function () {',
  "  this.skip();",
  "  assert.equal(1, 1);",
  "});",
];

async function run(mode: "block" | "warn"): Promise<Report> {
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
    testIntegrityMode: { input: mode },
  });
  expectValidReport(report);
  return report;
}

describe("TI03: mocha this.skip() added at the top of an existing test's function body", () => {
  it("AC-4: this.skip(); added at the top of an existing mocha test body gives one TI03 at that line at the mode level (block in mode block, warn in mode warn) with the in-body skip sentence, in place of the sentence about a skip the diff cannot place", async () => {
    const line = HEAD.indexOf("  this.skip();") + 1;
    expect(line, "the added line").toBe(4);
    for (const mode of ["block", "warn"] as const) {
      const signals = (await run(mode)).testIntegrity.signals.filter((s) => String(s.id) === "TI03");
      expect(
        signals.map((s) => s.detail),
        `mode ${mode}: no TI03 carries the cannot-place sentence`,
      ).not.toContain(CANNOT_PLACE);
      expect(
        signals.map((s) => ({ path: s.path, line: s.line, severity: s.severity, detail: s.detail })),
        `mode ${mode}`,
      ).toEqual([{ path: PATH, line, severity: mode, detail: DETAIL }]);
    }
  });
});
