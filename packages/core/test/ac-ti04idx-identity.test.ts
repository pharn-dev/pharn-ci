import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-426 step 2 (TI04 from the test index), AC-7 and AC-8: a test or suite is identified by its kind and its own
// name, so a focus the base already had for that identity gives nothing when it only moves or its suite is renamed, and
// a focused suite is not the focused test of the same name. check() is loaded inside the test body. Every test text is
// an array of quoted strings and every focus spelling is built from parts, so no line of this file starts with a focus
// form.

const REPO_ROOT = "/home/runner/work/demo/demo";
const ONLY = ["on", "ly"].join("");
const FOCUS_IT = ["it", ONLY].join(".");
const FOCUS_DESCRIBE = ["describe", ONLY].join(".");

interface ChangedFile {
  path: string;
  base: readonly string[];
  head: readonly string[];
}

const textOf = (lines: readonly string[]): string => `${lines.join("\n")}\n`;
const byPath = (a: { path: string }, b: { path: string }) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0);

/** A `--unified=0` git diff of one modified file: one hunk over the lines between the common prefix and suffix. */
function fileDiff({ path, base, head }: ChangedFile): string {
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
      base: { files: sorted.map((f) => ({ path: f.path, text: textOf(f.base) })), dropped: [] },
      head: { files: sorted.map((f) => ({ path: f.path, text: textOf(f.head) })), dropped: [] },
    },
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

const ti04Of = (report: Report, path: string) =>
  report.testIntegrity.signals
    .filter((s) => String(s.id) === "TI04" && s.path === path)
    .map(({ line, severity }) => ({ line, severity }));

describe("CORE-426: TI04 compares focus by kind and own name", () => {
  it("AC-7: a focus split onto its own line and a focus whose suite is renamed give no TI04", async () => {
    const split = "src/split.test.ts";
    const suite = "src/suite.test.ts";
    const report = await runCheck([
      {
        path: split,
        base: [`setup(); ${FOCUS_IT}("a", () => {`, "  expect(1).toBe(1);", "});"],
        head: ["setup();", `${FOCUS_IT}("a", () => {`, "  expect(1).toBe(1);", "});"],
      },
      {
        path: suite,
        base: [`describe("user", () => { ${FOCUS_IT}("a", () => {`, "  expect(1).toBe(1);", "}); });"],
        head: ['describe("account", () => {', `  ${FOCUS_IT}("a", () => {`, "    expect(1).toBe(1);", "  });", "});"],
      },
    ]);
    expect(ti04Of(report, split)).toEqual([]);
    expect(ti04Of(report, suite)).toEqual([]);
  });

  it("AC-8: a focused test a that becomes a focused suite a gives one TI04 at line 1", async () => {
    const path = "src/user.test.ts";
    const report = await runCheck([
      {
        path,
        base: [`${FOCUS_IT}("a", () => {`, "  expect(1).toBe(1);", "});"],
        head: [`${FOCUS_DESCRIBE}("a", () => {`, '  it("b", () => {', "    expect(1).toBe(1);", "  });", "});"],
      },
    ]);
    expect(ti04Of(report, path)).toEqual([{ line: 1, severity: "block" }]);
  });
});
