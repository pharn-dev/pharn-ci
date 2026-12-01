import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-620 (TI03 reads a same-file top-level `const` alias), AC-6: the alias is read only when its name is bound exactly
// once in the file, by that one top-level `const`. check() is loaded inside the test body. Every test text is an array
// of quoted strings, so no line of this file starts with a skip or focus form, and this file declares no real alias of
// a runner spelling.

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
const HEAD = ["const d = describe.skip;", 'd("all", () => {', '  it("a", () => {});', "});"];

/** Each other binding of `d`, appended to the AC-1 head, by the file that holds it. */
const OTHER_BINDINGS: readonly [string, string][] = [
  ["src/nested.test.ts", "function helper() { const d = 1; return d; }"],
  ["src/param.test.ts", "function helper(d) { return d; }"],
  ["src/import.test.ts", 'import { d } from "./helpers";'],
  ["src/assign.test.ts", "d = describe;"],
  ["src/redeclared.test.ts", "let d;"],
];

describe("CORE-620: an alias is read only when its name is bound exactly once in the file", () => {
  it("AC-6: the file whose d is bound once gives a TI03 signal at line 2, and none of the five files with another binding of d gives a TI03 or TI04 signal", async () => {
    const files: ChangedFile[] = [
      { path: "src/once.test.ts", base: BASE, head: HEAD },
      ...OTHER_BINDINGS.map(([path, extra]) => ({ path, base: BASE, head: [...HEAD, extra] })),
    ];
    const report = await runCheck(files, "block");
    const signals = report.testIntegrity.signals;

    const once = signals.filter((s) => String(s.id) === "TI03" && s.path === "src/once.test.ts").map((s) => s.line);
    expect(once).toContain(2);

    for (const [path] of OTHER_BINDINGS) {
      const found = signals.filter((s) => (String(s.id) === "TI03" || String(s.id) === "TI04") && s.path === path);
      expect(found, `${path} has no TI03 or TI04 signal`).toEqual([]);
    }
  });
});
