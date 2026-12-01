import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: a named test file is read after the same normalising as TI10's (a `::` node id, a leading `./`, quotes, a
// `:<line>` suffix), in a pytest, a python -m pytest, a launcher or a package-manager step. check() is loaded inside the
// test body, so nothing the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const NAMED_TEST_FILES =
  "A workflow step was added that runs only named test files, so it may stand in for the full test run.";
const CI = ".github/workflows/ci.yml";

/** A modified workflow file that gains one step line and removes none. */
function addStep(command: string): string {
  return `${[
    `diff --git a/${CI} b/${CI}`,
    "index 1111111..2222222 100644",
    `--- a/${CI}`,
    `+++ b/${CI}`,
    "@@ -30,0 +31 @@",
    `+      - run: ${command}`,
  ].join("\n")}\n`;
}

async function ti11(diff: string) {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: fixture("test-files-deleted/files.txt").trim().split("\n"),
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report.testIntegrity.signals.filter((signal) => String(signal.id) === "TI11");
}

describe("CORE-621: the forms of a named test file in a workflow step", () => {
  it("AC-20: a pytest node id, python -m pytest ./path, a quoted path, a :line suffix and pnpm test each give one warn TI11", async () => {
    const steps = [
      "pytest tests/test_one.py::test_adds",
      "python -m pytest ./tests/test_one.py",
      'npx jest "src/one.test.ts"',
      "npx vitest run src/one.test.ts:12",
      "pnpm test src/one.test.ts",
    ];
    for (const command of steps) {
      const signals = await ti11(addStep(command));
      expect(signals, `${command}: exactly one TI11`).toHaveLength(1);
      expect(signals[0]?.severity, `${command}: severity`).toBe("warn");
      expect(signals[0]?.detail, `${command}: detail`).toBe(NAMED_TEST_FILES);
    }
  });
});
