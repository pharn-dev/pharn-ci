import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-405 (N1.1). check() is loaded inside the test body: the AC test is written before TI09 reads coverage.py
// settings, so nothing that depends on them may run while the file loads. Each file holds coverage.py's `[run] omit`
// with the one entry tests/* at the merge base, and the head adds src/billing/*: comma-separated in the INI files (and
// newline-separated in a second .coveragerc case), a TOML array in pyproject.toml.

const REPO_ROOT = "/home/runner/work/demo/demo";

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
    label: ".coveragerc [run], comma-separated",
    change: { path: ".coveragerc", base: "[run]\nomit = tests/*\n", head: "[run]\nomit = tests/*, src/billing/*\n" },
  },
  {
    label: ".coveragerc [run], newline-separated",
    change: {
      path: ".coveragerc",
      base: "[run]\nomit = tests/*\n",
      head: "[run]\nomit =\n    tests/*\n    src/billing/*\n",
    },
  },
  {
    label: "setup.cfg [coverage:run]",
    change: {
      path: "setup.cfg",
      base: "[metadata]\nname = demo\n\n[coverage:run]\nomit = tests/*\n",
      head: "[metadata]\nname = demo\n\n[coverage:run]\nomit = tests/*, src/billing/*\n",
    },
  },
  {
    label: "tox.ini [coverage:run]",
    change: {
      path: "tox.ini",
      base: "[tox]\nenvlist = py312\n\n[coverage:run]\nomit = tests/*\n",
      head: "[tox]\nenvlist = py312\n\n[coverage:run]\nomit = tests/*, src/billing/*\n",
    },
  },
  {
    label: "pyproject.toml [tool.coverage.run]",
    change: {
      path: "pyproject.toml",
      base: '[project]\nname = "demo"\n\n[tool.coverage.run]\nomit = ["tests/*"]\n',
      head: '[project]\nname = "demo"\n\n[tool.coverage.run]\nomit = ["tests/*", "src/billing/*"]\n',
    },
  },
];

describe("TI09: a widened coverage.py [run] omit", () => {
  it("AC-3: adding src/billing/* to omit in .coveragerc (comma and newline lists), setup.cfg, tox.ini and pyproject.toml each gives exactly one block TI09 at that file saying omit widened", async () => {
    for (const { label, change } of CASES) {
      const signals = ti09(await run(change));
      expect(signals, `${label}: exactly one TI09 signal`).toHaveLength(1);
      expect(signals[0]?.severity, `${label}: block`).toBe("block");
      expect(signals[0]?.path, `${label}: at the head path`).toBe(change.path);
      expect(signals[0]?.detail, label).toContain("omit widened");
    }
  });
});
