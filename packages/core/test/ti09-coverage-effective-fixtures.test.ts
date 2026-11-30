import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { TestSourceFile as SourceFile } from "../src/testSources.js";
import { FIXTURES, fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-614 (N1.9). The cases of TI09's effective coverage.py comparison: each directory of
// fixtures/test-integrity/TI09-coverage-effective holds a change.diff and the base/ and head/ text of its files
// (<logical path>.txt). Every case runs in mode block and in mode warn. A pass-* case gives no TI09 signal and no
// TEST_INTEGRITY_INDEX_UNAVAILABLE message naming a head file. A block-* case gives exactly one TI09 signal at the named
// path, at the mode's severity, whose detail holds the named rule text.

const REPO_ROOT = "/home/runner/work/demo/demo";
const DIR = `${FIXTURES}test-integrity/TI09-coverage-effective`;

const PASS_CASES = [
  "pass-pyproject-unrelated-edit",
  "pass-setup-cfg-without-coverage",
  "pass-setup-cfg-unknown-option",
];

const BLOCK_CASES: { name: string; path: string; rule: string }[] = [
  { name: "block-pyproject-gains-omit", path: "pyproject.toml", rule: "omit widened" },
  { name: "block-setup-cfg-gains-omit", path: "setup.cfg", rule: "omit widened" },
  { name: "block-tox-ini-gains-omit", path: "tox.ini", rule: "omit widened" },
  { name: "block-pyproject-coverage-removed", path: "pyproject.toml", rule: "fail_under removed" },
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

async function runCase(name: string, mode: "block" | "warn") {
  const { check } = await import("./text-coverage.js");
  const dir = join(DIR, name);
  const diff = readFileSync(join(dir, "change.diff"), "utf8");
  const base = sideFiles(join(dir, "base"));
  const head = sideFiles(join(dir, "head"));
  expect(head.length, "the case has a head file").toBeGreaterThan(0);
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
  return {
    head,
    signals: report.testIntegrity.signals.filter((s) => String(s.id) === "TI09"),
    report,
  };
}

describe("TI09 effective coverage.py fixtures", () => {
  it("the directory holds exactly the listed cases", () => {
    expect(readdirSync(DIR).sort()).toEqual([...PASS_CASES, ...BLOCK_CASES.map((c) => c.name)].sort());
  });

  for (const name of PASS_CASES) {
    it(`${name}: no TI09 signal in mode block or warn`, async () => {
      for (const mode of ["block", "warn"] as const) {
        const { head, signals, report } = await runCase(name, mode);
        expect(signals, `${name} (${mode}): no TI09 signal`).toEqual([]);
        const named = report.messages.filter(
          (m) =>
            String(m.code) === "TEST_INTEGRITY_INDEX_UNAVAILABLE" && head.some((file) => m.text.includes(file.path)),
        );
        expect(named, `${name} (${mode}): no unavailable message names a head file`).toEqual([]);
      }
    });
  }

  for (const { name, path, rule } of BLOCK_CASES) {
    it(`${name}: one TI09 signal at ${path} saying ${rule}, at the mode's severity`, async () => {
      for (const mode of ["block", "warn"] as const) {
        const { signals } = await runCase(name, mode);
        expect(signals, `${name} (${mode}): exactly one TI09 signal`).toHaveLength(1);
        expect(signals[0]?.path, `${name} (${mode}): at ${path}`).toBe(path);
        expect(signals[0]?.severity, `${name} (${mode}): the mode's severity`).toBe(mode);
        expect(signals[0]?.detail, `${name} (${mode}): the rule`).toContain(rule);
      }
    });
  }
});
