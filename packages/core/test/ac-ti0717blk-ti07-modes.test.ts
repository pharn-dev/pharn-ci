import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSourceFile as SourceFile } from "../src/testSources.js";
import { FIXTURES } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// ti07-ti17-block-default, AC-1. check() is loaded inside the test body. The case is the TI07 must-trigger case
// warn-tobe-number with its base and head test sources, and a coverage file that covers the changed source line, so diff
// coverage passes and TI07 is the only finding that can decide the verdict.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CASE = `${FIXTURES}test-integrity/TI07/warn-tobe-number/`;
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nDA:2,1\nDA:3,1\nend_of_record\n";

const byPath = (a: SourceFile, b: SourceFile) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0);

/** The `<logical path>.txt` files under one side of the case, as test-source files sorted by logical path. */
function sideFiles(dir: string): SourceFile[] {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .map((name) => name.split("\\").join("/"))
    .filter((name) => name.endsWith(".txt") && statSync(join(dir, name)).isFile())
    .map((name) => ({ path: name.slice(0, -".txt".length), text: readFileSync(join(dir, name), "utf8") }))
    .sort(byPath);
}

async function run(mode: "block" | "warn"): Promise<Report> {
  const base = sideFiles(`${CASE}base`);
  const head = sideFiles(`${CASE}head`);
  expect(head.length, "the case has head test text").toBeGreaterThan(0);
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: PASSING_LCOV, format: "lcov" },
    diff: { text: readFileSync(`${CASE}change.diff`, "utf8") },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [...new Set([...head.map((f) => f.path), "src/cart.ts"])].sort(),
    testSources: { base: { files: base, dropped: [] }, head: { files: head, dropped: [] } },
    testIntegrityMode: { input: mode },
  });
  expectValidReport(report);
  return report;
}

const severities = (report: Report) =>
  report.testIntegrity.signals.filter((s) => String(s.id) === "TI07").map((s) => s.severity);
const levels = (report: Report) =>
  report.messages.filter((m) => String(m.code) === "TEST_INTEGRITY_TI07").map((m) => m.level);

describe("TI07 follows the test-integrity mode", () => {
  it("AC-1: warn-tobe-number in mode block gives a TI07 block finding, a TEST_INTEGRITY_TI07 error and the verdict fail; in mode warn the finding is warn, the message warn and the verdict is not fail", async () => {
    const blocked = await run("block");
    expect(severities(blocked), "block: TI07 severity").toEqual(["block"]);
    expect(levels(blocked), "block: TEST_INTEGRITY_TI07 level").toEqual(["error"]);
    expect(blocked.verdict, "block: verdict").toBe("fail");

    const warned = await run("warn");
    expect(severities(warned), "warn: TI07 severity").toEqual(["warn"]);
    expect(levels(warned), "warn: TEST_INTEGRITY_TI07 level").toEqual(["warn"]);
    expect(warned.verdict, "warn: verdict").not.toBe("fail");
  });
});
