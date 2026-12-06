import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { expectValidReport } from "./schema.js";

// ti17-assert-forms, AC-9. check() is loaded inside the test body: the AC test is written before the node:assert
// spellings are read. The change is AC-1's first diff, with a coverage file that covers the source file so diff
// coverage passes and TI17 is the only finding. The assertion opener is built from parts, so this file holds no
// self-comparison as written.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const REPO_FILES = ["src/cart.test.ts", "src/cart.ts"];
const ID = ["TI", "17"].join("");
const CODE = ["TEST_INTEGRITY_", ID].join("");
const ASSERT = ["ass", "ert"].join("");
const PATH = "src/cart.test.ts";

/** AC-1's first diff: the node:assert self-comparison added inside an `it("…", () => {` of the test file. */
const DIFF = [
  `diff --git a/${PATH} b/${PATH}`,
  "index 1111111..2222222 100644",
  `--- a/${PATH}`,
  `+++ b/${PATH}`,
  "@@ -10,3 +10,4 @@",
  '   it("totals the cart", () => {',
  "     const cart = makeCart();",
  `+    ${ASSERT}.strictEqual(total, total);`,
  "   });",
  "",
].join("\n");

/** check() on the change in the given test-integrity mode, with no policy. */
async function runMode(mode: "block" | "warn" | "off"): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: PASSING_LCOV, format: "lcov" },
    diff: { text: DIFF },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: REPO_FILES,
    testIntegrityMode: { input: mode },
  });
  expectValidReport(report);
  return report;
}

const severities = (report: Report) =>
  report.testIntegrity.signals.filter((s) => String(s.id) === ID).map((s) => s.severity);
const levels = (report: Report) => report.messages.filter((m) => String(m.code) === CODE).map((m) => m.level);

describe("TI17 node:assert self-comparison in the test-integrity modes", () => {
  it("AC-9: with passing diff coverage, in mode block the TI17 signal is block, the message error and the verdict fail; in mode warn the signal is warn, the message warn and the verdict warn; in mode off no TI17 signal, no message and the verdict pass", async () => {
    for (const [mode, severity, level, verdict] of [
      ["block", "block", "error", "fail"],
      ["warn", "warn", "warn", "warn"],
    ] as const) {
      const report = await runMode(mode);
      expect(severities(report), `${mode}: TI17 severity`).toEqual([severity]);
      expect(levels(report), `${mode}: TEST_INTEGRITY_TI17 level`).toEqual([level]);
      expect(report.verdict, `${mode}: verdict`).toBe(verdict);
    }

    const off = await runMode("off");
    expect(severities(off), "off: no TI17 signal").toEqual([]);
    expect(levels(off), "off: no TEST_INTEGRITY_TI17 message").toEqual([]);
    expect(off.verdict, "off: verdict").toBe("pass");
  });
});
