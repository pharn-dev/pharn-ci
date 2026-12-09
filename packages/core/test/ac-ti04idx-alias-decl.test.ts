import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-426 step 2 (TI04 from the test index), AC-1: a focus that only a changed alias declaration adds gives TI04 at the
// call's line, with the same detail and fix hint as the line reader's TI04. check() is loaded inside the test body.
// Every test text is an array of quoted strings and the focus spelling is built from parts, so no line of this file
// starts with a focus form, and this file declares no real alias of a runner spelling.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "src/user.test.ts";
const ONLY = ["on", "ly"].join("");
const FOCUS_IT = ["it", ONLY].join(".");

const BASE = ["const f = it;", 'f("a", () => {', "  expect(1).toBe(1);", "});"];
const HEAD = [`const f = ${FOCUS_IT};`, 'f("a", () => {', "  expect(1).toBe(1);", "});"];

const textOf = (lines: readonly string[]): string => `${lines.join("\n")}\n`;

const DIFF = [
  `diff --git a/${PATH} b/${PATH}`,
  "index 1111111..2222222 100644",
  `--- a/${PATH}`,
  `+++ b/${PATH}`,
  "@@ -1 +1 @@",
  `-${BASE[0]}`,
  `+${HEAD[0]}`,
  "",
].join("\n");

type Mode = "block" | "warn";

async function runIndexed(mode: Mode): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: DIFF },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: ["src/cart.ts", PATH],
    testSources: {
      base: { files: [{ path: PATH, text: textOf(BASE) }], dropped: [] },
      head: { files: [{ path: PATH, text: textOf(HEAD) }], dropped: [] },
    },
    testIntegrityMode: { input: mode },
  });
  expectValidReport(report);
  return report;
}

/** The line reader's TI04 on the existing fixture, with no test sources. */
async function runLineReader(mode: Mode): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: fixture("test-integrity/TI04/block-it-only.diff") },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: ["src/cart.ts", PATH],
    testIntegrityMode: { input: mode },
  });
  expectValidReport(report);
  return report;
}

const ti04 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI04");

describe("CORE-426: TI04 reads a focus that only a changed alias declaration adds", () => {
  it("AC-1: const f = it -> it.only gives one TI04 at line 2, block then warn, with the line reader's detail and fix hint and one TEST_INTEGRITY_TI04 message", async () => {
    for (const [mode, level] of [
      ["block", "error"],
      ["warn", "warn"],
    ] as const) {
      const report = await runIndexed(mode);
      const signals = ti04(report);
      expect(signals.map(({ path, line, severity }) => ({ path, line, severity }))).toEqual([
        { path: PATH, line: 2, severity: mode },
      ]);

      const reference = ti04(await runLineReader(mode));
      expect(reference).toHaveLength(1);
      expect(signals[0]?.detail).toBe(reference[0]?.detail);
      expect(signals[0]?.fix?.hint).toBe(reference[0]?.fix?.hint);
      expect(signals[0]?.fix?.hint).toEqual(expect.any(String));

      const messages = report.messages.filter((m) => m.code === "TEST_INTEGRITY_TI04");
      expect(messages.map((m) => m.level)).toEqual([level]);
    }
  });
});
