import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-620 (TI03 reads a same-file top-level `const` alias), AC-3: for each skip or focus spelling, a call through
// `const a = <spelling>;` gives the same TI03 and TI04 signals as the spelling written in place. check() is loaded
// inside the test body. Spellings and texts are quoted strings, so no line of this file starts with a skip or focus
// form, and this file declares no real alias of a runner spelling.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "src/user.test.ts";
const SPELLINGS = [
  "it.skip",
  "test.skip",
  "describe.skip",
  "xit",
  "xdescribe",
  "it.todo",
  "it.only",
  "describe.only",
  "fit",
  "fdescribe",
];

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

/** The sorted `[id, severity, detail]` triples of the TI03 and TI04 signals of PATH (lines not compared). */
function triples(report: Report): string[][] {
  return report.testIntegrity.signals
    .filter((s) => (String(s.id) === "TI03" || String(s.id) === "TI04") && s.path === PATH)
    .map((s) => [String(s.id), s.severity, s.detail])
    .sort((a, b) => {
      const x = a.join("\u0000");
      const y = b.join("\u0000");
      return x < y ? -1 : x > y ? 1 : 0;
    });
}

describe("CORE-620: every skip and focus spelling reads the same through a top-level const alias", () => {
  it("AC-3: for each spelling, the aliased file gives the same TI03 and TI04 signals as the literal file, and at least one", async () => {
    const base = ['it("n", () => {});'];
    for (const spelling of SPELLINGS) {
      const aliased = await runCheck(
        [{ path: PATH, base, head: [`const a = ${spelling};`, 'a("n", () => {});'] }],
        "block",
      );
      const literal = await runCheck([{ path: PATH, base, head: [`${spelling}("n", () => {});`] }], "block");
      expect(triples(aliased), `the aliased ${spelling} gives a signal`).not.toEqual([]);
      expect(triples(aliased), `the aliased ${spelling} reads as the literal one`).toEqual(triples(literal));
    }
  });
});
