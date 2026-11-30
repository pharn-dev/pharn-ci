import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-405 (N1.1). check() is loaded inside the test body: the AC test is written before TI09 reads coverage.py
// settings, so nothing that depends on them may run while the file loads. fail_under is read in the forms Python's
// float() accepts (.9e2 and 89.), a section header with text after its closing bracket still names the section, and
// option names are folded to lower case, as Python's configparser does.

const REPO_ROOT = "/home/runner/work/demo/demo";

interface Change {
  label: string;
  path: string;
  base: string;
  head: string;
}

const linesOf = (text: string) => text.replace(/\n$/, "").split("\n");

/** A `--unified=0` diff of `path` that replaces every base line by every head line. */
function diffOf({ path, base, head }: Change): string {
  const removed = linesOf(base).map((line) => `-${line}`);
  const added = linesOf(head).map((line) => `+${line}`);
  const lines = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  lines.push(`@@ -1,${removed.length} +1,${added.length} @@`, ...removed, ...added);
  return `${lines.join("\n")}\n`;
}

async function run(change: Change): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diffOf(change) },
    repoRoot: REPO_ROOT,
    threshold: null,
    repoFiles: [change.path, "src/cart.ts"].sort(),
    testIntegrityMode: { input: "block" },
    testSources: {
      base: { files: [{ path: change.path, text: change.base }], dropped: [] },
      head: { files: [{ path: change.path, text: change.head }], dropped: [] },
    },
  });
  expectValidReport(report);
  return report;
}

const ti09 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI09");

const CASES: Change[] = [
  {
    label: ".coveragerc [report] fail_under .9e2 to 89.",
    path: ".coveragerc",
    base: "[report]\nfail_under = .9e2\n",
    head: "[report]\nfail_under = 89.\n",
  },
  {
    label: "setup.cfg [coverage:report]  # gate, Fail_Under = 80 to FAIL_UNDER = 70",
    path: "setup.cfg",
    base: "[coverage:report]  # gate\nFail_Under = 80\n",
    head: "[coverage:report]  # gate\nFAIL_UNDER = 70\n",
  },
];

describe("TI09: fail_under in coverage.py's INI files", () => {
  it("AC-8: .coveragerc fail_under .9e2 to 89., and setup.cfg under the header [coverage:report]  # gate with Fail_Under = 80 to FAIL_UNDER = 70, each give exactly one block TI09 saying fail_under lowered", async () => {
    for (const change of CASES) {
      const signals = ti09(await run(change));
      expect(signals, `${change.label}: exactly one TI09 signal`).toHaveLength(1);
      expect(signals[0]?.severity, `${change.label}: block`).toBe("block");
      expect(signals[0]?.path, `${change.label}: at the head path`).toBe(change.path);
      expect(signals[0]?.detail, change.label).toContain("fail_under lowered");
    }
  });
});
