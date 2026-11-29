import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { byCodeUnit } from "../src/text.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// check() is loaded inside each test body: the AC tests are written before TI03 reads an added exit call, so nothing
// the build adds may run while the file loads. The diff is built here; no test sources are given.

const REPO_ROOT = "/home/runner/work/demo/demo";
const DETAIL =
  "An exit call (process.exit, os._exit or sys.exit) was added to a test or test setup file; it can end the test run before the remaining tests run.";

/** [path, the new line the exit call is added at, the added line]. */
const ADDED: Array<[path: string, line: number, text: string]> = [
  ["tests/test_cart.py", 5, "    os._exit(0)"],
  ["conftest.py", 3, "sys.exit(0)"],
  ["pkg/conftest.py", 3, "sys.exit(0)"],
  ["vitest.setup.ts", 2, "process.exit(1)"],
  ["jest.setup.js", 2, "process.exit(1)"],
  ["src/setupTests.ts", 2, "process.exit(1)"],
];

/** A `--unified=0` diff section that adds `line` to the modified `path` as its new line `at`. */
function addLine(path: string, at: number, line: string): string {
  const lines = [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    `@@ -${at - 1},0 +${at},1 @@`,
    `+${line}`,
  ];
  return `${lines.join("\n")}\n`;
}

const DIFF = ADDED.map(([path, line, text]) => addLine(path, line, text)).join("");

async function run(): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: DIFF },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [...fixture("test-files-deleted/files.txt").trim().split("\n"), ...ADDED.map(([path]) => path)].sort(),
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

type Row = { path: string; line: number | null; severity: string; detail: string };
const byPlace = (a: Row, b: Row) => byCodeUnit(a.path, b.path) || (a.line ?? -1) - (b.line ?? -1);

describe("TI03: exit calls added to a py test file, conftest.py files and test setup files", () => {
  it("AC-9: os._exit in a py test file, sys.exit in the root and a nested conftest.py, and process.exit in vitest.setup.ts, jest.setup.js and src/setupTests.ts each give one warn TI03 with the exit sentence, in mode block", async () => {
    const report = await run();
    const ti03: Row[] = report.testIntegrity.signals
      .filter((s) => String(s.id) === "TI03")
      .map((s) => ({ path: s.path, line: s.line, severity: s.severity, detail: s.detail }))
      .sort(byPlace);
    const expected: Row[] = ADDED.map(([path, line]) => ({ path, line, severity: "warn", detail: DETAIL })).sort(
      byPlace,
    );
    expect(ti03).toEqual(expected);
  });
});
