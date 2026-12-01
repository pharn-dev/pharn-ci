import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: on the diff-line reading (no test sources), only a test key with a removed line is read for positionals,
// so a new script key gives nothing. check() is loaded inside the test body, so nothing the build adds runs while the
// file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH_PATTERN =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";
const REPO_FILES = ["package.json", "src/one.test.ts", "src/two.test.ts"];

/** A modified package.json whose script `key` changes from `before` to `after`, at line 7. */
function scriptDiff(key: string, before: string, after: string): string {
  const line = (value: string) => `    ${JSON.stringify(key)}: ${JSON.stringify(value)},`;
  return `${[
    "diff --git a/package.json b/package.json",
    "index 1111111..2222222 100644",
    "--- a/package.json",
    "+++ b/package.json",
    "@@ -7 +7 @@",
    `-${line(before)}`,
    `+${line(after)}`,
  ].join("\n")}\n`;
}

async function ti10(diff: string) {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: REPO_FILES,
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report.testIntegrity.signals.filter((signal) => String(signal.id) === "TI10");
}

describe("CORE-621: a new script key gives no positional finding (diff lines)", () => {
  it("AC-9: an added test:one script naming one test file gives nothing; an existing test:one gaining it gives one block TI10", async () => {
    const diff = fixture("test-integrity/TI10/pass-new-script-key.diff");
    const body = diff.split("\n").filter((line) => !line.startsWith("---") && !line.startsWith("+++"));
    expect(
      body.filter((line) => line.startsWith("-")),
      "pass-new-script-key removes no line",
    ).toEqual([]);
    expect(diff, "pass-new-script-key adds test:one").toMatch(
      /^\+\s*"test:one"\s*:\s*"vitest run src\/one\.test\.ts"/m,
    );
    expect(await ti10(diff), "pass-new-script-key: no TI10").toEqual([]);

    const signals = await ti10(scriptDiff("test:one", "vitest run", "vitest run src/one.test.ts"));
    expect(signals, "existing test:one: exactly one TI10").toHaveLength(1);
    expect(signals[0]?.severity, "existing test:one: severity").toBe("block");
    expect(signals[0]?.detail, "existing test:one: detail").toBe(PATH_PATTERN);
  });
});
