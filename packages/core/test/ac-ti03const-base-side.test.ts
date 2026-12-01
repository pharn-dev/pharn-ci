import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-620 (TI03 reads a same-file top-level `const` alias), AC-9: removed lines are read with the base side's
// aliases, so a skip only respelled from the alias to the literal form is not an added skip. check() is loaded inside
// the test body. Every test text is an array of quoted strings, so no line of this file starts with a skip or focus
// form, and this file declares no real alias of a runner spelling.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "src/user.test.ts";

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

describe("CORE-620: removed lines are read through the base side's aliases", () => {
  it("AC-9: a skip respelled from d(...) under const d = describe.skip to the literal describe.skip gives no TI03 signal", async () => {
    const report = await runCheck(
      [
        {
          path: PATH,
          base: ["const d = describe.skip;", 'd("all", () => {', '  it("a", () => {});', "});"],
          head: ['describe.skip("all", () => {', '  it("a", () => {});', "});"],
        },
      ],
      "block",
    );
    const ti03 = report.testIntegrity.signals.filter((s) => String(s.id) === "TI03" && s.path === PATH);
    expect(ti03).toEqual([]);
  });
});
