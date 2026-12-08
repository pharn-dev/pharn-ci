import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSourceDrop, TestSourceFile } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-591 (N6.3), Rule 2: a script value whose quotes balance is read as `sh` reads it. An operator, a word break or a
// `-t` inside quotes is part of the word, and a word is compared without its quotes, so a quoted flag or command word
// counts. Each case changes the `test` script of a ten-line package.json (the key on line 7) from `vitest run` and runs
// through check() in mode block, on the diff lines alone and with both texts in the test sources. check() is loaded
// inside each test body. Every backslash of a value is made with String.fromCharCode(92).

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "package.json";
const REPO_FILES = ["package.json", "src/a.ts", "src/a.test.ts"];
const BS = String.fromCharCode(92);
const BASE = "vitest run";

const PATH_FILTER =
  "A test script now limits the run to the test files matching a path pattern, so the other test files do not run.";
const SKIP_FILES = "A test script now makes the run skip the test files matching a pattern, so those tests do not run.";
const NO_TESTS = "A test script now lets a run that finds no tests pass.";
const IGNORED_STATUS = "A test script now ignores the exit status of a command, so it passes even when the tests fail.";
const ECHO =
  "A test script now prints a message in place of running the tests, or after a failing run, so it can pass without the tests passing.";
const NAME_FILTER =
  "A test script now limits the run to the tests whose names match a pattern, so the other tests do not run.";

type Reading = "diff lines" | "scripts objects";
const READINGS: readonly Reading[] = ["diff lines", "scripts objects"];

/** A ten-line package.json whose `test` script, on line 7, is `test`. */
const packageJson = (test: string) =>
  [
    "{",
    '  "name": "a",',
    '  "private": true,',
    '  "scripts": {',
    '    "build": "tsc",',
    '    "lint": "eslint .",',
    `    "test": ${JSON.stringify(test)},`,
    '    "typecheck": "tsc --noEmit"',
    "  }",
    "}",
    "",
  ].join("\n");

/** A diff that changes the `test` script on line 7 of package.json from `base` to `head`. */
const diffFor = (base: string, head: string) =>
  [
    "diff --git a/package.json b/package.json",
    "index 1111111..2222222 100644",
    "--- a/package.json",
    "+++ b/package.json",
    "@@ -7 +7 @@",
    `-    "test": ${JSON.stringify(base)},`,
    `+    "test": ${JSON.stringify(head)},`,
    "",
  ].join("\n");

const side = (text: string): { files: TestSourceFile[]; dropped: TestSourceDrop[] } => ({
  files: [{ path: PATH, text }],
  dropped: [],
});

/** The TI10 signals of the change from `vitest run` to `head`, in mode block, on one reading. */
async function ti10(head: string, reading: Reading) {
  const { check } = await import("./text-coverage.js");
  const report: Report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diffFor(BASE, head) },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: REPO_FILES,
    testIntegrityMode: { input: "block" },
    ...(reading === "scripts objects"
      ? { testSources: { base: side(packageJson(BASE)), head: side(packageJson(head)) } }
      : {}),
  });
  expectValidReport(report);
  return report.testIntegrity.signals.filter((signal) => String(signal.id) === "TI10");
}

describe("CORE-591: operators and word breaks inside balanced quotes (Rule 2)", () => {
  const onBothReadings = [
    'vitest run && echo "ok | done"',
    ['vitest run && echo "say ', BS, '"a | b', BS, '""'].join(""),
    "vitest run && echo 'done ; true ; ok'",
    "vitest run && echo 'ran jest & vitest'",
    "vitest run && echo 'tip: pass -t to filter'",
    "vitest run && echo 'done (a | b)'",
    "vitest run && cat coverage/lcov.info | coveralls && echo 'ok | done'",
  ];
  const onScriptsObjectsOnly = [["vitest run && echo 'start", "exit 0", "end'"].join("\n")];

  for (const reading of READINGS) {
    it(`AC-6: an operator, a word break or a line feed inside balanced quotes gives no TI10 (${reading})`, async () => {
      expect(onBothReadings[1]).toBe(`vitest run && echo "say ${BS}"a | b${BS}""`);
      const values = reading === "scripts objects" ? [...onBothReadings, ...onScriptsObjectsOnly] : onBothReadings;
      for (const value of values) {
        expect.soft(await ti10(value, reading), `${JSON.stringify(value)} (${reading})`).toEqual([]);
      }
    });
  }

  const pairs: Array<[string, string]> = [
    ["vitest run '--test-path-pattern=x'", PATH_FILTER],
    ['vitest run "--exclude" src/a.test.ts', SKIP_FILES],
    ["vitest run '--pass-with-no-tests'", NO_TESTS],
    ["vitest run || 'true'", IGNORED_STATUS],
    ["vitest run || echo 'failed; ignoring'", ECHO],
    ["vitest run -t 'adds | removes'", NAME_FILTER],
  ];

  for (const reading of READINGS) {
    it(`AC-7: a flag or command word written in quotes counts, and quoted text is one word (${reading})`, async () => {
      for (const [value, detail] of pairs) {
        const label = `${JSON.stringify(value)} (${reading})`;
        const signals = await ti10(value, reading);
        expect.soft(signals, label).toHaveLength(1);
        const [signal] = signals;
        expect.soft(signal?.severity, `${label}: severity`).toBe("block");
        expect.soft(signal?.path, `${label}: path`).toBe(PATH);
        expect.soft(signal?.line, `${label}: line`).toBe(7);
        expect.soft(signal?.detail, `${label}: detail`).toBe(detail);
      }

      const value = "vitest run '--exclude=src/a.test.ts'";
      const signals = await ti10(value, reading);
      expect
        .soft(
          signals.some((signal) => signal.severity === "block" && signal.detail === SKIP_FILES),
          `${JSON.stringify(value)} (${reading}): a block TI10 with the skip-files sentence`,
        )
        .toBe(true);
    });
  }
});
