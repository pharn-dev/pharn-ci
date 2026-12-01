import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: TI11 warns on an added workflow step that runs only named test files. check() is loaded inside the test
// body, so nothing the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const NAMED_TEST_FILES =
  "A workflow step was added that runs only named test files, so it may stand in for the full test run.";
const STEP = "npx vitest run src/one.test.ts";

/** The path a diff adds, and the head line of the first added line that holds `text`. */
function addedLine(diff: string, text: string): { path: string; line: number } {
  let path: string | undefined;
  let newLine = 0;
  for (const line of diff.split("\n")) {
    const target = /^\+\+\+ b\/(.+)$/.exec(line);
    if (target) {
      path = target[1];
      continue;
    }
    if (line.startsWith("---")) continue;
    const header = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
    if (header) {
      newLine = Number(header[1]);
      continue;
    }
    if (line.startsWith("+")) {
      if (line.includes(text) && path !== undefined) return { path, line: newLine };
      newLine += 1;
    } else if (line.startsWith(" ")) {
      newLine += 1;
    }
  }
  throw new Error(`the diff adds no line holding ${text}`);
}

async function ti11(diff: string, mode: "block" | "warn" | "off") {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: fixture("test-files-deleted/files.txt").trim().split("\n"),
    testIntegrityMode: { input: mode },
  });
  expectValidReport(report);
  return report.testIntegrity.signals.filter((signal) => String(signal.id) === "TI11");
}

describe("CORE-621: TI11 warns on an added step that runs only named test files", () => {
  it("AC-16: a new workflow whose only test step names one test file gives one warn TI11 at that step in block and warn, none in off", async () => {
    const diff = fixture("test-integrity/TI11/warn-added-positional.diff");
    expect(diff, "a new file").toMatch(/^new file mode /m);
    expect(diff, "a new file").toMatch(/^--- \/dev\/null$/m);
    expect(diff.split("\n").filter((line) => line.startsWith("-") && !line.startsWith("---"))).toEqual([]);
    const step = addedLine(diff, STEP);
    expect(step.path, "a workflow file").toMatch(/^\.github\/workflows\/[^/]+\.ya?ml$/);

    for (const mode of ["block", "warn"] as const) {
      const signals = await ti11(diff, mode);
      expect(signals, `${mode}: exactly one TI11`).toHaveLength(1);
      expect(signals[0]?.path, `${mode}: path`).toBe(step.path);
      expect(signals[0]?.line, `${mode}: line`).toBe(step.line);
      expect(signals[0]?.severity, `${mode}: severity`).toBe("warn");
      expect(signals[0]?.detail, `${mode}: detail`).toBe(NAMED_TEST_FILES);
    }
    expect(await ti11(diff, "off"), "off: no TI11").toEqual([]);
  });
});
