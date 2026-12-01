import { describe, expect, it } from "vitest";
import { expectValidReport } from "./schema.js";

// ti11-total-path-filter, AC-9. check() is loaded inside the test body: the tests are written before TI11 judges a
// pull request path filter, so nothing the build adds may run while this file loads. The workflow is renamed and gains
// a total filter; the merge-base copy is given at the old path and the HEAD copy at the new path.

const REPO_ROOT = "/home/runner/work/demo/demo";
const OLD = ".github/workflows/ci.yml";
const NEW = ".github/workflows/tests.yml";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const UNREAD = "could not be read in full";

const BASE = [
  "name: CI",
  "on:",
  "  pull_request:",
  "jobs:",
  "  unit:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - uses: actions/checkout@v4",
  "      - run: pnpm test",
];
const ADDED = "    paths-ignore: ['**']";
const HEAD = [...BASE.slice(0, 3), ADDED, ...BASE.slice(3)];
const DIFF = `${[
  `diff --git a/${OLD} b/${NEW}`,
  "similarity index 90%",
  `rename from ${OLD}`,
  `rename to ${NEW}`,
  "index 1111111..2222222 100644",
  `--- a/${OLD}`,
  `+++ b/${NEW}`,
  "@@ -3,0 +4,1 @@",
  `+${ADDED}`,
].join("\n")}\n`;

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

describe("TI11: a total filter added in a renamed workflow", () => {
  it("AC-9: ci.yml renamed to tests.yml with paths-ignore ['**'] added gives one block TI11 on tests.yml read in full", async () => {
    const { check } = await import("./text-coverage.js");
    const report = check({
      version: "0.1.0",
      coverage: { text: PASSING_LCOV, format: "lcov" },
      diff: { text: DIFF },
      repoRoot: REPO_ROOT,
      threshold: 80,
      repoFiles: [NEW, "src/cart.ts"],
      testIntegrityMode: { input: "block" },
      testSources: {
        base: { files: [{ path: OLD, text: text(BASE) }], dropped: [] },
        head: { files: [{ path: NEW, text: text(HEAD) }], dropped: [] },
      },
    });
    expectValidReport(report);
    const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");
    expect(signals).toHaveLength(1);
    expect(signals[0]).toMatchObject({ severity: "block", path: NEW });
    expect(signals[0]?.detail).not.toContain(UNREAD);
  });
});
