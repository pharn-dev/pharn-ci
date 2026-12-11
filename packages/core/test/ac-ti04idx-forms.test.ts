import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-426 step 2 (TI04 from the test index), AC-2 and AC-3: a focus after another statement on the same line, a call
// wrapped over two lines, and every focus spelling TI04 reads, each read from the test index at the line where the call
// starts. check() is loaded inside the test body. Every test text is an array of quoted strings and every focus
// spelling is built from parts, so no line of this file starts with a focus form.

const REPO_ROOT = "/home/runner/work/demo/demo";
const ONLY = ["on", "ly"].join("");
const FIT = ["f", "it"].join("");
const FDESCRIBE = ["f", "describe"].join("");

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

const BODY = ["  expect(1).toBe(1);", "});"];

describe("CORE-426: TI04 reads a focus wherever the call stands", () => {
  it("AC-2: a focus after another statement and a focus wrapped over two lines each give one TI04 at line 1", async () => {
    const joined = "src/joined.test.ts";
    const wrapped = "src/wrapped.test.ts";
    const report = await runCheck([
      {
        path: joined,
        base: ["setup();", 'it("a", () => {', ...BODY],
        head: [`setup(); it.${ONLY}("a", () => {`, ...BODY],
      },
      {
        path: wrapped,
        base: ['it("a", () => {', ...BODY],
        head: ["it", `  .${ONLY}("a", () => {`, ...BODY],
      },
    ]);
    expect(ti04Of(report, joined)).toEqual([{ line: 1, severity: "block" }]);
    expect(ti04Of(report, wrapped)).toEqual([{ line: 1, severity: "block" }]);
  });

  it("AC-3: each of the ten focus spellings after setup(); gives one TI04 at line 1", async () => {
    const spellings = [
      ["it", ONLY],
      ["test", ONLY],
      ["describe", ONLY],
      ["test", "describe", ONLY],
      [FIT],
      [FDESCRIBE],
      ["context", ONLY],
      ["specify", ONLY],
      ["it", ONLY, "failing"],
      ["it", "concurrent", ONLY],
    ].map((parts) => parts.join("."));
    const path = "src/user.test.ts";
    const results: Record<string, { line: number | null; severity: string }[]> = {};
    for (const spelling of spellings) {
      const report = await runCheck([
        { path, base: ["setup();", 'it("a", () => {', ...BODY], head: [`setup(); ${spelling}("a", () => {`, ...BODY] },
      ]);
      results[spelling] = ti04Of(report, path);
    }
    const expected = Object.fromEntries(spellings.map((s) => [s, [{ line: 1, severity: "block" }]]));
    expect(results).toEqual(expected);
  });
});
