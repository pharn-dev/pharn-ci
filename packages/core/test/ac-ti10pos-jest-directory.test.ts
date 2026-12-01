import { describe, expect, it } from "vitest";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-621: a directory positional after jest that holds some, not all, tracked test files is a path filter. check()
// is loaded inside the test body, so nothing the build adds runs while the file loads.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH_PATTERN =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";
const NAME = "test-integrity/TI10/block-positional-filter-jest";

/** The script values of a package.json diff: each removed and each added `"key": "value"` line, decoded. */
function scriptValues(diff: string): { removed: Map<string, string>; added: Map<string, string> } {
  const removed = new Map<string, string>();
  const added = new Map<string, string>();
  for (const line of diff.split("\n")) {
    if (line.startsWith("+++") || line.startsWith("---")) continue;
    const script = /^([+-])\s*("(?:[^"\\]|\\.)*")\s*:\s*("(?:[^"\\]|\\.)*")/.exec(line);
    if (!script) continue;
    const side = script[1] === "+" ? added : removed;
    side.set(JSON.parse(script[2] as string) as string, JSON.parse(script[3] as string) as string);
  }
  return { removed, added };
}

const lines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");

describe("CORE-621: TI10 reads a jest directory positional as a path filter", () => {
  it("AC-2: jest gaining src/cart, with a test file outside src/cart tracked, gives one block TI10 with the path-pattern sentence", async () => {
    const diff = fixture(`${NAME}.diff`);
    const repoFiles = lines(fixture(`${NAME}.files.txt`));
    const { removed, added } = scriptValues(diff);
    expect(removed.get("test"), "the removed test script").toBe("jest");
    expect(added.get("test"), "the added test script").toBe("jest src/cart");
    expect(repoFiles, "tracked files").toContain("src/cart/cart.test.ts");
    expect(repoFiles, "tracked files").toContain("src/other/other.test.ts");

    const { check } = await import("./text-coverage.js");
    const report = check({
      version: "0.1.0",
      coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
      diff: { text: diff },
      repoRoot: REPO_ROOT,
      threshold: 80,
      repoFiles,
      testIntegrityMode: { input: "block" },
    });
    expectValidReport(report);
    const signals = report.testIntegrity.signals.filter((signal) => String(signal.id) === "TI10");
    expect(signals, "exactly one TI10").toHaveLength(1);
    expect(signals[0]?.severity).toBe("block");
    expect(signals[0]?.detail).toBe(PATH_PATTERN);
  });
});
