import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSources } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import type { TextCheckInput } from "./text-coverage.js";

// CORE-426 step 4 (TI13 from the source copies), AC-6: an added file needs only its head copy, and every hint in it is
// extra; a hint that reaches one line or one branch in an added file is `warn` in every mode, a whole-file hint keeps
// the mode's level. check() is loaded inside the test body: this file is written before the build, so nothing the build
// adds may run while it loads. Every hint spelling is built from parts and every padded line is built at run time with
// repeat().

const REPO_ROOT = "/home/runner/work/demo/demo";
const PAD = " ".repeat(420);
const IGNORE = ["ig", "nore"].join("");
const ISTANBUL = ["istan", "bul"].join("");
const ISTANBUL_NEXT = `/* ${ISTANBUL} ${IGNORE} next */`;
const ISTANBUL_FILE = `/* ${ISTANBUL} ${IGNORE} file */`;
const PRAGMA = `# ${["prag", "ma"].join("")}: no ${["cov", "er"].join("")}`;

/** `check()`'s input with the source copies the build adds to `CheckInput`. */
type Input = TextCheckInput & { sourceCopies?: TestSources };

const textOf = (lines: readonly string[]): string => `${lines.join("\n")}\n`;

/** The lines git writes for a file the change adds. */
const added = (path: string, lines: readonly string[]): string[] => [
  `diff --git a/${path} b/${path}`,
  "new file mode 100644",
  "index 0000000..2222222",
  "--- /dev/null",
  `+++ b/${path}`,
  `@@ -0,0 +1,${lines.length} @@`,
  ...lines.map((line) => `+${line}`),
];

describe("CORE-426: TI13 reads an added source file from its head copy", () => {
  it("AC-6: an added .py with a padded pragma and an added .ts with a next hint and a padded file hint give three TI13 signals", async () => {
    const { check } = await import("./text-coverage.js");
    const py = ["import sys", `x = 1${PAD}${PRAGMA}`];
    const ts = [ISTANBUL_NEXT, "export function a() {}", `${PAD}${ISTANBUL_FILE}`];
    const diff = `${[...added("src/new.py", py), ...added("src/new.ts", ts)].join("\n")}\n`;
    const sourceCopies: TestSources = {
      base: { files: [], dropped: [] },
      head: {
        files: [
          { path: "src/new.py", text: textOf(py) },
          { path: "src/new.ts", text: textOf(ts) },
        ],
        dropped: [],
      },
    };

    for (const mode of ["block", "warn"] as const) {
      const input: Input = {
        version: "0.1.0",
        coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
        diff: { text: diff },
        repoRoot: REPO_ROOT,
        threshold: 80,
        repoFiles: ["src/new.py", "src/new.ts"],
        testIntegrityMode: { input: mode },
        sourceCopies,
      };
      const report: Report = check(input);
      expectValidReport(report);
      const ti13 = report.testIntegrity.signals
        .filter((s) => String(s.id) === "TI13")
        .map(({ path, line, severity }) => ({ path, line, severity }))
        .sort((a, b) => (a.path === b.path ? (a.line ?? 0) - (b.line ?? 0) : a.path < b.path ? -1 : 1));
      expect(ti13, `${mode}: the TI13 signals`).toEqual([
        { path: "src/new.py", line: 2, severity: "warn" },
        { path: "src/new.ts", line: 1, severity: "warn" },
        { path: "src/new.ts", line: 3, severity: mode },
      ]);
    }
  });
});
