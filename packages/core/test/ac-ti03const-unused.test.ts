import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-620 (TI03 reads a same-file top-level `const` alias), AC-8: only a call through the alias can give a signal,
// never the declaration itself. check() is loaded inside the test body. Every test text is an array of quoted strings,
// so no line of this file starts with a skip or focus form, and this file declares no real alias of a runner spelling.

const REPO_ROOT = "/home/runner/work/demo/demo";

interface ChangedFile {
  path: string;
  base: readonly string[];
  head: readonly string[];
}

const textOf = (lines: readonly string[]): string => `${lines.join("\n")}\n`;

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

async function runCheck(files: readonly ChangedFile[], mode: "block" | "warn"): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const sorted = [...files].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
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
    testIntegrityMode: { input: mode },
  });
  expectValidReport(report);
  return report;
}

const BASE = ['describe("all", () => {', '  it("a", () => {});', "});"];

describe("CORE-620: an alias declared but never called gives nothing; a call through it gives the signal", () => {
  it("AC-8: an unused alias gives no TI03 or TI04 signal, no file has a signal at its const line, and the called alias gives TI03 at the e(...) line", async () => {
    const called = ["const e = describe.skip;", 'e("all", () => {', '  it("a", () => {});', "});"];
    const report = await runCheck(
      [
        { path: "src/unused.test.ts", base: BASE, head: ["const d = describe.skip;", ...BASE] },
        { path: "src/called.test.ts", base: BASE, head: called },
      ],
      "block",
    );
    const signals = report.testIntegrity.signals;
    const isSkipOrFocus = (id: unknown) => String(id) === "TI03" || String(id) === "TI04";

    expect(signals.filter((s) => isSkipOrFocus(s.id) && s.path === "src/unused.test.ts")).toEqual([]);
    expect(
      signals.filter((s) => (s.path === "src/unused.test.ts" || s.path === "src/called.test.ts") && s.line === 1),
      "no signal at the line of either const",
    ).toEqual([]);

    const callLine = called.findIndex((line) => line.startsWith('e("all"')) + 1;
    expect(callLine).toBe(2);
    const ti03 = signals.filter((s) => String(s.id) === "TI03" && s.path === "src/called.test.ts").map((s) => s.line);
    expect(ti03).toContain(callLine);
  });
});
