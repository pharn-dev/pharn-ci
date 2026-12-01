import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-620 (TI03 reads a same-file top-level `const` alias), AC-5: the tests inside a call through an alias of the
// plain runner keep their names, so nothing reads as removed, renamed, skipped or focused. check() is loaded inside the
// test body. Every test text is an array of quoted strings, so no line of this file starts with a skip or focus form,
// and this file declares no real alias of a runner spelling.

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

describe("CORE-620: an alias of the plain runner keeps the names of the tests inside its call", () => {
  it("AC-5: d(...) under const d = describe in place of describe(...) gives no TI02, TI03 or TI04 signal and lists no test of the file as removed or renamed", async () => {
    const body = ['  it("a", () => {', "    expect(1).toBe(1);", "  });", "});"];
    const report = await runCheck(
      [
        {
          path: PATH,
          base: ['describe("all", () => {', ...body],
          head: ["const d = describe;", 'd("all", () => {', ...body],
        },
      ],
      "block",
    );
    const ids = report.testIntegrity.signals.filter((s) => s.path === PATH).map((s) => String(s.id));
    expect(ids.filter((id) => id === "TI02" || id === "TI03" || id === "TI04")).toEqual([]);

    const changes = report.testIntegrity.changes;
    if (changes !== undefined) {
      const removed = changes.removed.filter((entry) => entry.path === PATH);
      const renamed = changes.renamed.filter((entry) => entry.path === PATH);
      expect(removed, "no test of the file is listed as removed").toEqual([]);
      expect(renamed, "no test of the file is listed as renamed").toEqual([]);
    }
  });
});
