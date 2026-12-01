import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: the named-test-files warn is given once per workflow file, at its first such step. check() is loaded
// inside the test body, so nothing the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const NAMED_TEST_FILES =
  "A workflow step was added that runs only named test files, so it may stand in for the full test run.";
const FIRST = ".github/workflows/unit.yml";
const SECOND = ".github/workflows/python.yml";

/** A new workflow file whose one job runs `commands`, one step each, after a checkout step. */
function workflow(commands: string[]): string[] {
  return [
    "name: Test",
    "on:",
    "  pull_request:",
    "jobs:",
    "  unit:",
    "    runs-on: ubuntu-latest",
    "    steps:",
    "      - uses: actions/checkout@v4",
    ...commands.map((command) => `      - run: ${command}`),
  ];
}

function addFile(path: string, lines: string[]): string {
  const head = [`diff --git a/${path} b/${path}`, "new file mode 100644", "index 0000000..2222222"];
  const body = ["--- /dev/null", `+++ b/${path}`, `@@ -0,0 +1,${lines.length} @@`, ...lines.map((l) => `+${l}`)];
  return `${[...head, ...body].join("\n")}\n`;
}

describe("CORE-621: one named-test-files warn per workflow file", () => {
  it("AC-19: two new workflow files with three such steps give two warns, one per file, the first at its first such step", async () => {
    const first = workflow(["npx vitest run src/one.test.ts", "npx jest src/two.test.ts"]);
    const second = workflow(["pytest tests/test_one.py"]);
    const firstLine = first.indexOf("      - run: npx vitest run src/one.test.ts") + 1;
    const diff = addFile(FIRST, first) + addFile(SECOND, second);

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
    const signals = report.testIntegrity.signals.filter(
      (signal) => String(signal.id) === "TI11" && signal.detail === NAMED_TEST_FILES,
    );
    expect(signals, "exactly two named-test-files TI11 signals").toHaveLength(2);
    expect(signals.map((signal) => signal.path).sort(), "one per file").toEqual([FIRST, SECOND].sort());
    for (const signal of signals) expect(signal.severity, `${signal.path}: severity`).toBe("warn");
    expect(signals.find((signal) => signal.path === FIRST)?.line, "the first file's first such step").toBe(firstLine);
  });
});
