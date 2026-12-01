import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: TI10 reads the positionals of a runner reached through a package manager or a launcher. check() is loaded
// inside the test body, so nothing the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH_PATTERN =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";
const REPO_FILES = ["package.json", "src/one.test.ts", "src/two.test.ts"];

/** A modified package.json whose `test` script changes from `before` to `after`, at line 7. */
function testScript(before: string, after: string): string {
  const line = (value: string) => `    "test": ${JSON.stringify(value)},`;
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

describe("CORE-621: positionals of a runner reached through a launcher or a package manager", () => {
  const launched: Array<[string, string]> = [
    ["pnpm vitest run", "pnpm vitest run src/one.test.ts"],
    ["yarn jest", "yarn jest src/one.test.ts"],
    ["pnpm exec vitest run", "pnpm exec vitest run src/one.test.ts"],
    ["bun x vitest", "bun x vitest src/one.test.ts"],
    ["npx vitest run", "npx vitest run src/one.test.ts"],
    ["pnpm --filter core exec vitest run", "pnpm --filter core exec vitest run src/one.test.ts"],
    ["c8 node --test", "c8 node --test src/one.test.ts"],
    ["NODE_ENV=test node --test", "NODE_ENV=test node --test src/one.test.ts"],
  ];

  for (const [before, after] of launched) {
    it(`${after}: one block TI10 with the path-pattern sentence`, async () => {
      const signals = await ti10(testScript(before, after));
      expect(signals).toHaveLength(1);
      expect(signals[0]?.severity).toBe("block");
      expect(signals[0]?.detail).toBe(PATH_PATTERN);
    });
  }

  it("a kept full run and a command naming every tracked test file give no TI10", async () => {
    expect(await ti10(testScript("pnpm vitest run", "pnpm vitest run --coverage"))).toEqual([]);
    expect(await ti10(testScript("pnpm vitest run", "pnpm vitest run src/one.test.ts src/two.test.ts"))).toEqual([]);
  });
});
