import { describe, expect, it } from "vitest";
import { expectValidReport } from "./schema.js";

// ti11-total-path-filter, AC-7. check() is loaded inside the test body: the tests are written before TI11 judges a
// pull request path filter, so nothing the build adds may run while this file loads. Both copies of the workflow are
// given in full through the test sources; the diff adds a second paths-ignore key under the same trigger.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CI = ".github/workflows/ci.yml";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";

const BASE = [
  "name: CI",
  "on:",
  "  pull_request:",
  "    paths-ignore: ['docs/**']",
  "jobs:",
  "  unit:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - run: pnpm test",
];
const ADDED = "    paths-ignore: ['**']";
const HEAD = [...BASE.slice(0, 4), ADDED, ...BASE.slice(4)];
const DIFF = `${[
  `diff --git a/${CI} b/${CI}`,
  "index 1111111..2222222 100644",
  `--- a/${CI}`,
  `+++ b/${CI}`,
  "@@ -4,0 +5,1 @@",
  `+${ADDED}`,
].join("\n")}\n`;

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

describe("TI11: a repeated path filter key", () => {
  it("AC-7: a second paths-ignore ['**'] added beside a kept paths-ignore ['docs/**'] under pull_request gives one block TI11", async () => {
    const { check } = await import("./text-coverage.js");
    const report = check({
      version: "0.1.0",
      coverage: { text: PASSING_LCOV, format: "lcov" },
      diff: { text: DIFF },
      repoRoot: REPO_ROOT,
      threshold: 80,
      repoFiles: [CI, "src/cart.ts"],
      testIntegrityMode: { input: "block" },
      testSources: {
        base: { files: [{ path: CI, text: text(BASE) }], dropped: [] },
        head: { files: [{ path: CI, text: text(HEAD) }], dropped: [] },
      },
    });
    expectValidReport(report);
    const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");
    expect(signals).toHaveLength(1);
    expect(signals[0]).toMatchObject({ severity: "block", path: CI });
  });
});
