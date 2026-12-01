import { describe, expect, it } from "vitest";
import type { ResolveInputsResult } from "../src/inputs.js";
import type { ResolvedPolicy } from "../src/policy/resolved.js";
import type { PolicyDocument } from "../src/policy/types.js";
import type { Report } from "../src/report.js";
import { expectValidReport } from "./schema.js";

// ti17-self-compare-2, AC-8. check(), resolveInputs() and applyPolicy() are loaded inside the test body: the AC test is
// written before the self-comparison form exists. The change is AC-1's first diff, with a coverage file that covers the
// source file so diff coverage passes and TI17 is the only finding. The assertion opener is built from parts, so this
// file holds no self-comparison as written.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const REPO_FILES = ["src/cart.test.ts", "src/cart.ts"];
const ID = ["TI", "17"].join("");
const CODE = ["TEST_INTEGRITY_", ID].join("");
const EXPECT = ["exp", "ect"].join("");
const PATH = "src/cart.test.ts";
const TEXT = {
  coverageFormat: () => "unsupported coverage format",
  threshold: "threshold",
  exclude: "exclude",
  coverageRoot: "coverage root",
  noCoverageFile: "no coverage file",
};

/** AC-1's first diff: the self-comparison added inside an `it("…", () => {` of the test file. */
const DIFF = [
  `diff --git a/${PATH} b/${PATH}`,
  "index 1111111..2222222 100644",
  `--- a/${PATH}`,
  `+++ b/${PATH}`,
  "@@ -10,3 +10,4 @@",
  '   it("totals the cart", () => {',
  "     const cart = makeCart();",
  `+    ${EXPECT}(total).toBe(total);`,
  "   });",
  "",
].join("\n");

// The signal id is built at run time, so `signals` is keyed by string; the cast says it is a policy document.
const APP_POLICY: ResolvedPolicy = {
  source: "app",
  version: 3,
  fetchedAt: "2026-12-01T12:00:00.000Z",
  document: { version: 1, test_integrity: { signals: { [ID]: "block" } } } as PolicyDocument,
};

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

/** check() on the change in mode block, with the app policy applied through resolveInputs() and applyPolicy(). */
async function runWithAppPolicy(): Promise<Report> {
  const { resolveInputs } = await import("../src/inputs.js");
  const { applyPolicy } = await import("../src/policy/apply.js");
  const { check } = await import("./text-coverage.js");
  const raw = { coverageFile: "coverage/lcov.info", testIntegrity: "block" };
  const resolved = resolveInputs({}, raw, TEXT);
  expect(resolved.ok).toBe(true);
  const application = applyPolicy(
    { config: {}, raw, resolved: (resolved as Extract<ResolveInputsResult, { ok: true }>).inputs },
    APP_POLICY,
  );
  const report = check({
    version: "0.1.0",
    coverage: { text: PASSING_LCOV, format: "lcov" },
    diff: { text: DIFF },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: REPO_FILES,
    ...(application.inputs.testIntegrityMode === undefined
      ? {}
      : { testIntegrityMode: application.inputs.testIntegrityMode }),
    policy: APP_POLICY,
    policyIgnored: application.ignored,
    signalOverrides: application.signalOverrides,
  });
  expectValidReport(report);
  return report;
}

const severities = (report: Report) =>
  report.testIntegrity.signals.filter((s) => String(s.id) === ID).map((s) => s.severity);
const levels = (report: Report) => report.messages.filter((m) => String(m.code) === CODE).map((m) => m.level);

describe("TI17 self-comparison in the test-integrity modes and under an app policy", () => {
  it("AC-8: in mode block the self-comparison gives a TI17 block signal, an error message and the verdict fail, in mode warn a TI17 warn signal and the verdict warn; in mode off no TI17 signal, no message and the verdict pass; an app policy TI17 block gives severity block, message level error and the verdict fail", async () => {
    const off = await runMode("off");
    expect(severities(off), "off: no TI17 signal").toEqual([]);
    expect(levels(off), "off: no TEST_INTEGRITY_TI17 message").toEqual([]);
    expect(off.verdict, "off: verdict").toBe("pass");

    for (const [mode, severity, level, verdict] of [
      ["block", "block", "error", "fail"],
      ["warn", "warn", "warn", "warn"],
    ] as const) {
      const report = await runMode(mode);
      expect(severities(report), `${mode}: TI17 severity`).toEqual([severity]);
      expect(levels(report), `${mode}: TEST_INTEGRITY_TI17 level`).toEqual([level]);
      expect(report.verdict, `${mode}: verdict`).toBe(verdict);
    }

    const raised = await runWithAppPolicy();
    expect(severities(raised), "app block: severity").toEqual(["block"]);
    expect(levels(raised), "app block: message level").toEqual(["error"]);
    expect(raised.verdict, "app block: verdict").toBe("fail");
  });
});
