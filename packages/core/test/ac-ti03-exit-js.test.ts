import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// check() is loaded inside each test body: the AC tests are written before TI03 reads an added exit call, so nothing
// the build adds may run while the file loads. The diff is built here; no test sources are given.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "src/cart.test.ts";
const LINE = 10;
const DETAIL =
  "An exit call (process.exit, os._exit or sys.exit) was added to a test or test setup file; it can end the test run before the remaining tests run.";

/** A `--unified=0` diff that adds `line` to the modified `path` as its new line `at`. */
function addLine(path: string, at: number, line: string): string {
  const lines = [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    `@@ -${at - 1},0 +${at},1 @@`,
    `+${line}`,
  ];
  return `${lines.join("\n")}\n`;
}

const DIFF = addLine(PATH, LINE, "  process.exit(0);");

async function run(mode: "block" | "warn" | "off"): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: DIFF },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [...fixture("test-files-deleted/files.txt").trim().split("\n"), PATH].sort(),
    testIntegrityMode: { input: mode },
  });
  expectValidReport(report);
  return report;
}

const ti03 = (report: Report) =>
  report.testIntegrity.signals
    .filter((s) => String(s.id) === "TI03")
    .map((s) => ({ severity: s.severity, path: s.path, line: s.line, detail: s.detail }));
const ti03Levels = (report: Report) =>
  report.messages.filter((m) => String(m.code) === "TEST_INTEGRITY_TI03").map((m) => m.level);

describe("TI03: an exit call added to a test file", () => {
  it("AC-8: process.exit(0) added to a test file gives one warn TI03 and one warn TEST_INTEGRITY_TI03 message with verdict warn in mode block and in mode warn, and nothing in mode off", async () => {
    for (const mode of ["block", "warn"] as const) {
      const report = await run(mode);
      expect(ti03(report), `mode ${mode}`).toEqual([{ severity: "warn", path: PATH, line: LINE, detail: DETAIL }]);
      expect(ti03Levels(report), `mode ${mode}`).toEqual(["warn"]);
      expect(report.testIntegrity.verdict, `mode ${mode}`).toBe("warn");
    }
    const off = await run("off");
    expect(ti03(off), "mode off").toEqual([]);
    expect(ti03Levels(off), "mode off").toEqual([]);
  });
});
