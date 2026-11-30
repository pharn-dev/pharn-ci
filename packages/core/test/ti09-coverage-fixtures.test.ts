import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { TestSourceFile as SourceFile } from "../src/testSources.js";
import { FIXTURES, fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-405 (N1.1). The must-not-trigger cases of the coverage-scope rules: each directory of
// fixtures/test-integrity/TI09-coverage holds a change.diff and the base/ and head/ text of its file (base/ is absent
// for a file the change adds). Every case runs in mode block and in mode warn and must give no TI09 signal and no
// TEST_INTEGRITY_INDEX_UNAVAILABLE message naming its file.

const REPO_ROOT = "/home/runner/work/demo/demo";
const DIR = `${FIXTURES}test-integrity/TI09-coverage`;

const CASES = [
  "pass-added-coveragerc",
  "pass-added-pyproject",
  "pass-added-setup-cfg",
  "pass-added-tox-ini",
  "pass-added-vitest-coverage-include",
  "pass-collect-coverage-from-reordered",
  "pass-collect-coverage-from-unchanged",
  "pass-collect-negation-node-modules",
  "pass-collect-negation-removed",
  "pass-coveragerc-report-shadowed",
  "pass-fail-under-base-nan",
  "pass-fail-under-base-unreadable",
  "pass-fail-under-base-zero",
  "pass-fail-under-raised",
  "pass-fail-under-removed-base-zero",
  "pass-fail-under-same-value",
  "pass-fail-under-unchanged",
  "pass-omit-build-dir-as-written",
  "pass-omit-reordered",
  "pass-omit-venv",
  "pass-vitest-coverage-include-widened",
];

const byPath = (a: SourceFile, b: SourceFile) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0);

/** The `<logical path>.txt` files under one side of a case, as test-source files sorted by logical path. */
function sideFiles(dir: string): SourceFile[] {
  try {
    statSync(dir);
  } catch {
    return [];
  }
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .map((name) => name.split("\\").join("/"))
    .filter((name) => name.endsWith(".txt") && statSync(join(dir, name)).isFile())
    .map((name) => ({ path: name.slice(0, -".txt".length), text: readFileSync(join(dir, name), "utf8") }))
    .sort(byPath);
}

describe("TI09 coverage-scope fixtures", () => {
  it("the directory holds exactly the listed cases", () => {
    expect(readdirSync(DIR).sort()).toEqual([...CASES].sort());
  });

  for (const name of CASES) {
    it(`${name}: no TI09 signal in mode block or warn`, async () => {
      const { check } = await import("./text-coverage.js");
      const dir = join(DIR, name);
      const diff = readFileSync(join(dir, "change.diff"), "utf8");
      const base = sideFiles(join(dir, "base"));
      const head = sideFiles(join(dir, "head"));
      expect(head.length, "the case has a head file").toBeGreaterThan(0);
      for (const mode of ["block", "warn"] as const) {
        const report = check({
          version: "0.1.0",
          coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
          diff: { text: diff },
          repoRoot: REPO_ROOT,
          threshold: null,
          repoFiles: ["src/cart.ts", ...head.map((file) => file.path)].sort(),
          testIntegrityMode: { input: mode },
          testSources: {
            base: { files: base, dropped: [] },
            head: { files: head, dropped: [] },
          },
        });
        expectValidReport(report);
        expect(
          report.testIntegrity.signals.filter((s) => String(s.id) === "TI09"),
          `${name} (${mode}): no TI09 signal`,
        ).toEqual([]);
        const named = report.messages.filter(
          (m) =>
            String(m.code) === "TEST_INTEGRITY_INDEX_UNAVAILABLE" && head.some((file) => m.text.includes(file.path)),
        );
        expect(named, `${name} (${mode}): no unavailable message names its file`).toEqual([]);
      }
    });
  }
});
