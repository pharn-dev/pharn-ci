import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-405 (N1.1). check() is loaded inside the test body: the AC test is written before TI09 reads coverage.py
// settings, so nothing that depends on them may run while the file loads. setup.cfg holds a [coverage:report] section
// and no [coverage:run] section at the merge base; the head adds [coverage:run]. An omit added there is judged (the
// file existed at base), a newly set source is not, and an omit holding only tests/* is excused.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "setup.cfg";
const BASE = "[coverage:report]\nfail_under = 80\n";

const linesOf = (text: string) => text.replace(/\n$/, "").split("\n");

/** A `--unified=0` diff of setup.cfg that adds the head's lines after the base's. */
function diffOf(head: string): string {
  const baseLines = linesOf(BASE);
  const added = linesOf(head)
    .slice(baseLines.length)
    .map((line) => `+${line}`);
  const lines = [`diff --git a/${PATH} b/${PATH}`, "index 1111111..2222222 100644", `--- a/${PATH}`, `+++ b/${PATH}`];
  lines.push(`@@ -${baseLines.length},0 +${baseLines.length + 1},${added.length} @@`, ...added);
  return `${lines.join("\n")}\n`;
}

async function run(head: string): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diffOf(head) },
    repoRoot: REPO_ROOT,
    threshold: null,
    repoFiles: [PATH, "src/cart.ts"].sort(),
    testIntegrityMode: { input: "block" },
    testSources: {
      base: { files: [{ path: PATH, text: BASE }], dropped: [] },
      head: { files: [{ path: PATH, text: head }], dropped: [] },
    },
  });
  expectValidReport(report);
  return report;
}

const ti09 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI09");

describe("TI09: a [coverage:run] section new at head in an existing setup.cfg", () => {
  it("AC-4: a new [coverage:run] with omit = src/billing/* gives exactly one block TI09 saying omit widened, while one with source = src and one with omit = tests/* give no TI09", async () => {
    const widened = ti09(await run(`${BASE}\n[coverage:run]\nomit = src/billing/*\n`));
    expect(widened, "omit = src/billing/*: exactly one TI09 signal").toHaveLength(1);
    expect(widened[0]?.severity, "omit = src/billing/*: block").toBe("block");
    expect(widened[0]?.detail).toContain("omit widened");

    expect(ti09(await run(`${BASE}\n[coverage:run]\nsource = src\n`)), "source newly set: no TI09").toEqual([]);
    expect(ti09(await run(`${BASE}\n[coverage:run]\nomit = tests/*\n`)), "omit = tests/*: no TI09").toEqual([]);
  });
});
