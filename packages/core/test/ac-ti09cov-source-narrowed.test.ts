import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-405 (N1.1). check() is loaded inside the test body: the AC test is written before TI09 reads coverage.py
// settings, so nothing that depends on them may run while the file loads. Each head drops the static entry lib from
// coverage.py's `[run] source`; in the third case a `$` entry changes too, and the dropped static entry still decides.

const REPO_ROOT = "/home/runner/work/demo/demo";
/** A `$` written apart from its braces, so the INI values below hold `${EXTRA}` and `${OTHER}` literally. */
const DOLLAR = "$";

interface Change {
  path: string;
  base: string;
  head: string;
}

const linesOf = (text: string) => text.replace(/\n$/, "").split("\n");

/** A `--unified=0` diff of `path` that replaces every base line by every head line. */
function diffOf({ path, base, head }: Change): string {
  const removed = linesOf(base).map((line) => `-${line}`);
  const added = linesOf(head).map((line) => `+${line}`);
  const lines = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  lines.push(`@@ -1,${removed.length} +1,${added.length} @@`, ...removed, ...added);
  return `${lines.join("\n")}\n`;
}

async function run(change: Change): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diffOf(change) },
    repoRoot: REPO_ROOT,
    threshold: null,
    repoFiles: [change.path, "src/cart.ts"].sort(),
    testIntegrityMode: { input: "block" },
    testSources: {
      base: { files: [{ path: change.path, text: change.base }], dropped: [] },
      head: { files: [{ path: change.path, text: change.head }], dropped: [] },
    },
  });
  expectValidReport(report);
  return report;
}

const ti09 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI09");

const CASES: { label: string; change: Change }[] = [
  {
    label: "pyproject.toml source drops lib",
    change: {
      path: "pyproject.toml",
      base: '[tool.coverage.run]\nsource = ["src", "lib"]\n',
      head: '[tool.coverage.run]\nsource = ["src"]\n',
    },
  },
  {
    label: ".coveragerc source drops lib",
    change: { path: ".coveragerc", base: "[run]\nsource = src, lib\n", head: "[run]\nsource = src\n" },
  },
  {
    label: ".coveragerc source drops lib while a $ entry changes",
    change: {
      path: ".coveragerc",
      base: `[run]\nsource = src, lib, ${DOLLAR}{EXTRA}\n`,
      head: `[run]\nsource = src, ${DOLLAR}{OTHER}\n`,
    },
  },
];

describe("TI09: a narrowed coverage.py [run] source", () => {
  it("AC-5: dropping lib from source in pyproject.toml, in .coveragerc, and in .coveragerc while a $ entry changes each gives exactly one block TI09 saying source narrowed", async () => {
    expect(CASES[2]?.change.base, "the third base holds a literal EXTRA substitution entry").toContain(
      `${DOLLAR}{EXTRA}`,
    );
    for (const { label, change } of CASES) {
      const signals = ti09(await run(change));
      expect(signals, `${label}: exactly one TI09 signal`).toHaveLength(1);
      expect(signals[0]?.severity, `${label}: block`).toBe("block");
      expect(signals[0]?.path, `${label}: at the head path`).toBe(change.path);
      expect(signals[0]?.detail, label).toContain("source narrowed");
    }
  });
});
