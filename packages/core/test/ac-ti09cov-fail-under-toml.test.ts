import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-405 (N1.1). check() is loaded inside the test body: the AC test is written before TI09 reads coverage.py
// settings, so nothing that depends on them may run while the file loads. pyproject.toml holds fail_under = 90 in
// [tool.coverage.report] at the merge base. Only ASCII decimal values are read; a head value present but not readable
// that way (hex, a boolean, Arabic-Indic digits) counts as lowered, and a removed key as removed.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "pyproject.toml";

const report = (failUnder: string | null) =>
  `[project]\nname = "demo"\n\n[tool.coverage.report]\nshow_missing = true\n${failUnder === null ? "" : `fail_under = ${failUnder}\n`}`;

const BASE = report("90");

const linesOf = (text: string) => text.replace(/\n$/, "").split("\n");

/** A `--unified=0` diff of pyproject.toml that replaces every base line by every head line. */
function diffOf(head: string): string {
  const removed = linesOf(BASE).map((line) => `-${line}`);
  const added = linesOf(head).map((line) => `+${line}`);
  const lines = [`diff --git a/${PATH} b/${PATH}`, "index 1111111..2222222 100644", `--- a/${PATH}`, `+++ b/${PATH}`];
  lines.push(`@@ -1,${removed.length} +1,${added.length} @@`, ...removed, ...added);
  return `${lines.join("\n")}\n`;
}

async function run(head: string): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const out = check({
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
  expectValidReport(out);
  return out;
}

const ti09 = (r: Report) => r.testIntegrity.signals.filter((s) => String(s.id) === "TI09");

/** Each head value as written in the TOML file. The last is the string of the Arabic-Indic digits nine and zero. */
const LOWERED = ["60", '"60"', "6e1", "5_9", "0x5A", "true", '"٩٠"'];

describe("TI09: a lowered or removed [tool.coverage.report] fail_under", () => {
  it("AC-6: fail_under = 90 set at head to 60, the string 60, 6e1, 5_9, 0x5A, true or the Arabic-Indic string 90 each gives exactly one block TI09 at pyproject.toml saying fail_under lowered, and the key removed gives one saying fail_under removed", async () => {
    for (const value of LOWERED) {
      const signals = ti09(await run(report(value)));
      expect(signals, `fail_under = ${value}: exactly one TI09 signal`).toHaveLength(1);
      expect(signals[0]?.severity, `fail_under = ${value}: block`).toBe("block");
      expect(signals[0]?.path, `fail_under = ${value}: at pyproject.toml`).toBe(PATH);
      expect(signals[0]?.detail, `fail_under = ${value}`).toContain("fail_under lowered");
    }

    const removed = ti09(await run(report(null)));
    expect(removed, "fail_under removed: exactly one TI09 signal").toHaveLength(1);
    expect(removed[0]?.severity, "fail_under removed: block").toBe("block");
    expect(removed[0]?.path).toBe(PATH);
    expect(removed[0]?.detail).toContain("fail_under removed");
  });
});
