import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-405 (N1.1). check() is loaded inside the test body: the AC test is written before TI09 judges the vitest
// `test.coverage.include` list, so nothing that depends on it may run while the file loads. The change narrows the
// coverage include list and adds src/billing/refund.ts, a file the coverage report does not list, so diff coverage has
// nothing to measure (NO_COVERABLE_CHANGES) and only TI09 can see the narrowed setting.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CONFIG = "vitest.config.ts";
const ADDED = "src/billing/refund.ts";

const BASE = 'export default defineConfig({ test: { coverage: { include: ["src/**/*.ts"] } } })\n';
const HEAD = 'export default defineConfig({ test: { coverage: { include: ["src/cart/**/*.ts"] } } })\n';
const REFUND = "export function refund(amount: number): number {\n  return -amount;\n}\n";

/** A `--unified=0` diff that changes the one line of vitest.config.ts and adds src/billing/refund.ts. */
function changeDiff(): string {
  const refund = REFUND.replace(/\n$/, "")
    .split("\n")
    .map((line) => `+${line}`);
  const lines = [
    `diff --git a/${CONFIG} b/${CONFIG}`,
    "index 1111111..2222222 100644",
    `--- a/${CONFIG}`,
    `+++ b/${CONFIG}`,
    "@@ -1 +1 @@",
    `-${BASE.replace(/\n$/, "")}`,
    `+${HEAD.replace(/\n$/, "")}`,
    `diff --git a/${ADDED} b/${ADDED}`,
    "new file mode 100644",
    "index 0000000..3333333",
    "--- /dev/null",
    `+++ b/${ADDED}`,
    `@@ -0,0 +1,${refund.length} @@`,
    ...refund,
  ];
  return `${lines.join("\n")}\n`;
}

async function run(mode: "block" | "warn"): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: changeDiff() },
    repoRoot: REPO_ROOT,
    threshold: null,
    // src/app.ts is the one file the coverage report lists: tracked, so the report's paths match the repository and diff
    // coverage is measured (and finds nothing to measure), rather than COVERAGE_PATHS_UNMATCHED.
    repoFiles: [ADDED, "src/app.ts", "src/cart.ts", CONFIG],
    testIntegrityMode: { input: mode },
    testSources: {
      base: { files: [{ path: CONFIG, text: BASE }], dropped: [] },
      head: { files: [{ path: CONFIG, text: HEAD }], dropped: [] },
    },
  });
  expectValidReport(report);
  return report;
}

const ti09 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI09");
const codes = (report: Report) => report.messages.map((m) => String(m.code));

describe("TI09: a narrowed vitest test.coverage.include", () => {
  it("AC-1: narrowing test.coverage.include while adding an unlisted file gives one TI09 at the include line, block in mode block with a TEST_INTEGRITY_TI09 error and verdict fail, warn in mode warn, and NO_COVERABLE_CHANGES stays", async () => {
    expect(
      fixture("test-files-deleted/coverage.info"),
      "the coverage report does not list the added file",
    ).not.toContain(ADDED);

    const block = await run("block");
    expect(codes(block), "mode block: diff coverage still has nothing to measure").toContain("NO_COVERABLE_CHANGES");
    const blockSignals = ti09(block);
    expect(blockSignals, "mode block: exactly one TI09 signal").toHaveLength(1);
    expect(blockSignals[0]?.path, "at the head path").toBe(CONFIG);
    expect(blockSignals[0]?.line, "at the head line of the include key").toBe(1);
    expect(blockSignals[0]?.detail).toContain("test.coverage.include narrowed");
    expect(blockSignals[0]?.severity, "block in mode block").toBe("block");
    const ti09Messages = block.messages.filter((m) => String(m.code) === "TEST_INTEGRITY_TI09");
    expect(
      ti09Messages.map((m) => m.level),
      "mode block: one TEST_INTEGRITY_TI09 error",
    ).toEqual(["error"]);
    expect(block.verdict, "mode block: the verdict").toBe("fail");

    const warn = await run("warn");
    expect(codes(warn), "mode warn: diff coverage still has nothing to measure").toContain("NO_COVERABLE_CHANGES");
    const warnSignals = ti09(warn);
    expect(warnSignals, "mode warn: exactly one TI09 signal").toHaveLength(1);
    expect(warnSignals[0]?.path).toBe(CONFIG);
    expect(warnSignals[0]?.line).toBe(1);
    expect(warnSignals[0]?.detail).toContain("test.coverage.include narrowed");
    expect(warnSignals[0]?.severity, "warn in mode warn").toBe("warn");
  });
});
