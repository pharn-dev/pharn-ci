import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-620 (TI03 reads a same-file top-level `const` alias), AC-7: the alias name follows the line reader's own name
// grammar, so an ASCII name is read and a non-ASCII one is not. The non-ASCII letter appears in this file only as a JS
// unicode escape inside a string literal. check() is loaded inside the test body. Every test text is an array of
// quoted strings, so no line of this file starts with a skip or focus form, and this file declares no real alias of a
// runner spelling.

const REPO_ROOT = "/home/runner/work/demo/demo";
const E_ACUTE = "é";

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

describe("CORE-620: the alias name follows the line reader's name grammar", () => {
  it("AC-7: an alias named s gives a TI03 signal at line 2, and an alias named with a non-ASCII letter gives no TI03 or TI04 signal", async () => {
    const tail = ['  it("a", () => {});', "});"];
    const report = await runCheck(
      [
        { path: "src/ascii.test.ts", base: BASE, head: ["const s = describe.skip;", 's("all", () => {', ...tail] },
        {
          path: "src/accent.test.ts",
          base: BASE,
          head: [`const ${E_ACUTE} = describe.skip;`, `${E_ACUTE}("all", () => {`, ...tail],
        },
      ],
      "block",
    );
    const signals = report.testIntegrity.signals;

    const ascii = signals.filter((s) => String(s.id) === "TI03" && s.path === "src/ascii.test.ts").map((s) => s.line);
    expect(ascii).toContain(2);

    const accent = signals.filter(
      (s) => (String(s.id) === "TI03" || String(s.id) === "TI04") && s.path === "src/accent.test.ts",
    );
    expect(accent).toEqual([]);
  });
});
