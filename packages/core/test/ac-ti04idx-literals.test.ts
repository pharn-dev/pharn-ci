import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-426 step 2 (TI04 from the test index), AC-6: a focus spelling that sits only inside a template literal or a
// block comment gives no TI04 in an indexed file, modified or added. check() is loaded inside the test body. Every test
// text is an array of quoted strings and the focus text is built from parts, so no line of this file starts with a
// focus form.

const REPO_ROOT = "/home/runner/work/demo/demo";
const ONLY = ["on", "ly"].join("");
const FOCUS_TEXT = `${["it", ONLY].join(".")}("x", () => {});`;
const BACKTICK = "`";

interface ChangedFile {
  path: string;
  /** Absent for an added file. */
  base?: readonly string[];
  head: readonly string[];
}

const textOf = (lines: readonly string[]): string => `${lines.join("\n")}\n`;
const byPath = (a: { path: string }, b: { path: string }) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0);

/** A `--unified=0` git diff of one file: an added file, or one hunk between the common prefix and suffix. */
function fileDiff({ path, base, head }: ChangedFile): string {
  if (base === undefined) {
    const range = head.length === 1 ? "1" : `1,${head.length}`;
    const lines = [
      `diff --git a/${path} b/${path}`,
      "new file mode 100644",
      "index 0000000..2222222",
      "--- /dev/null",
      `+++ b/${path}`,
      `@@ -0,0 +${range} @@`,
      ...head.map((line) => `+${line}`),
    ];
    return `${lines.join("\n")}\n`;
  }
  let pre = 0;
  while (pre < base.length && pre < head.length && base[pre] === head[pre]) pre++;
  let suf = 0;
  while (
    suf < base.length - pre &&
    suf < head.length - pre &&
    base[base.length - 1 - suf] === head[head.length - 1 - suf]
  ) {
    suf++;
  }
  const removed = base.slice(pre, base.length - suf);
  const added = head.slice(pre, head.length - suf);
  const range = (count: number) => (count === 0 ? `${pre},0` : count === 1 ? `${pre + 1}` : `${pre + 1},${count}`);
  const lines = [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    `@@ -${range(removed.length)} +${range(added.length)} @@`,
    ...removed.map((line) => `-${line}`),
    ...added.map((line) => `+${line}`),
  ];
  return `${lines.join("\n")}\n`;
}

async function runCheck(files: readonly ChangedFile[]): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const sorted = [...files].sort(byPath);
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: sorted.map(fileDiff).join("") },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [...sorted.map((f) => f.path), "src/cart.ts"].sort(),
    testSources: {
      base: {
        files: sorted.flatMap((f) => (f.base === undefined ? [] : [{ path: f.path, text: textOf(f.base) }])),
        dropped: [],
      },
      head: { files: sorted.map((f) => ({ path: f.path, text: textOf(f.head) })), dropped: [] },
    },
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

const TEST = ['it("a", () => {', "  expect(1).toBe(1);", "});"];
const TEMPLATE_IN_TEST = [
  'it("a", () => {',
  `  const text = ${BACKTICK}`,
  FOCUS_TEXT,
  `${BACKTICK};`,
  "  expect(1).toBe(1);",
  "});",
];

describe("CORE-426: a focus spelling inside a literal or a comment gives no TI04 in an indexed file", () => {
  it("AC-6: a template literal, a block comment and an added file's template literal give no TI04 signal and no TEST_INTEGRITY_TI04 message", async () => {
    const report = await runCheck([
      { path: "src/template.test.ts", base: TEST, head: TEMPLATE_IN_TEST },
      { path: "src/comment.test.ts", base: TEST, head: ["/*", FOCUS_TEXT, "*/", ...TEST] },
      { path: "src/new.test.ts", head: TEMPLATE_IN_TEST },
    ]);
    expect(report.testIntegrity.signals.filter((s) => String(s.id) === "TI04")).toEqual([]);
    expect(report.messages.filter((m) => m.code === "TEST_INTEGRITY_TI04")).toEqual([]);
  });
});
