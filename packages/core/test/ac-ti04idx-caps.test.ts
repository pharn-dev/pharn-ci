import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-426 step 2 (TI04 from the test index), AC-4, AC-5 and AC-11: a focus padded past character 400 or past line
// 5000 of the kept diff text is read from the test index, and the cap of 20 signals per file holds. check() is loaded
// inside the test body. Long texts are built at run time and every focus spelling is built from parts, so no line of
// this file starts with a focus form or is longer than 400 characters.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "src/user.test.ts";
const ONLY = ["on", "ly"].join("");
const FOCUS_IT = ["it", ONLY].join(".");

const textOf = (lines: readonly string[]): string => `${lines.join("\n")}\n`;

/** A `--unified=0` git diff of one modified file: one hunk over the lines between the common prefix and suffix. */
function fileDiff(path: string, base: readonly string[], head: readonly string[]): string {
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

async function runCheck(base: readonly string[], head: readonly string[]): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: fileDiff(PATH, base, head) },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: ["src/cart.ts", PATH],
    testSources: {
      base: { files: [{ path: PATH, text: textOf(base) }], dropped: [] },
      head: { files: [{ path: PATH, text: textOf(head) }], dropped: [] },
    },
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

const ti04Of = (report: Report) =>
  report.testIntegrity.signals
    .filter((s) => String(s.id) === "TI04" && s.path === PATH)
    .map(({ line, severity }) => ({ line, severity }));

const BASE = ['it("a", () => {', "  expect(1).toBe(1);", "});"];

describe("CORE-426: TI04 on an indexed file is not bound by the kept-text caps", () => {
  it("AC-4: a focus after 420 spaces on line 1 gives one TI04 at line 1", async () => {
    const head = [`${" ".repeat(420)}${FOCUS_IT}("a", () => {`, ...BASE.slice(1)];
    expect(ti04Of(await runCheck(BASE, head))).toEqual([{ line: 1, severity: "block" }]);
  });

  it("AC-5: a focus after 5001 added lines gives one TI04 at line 5005", async () => {
    const padding = Array.from({ length: 5001 }, (_, i) => `const c${i + 1} = ${i + 1};`);
    const head = [...BASE, ...padding, `${FOCUS_IT}("b", () => {`, "  expect(2).toBe(2);", "});"];
    expect(head[5004]).toBe(`${FOCUS_IT}("b", () => {`);
    expect(ti04Of(await runCheck(BASE, head))).toEqual([{ line: 5005, severity: "block" }]);
  });

  it("AC-11: 25 lines each focused after setup(); give exactly 20 TI04 signals, at lines 1 to 20", async () => {
    const lineOf = (focus: string, i: number) => `setup(); ${focus}("t${i}", () => { expect(1).toBe(1); });`;
    const base = Array.from({ length: 25 }, (_, i) => lineOf("it", i + 1));
    const head = Array.from({ length: 25 }, (_, i) => lineOf(FOCUS_IT, i + 1));
    const signals = ti04Of(await runCheck(base, head));
    expect(signals.every((s) => s.severity === "block")).toBe(true);
    const lines = signals.map((s) => s.line ?? 0).sort((a, b) => a - b);
    expect(lines).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
  });
});
