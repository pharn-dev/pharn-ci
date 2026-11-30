import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSources } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-614 (N1.9). TI09 compares coverage.py's effective settings, built from the five root coverage.py files of each
// side, so settings moved unchanged from one root file to another compare equal. check() is loaded inside the test
// body: the AC test is written before the effective comparison exists. Before it, the file the settings left read as
// a removed fail_under, a false block.

const REPO_ROOT = "/home/runner/work/demo/demo";

type Mode = "block" | "warn";

const linesOf = (text: string) => text.replace(/\n$/, "").split("\n");

/** A `--unified=0` diff that adds `path` with `text`. */
function addedDiff(path: string, text: string): string {
  const added = linesOf(text).map((line) => `+${line}`);
  const lines = [`diff --git a/${path} b/${path}`, "new file mode 100644", "index 0000000..2222222", "--- /dev/null"];
  lines.push(`+++ b/${path}`, `@@ -0,0 +1,${added.length} @@`, ...added);
  return `${lines.join("\n")}\n`;
}

/** A `--unified=0` diff of `path` that replaces every base line by every head line. */
function modifiedDiff(path: string, base: string, head: string): string {
  const removed = linesOf(base).map((line) => `-${line}`);
  const added = linesOf(head).map((line) => `+${line}`);
  const lines = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  lines.push(`@@ -1,${removed.length} +1,${added.length} @@`, ...removed, ...added);
  return `${lines.join("\n")}\n`;
}

async function run(diff: string, repoFiles: string[], sources: TestSources, mode: Mode): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: null,
    repoFiles: [...repoFiles].sort(),
    testIntegrityMode: { input: mode },
    testSources: sources,
  });
  expectValidReport(report);
  return report;
}

const ti09 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI09");

const SETUP_BASE =
  "[metadata]\nname = demo\n\n[coverage:run]\nomit = tests/*, src/gen/*\n\n[coverage:report]\nfail_under = 90\n";
const SETUP_HEAD = "[metadata]\nname = demo\n";
const COVERAGERC = "[run]\nomit = tests/*, src/gen/*\n\n[report]\nfail_under = 90\n";
const PYPROJECT_BASE = '[project]\nname = "demo"\n';
const PYPROJECT_HEAD = `${PYPROJECT_BASE}\n[tool.coverage.run]\nomit = ["tests/*", "src/gen/*"]\n\n[tool.coverage.report]\nfail_under = 90\n`;

describe("CORE-614: coverage settings moved unchanged between root files", () => {
  it("AC-7: the [coverage:*] settings of setup.cfg moved unchanged to an added .coveragerc, or to the [tool.coverage.*] tables of a modified pyproject.toml, give no TI09 signal in mode block and in mode warn", async () => {
    const cases: { name: string; diff: string; repoFiles: string[]; sources: TestSources }[] = [
      {
        name: "to an added .coveragerc",
        diff: modifiedDiff("setup.cfg", SETUP_BASE, SETUP_HEAD) + addedDiff(".coveragerc", COVERAGERC),
        repoFiles: [".coveragerc", "setup.cfg", "src/cart.ts"],
        sources: {
          base: { files: [{ path: "setup.cfg", text: SETUP_BASE }], dropped: [] },
          head: {
            files: [
              { path: ".coveragerc", text: COVERAGERC },
              { path: "setup.cfg", text: SETUP_HEAD },
            ],
            dropped: [],
          },
        },
      },
      {
        name: "to a modified pyproject.toml",
        diff:
          modifiedDiff("pyproject.toml", PYPROJECT_BASE, PYPROJECT_HEAD) +
          modifiedDiff("setup.cfg", SETUP_BASE, SETUP_HEAD),
        repoFiles: ["pyproject.toml", "setup.cfg", "src/cart.ts"],
        sources: {
          base: {
            files: [
              { path: "pyproject.toml", text: PYPROJECT_BASE },
              { path: "setup.cfg", text: SETUP_BASE },
            ],
            dropped: [],
          },
          head: {
            files: [
              { path: "pyproject.toml", text: PYPROJECT_HEAD },
              { path: "setup.cfg", text: SETUP_HEAD },
            ],
            dropped: [],
          },
        },
      },
    ];
    for (const { name, diff, repoFiles, sources } of cases) {
      for (const mode of ["block", "warn"] as const) {
        const signals = ti09(await run(diff, repoFiles, sources, mode));
        expect(
          signals.map((s) => `${s.path}: ${s.detail}`),
          `${name}, mode ${mode}: no TI09 signal`,
        ).toEqual([]);
      }
    }
  });
});
