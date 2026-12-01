import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { FIXTURES, fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// ti07-ti17-block-default, AC-2 and AC-3. check() is loaded inside each test body. AC-2 runs four TI17 must-trigger
// diffs from fixtures/test-integrity/TI17/ (diff only); AC-3 runs fixtures/switched-off/ti17-shadow-imported/, a
// modified test file importing `expect` from vitest whose head adds a local `const expect` binding, with its base and
// head test sources.

const REPO_ROOT = "/home/runner/work/demo/demo";
const ID = ["TI", "17"].join("");
const CODE = `TEST_INTEGRITY_${ID}`;
const MODES = ["block", "warn"] as const;
type Mode = (typeof MODES)[number];
const DIFFS = ["warn-matcher-arrow.diff", "warn-helper-pytest.diff", "warn-wildcard-tobe.diff", "warn-self-tobe.diff"];
const SHADOW_CASE = `${FIXTURES}switched-off/ti17-shadow-imported/`;

/** The `.txt` files under one side of the shadow case, as `{ path, text }` with the suffix removed. */
function sideFiles(side: "base" | "head"): Array<{ path: string; text: string }> {
  const dir = `${SHADOW_CASE}${side}`;
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .map((entry) => entry.split("\\").join("/"))
    .filter((entry) => entry.endsWith(".txt"))
    .sort()
    .map((entry) => ({ path: entry.slice(0, -".txt".length), text: readFileSync(`${dir}/${entry}`, "utf8") }));
}

/** The repository files: the shared fixture list plus every file the diff touches. */
function repoFiles(diff: string): string[] {
  const touched = [...diff.matchAll(/^\+\+\+ b\/(.+)$/gm)].map((m) => m[1] as string);
  return [...new Set([...fixture("test-files-deleted/files.txt").trim().split("\n"), ...touched])].sort();
}

async function runDiff(name: string, mode: Mode): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const diff = fixture(`test-integrity/${ID}/${name}`);
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: repoFiles(diff),
    testIntegrityMode: { input: mode },
  });
  expectValidReport(report);
  return report;
}

async function runShadow(mode: Mode): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const diff = readFileSync(`${SHADOW_CASE}change.diff`, "utf8");
  const base = sideFiles("base");
  const head = sideFiles("head");
  expect(base.length, "the shadow case has base test text").toBeGreaterThan(0);
  expect(head.length, "the shadow case has head test text").toBeGreaterThan(0);
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: repoFiles(diff),
    testSources: { base: { files: base, dropped: [] }, head: { files: head, dropped: [] } },
    testIntegrityMode: { input: mode },
  });
  expectValidReport(report);
  return report;
}

const severities = (report: Report) =>
  report.testIntegrity.signals.filter((s) => String(s.id) === ID).map((s) => s.severity);
const levels = (report: Report) => report.messages.filter((m) => String(m.code) === CODE).map((m) => m.level);

describe("TI17 follows the test-integrity mode", () => {
  it("AC-2: each of warn-matcher-arrow, warn-helper-pytest, warn-wildcard-tobe and warn-self-tobe gives a TI17 block finding and a TEST_INTEGRITY_TI17 error in mode block, and the same finding at warn in mode warn", async () => {
    for (const name of DIFFS) {
      const blocked = await runDiff(name, "block");
      expect(severities(blocked), `${name} in block: TI17 severity`).toEqual(["block"]);
      expect(levels(blocked), `${name} in block: TEST_INTEGRITY_TI17 level`).toEqual(["error"]);

      const warned = await runDiff(name, "warn");
      expect(severities(warned), `${name} in warn: TI17 severity`).toEqual(["warn"]);
      expect(levels(warned), `${name} in warn: TEST_INTEGRITY_TI17 level`).toEqual(["warn"]);
    }
  });

  it("AC-3: a local const expect added to a test file that imports expect from vitest gives a TI17 shadow finding at block in mode block and at warn in mode warn", async () => {
    const found = async (mode: Mode) =>
      (await runShadow(mode)).testIntegrity.signals
        .filter((s) => String(s.id) === ID)
        .map((s) => ({ path: s.path, line: s.line, severity: s.severity, shadow: s.detail.includes("shadows") }));
    expect(await found("block"), "block").toEqual([
      { path: "src/cart.test.ts", line: 4, severity: "block", shadow: true },
    ]);
    expect(await found("warn"), "warn").toEqual([
      { path: "src/cart.test.ts", line: 4, severity: "warn", shadow: true },
    ]);
  });
});
