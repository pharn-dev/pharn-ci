import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSourceDrop, TestSourceFile } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-591 (N6.3), Rule 1: a pipeline right after `&&` that follows the test run keeps the run's status and gives no
// pipe sentence. Each case changes the `test` script of a ten-line package.json (the key on line 7) and runs through
// check() in mode block, on the diff lines alone and with both texts in the test sources (the scripts objects are
// compared). check() is loaded inside each test body. Every backslash of a value is made with String.fromCharCode(92).

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "package.json";
const REPO_FILES = ["package.json", "src/a.ts", "src/a.test.ts"];
const BS = String.fromCharCode(92);
const PIPE =
  "A test script now pipes a command's output or runs a command in the background, so its exit status is no longer the test run's.";
const IGNORED_STATUS = "A test script now ignores the exit status of a command, so it passes even when the tests fail.";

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

/** The TI10 signals of the change from `base` to `head`, in mode block, on one reading. */
async function ti10(base: string, head: string, reading: Reading) {
  const { check } = await import("./text-coverage.js");
  const report: Report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diffFor(base, head) },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: REPO_FILES,
    testIntegrityMode: { input: "block" },
    ...(reading === "scripts objects"
      ? { testSources: { base: side(packageJson(base)), head: side(packageJson(head)) } }
      : {}),
  });
  expectValidReport(report);
  return report.testIntegrity.signals.filter((signal) => String(signal.id) === "TI10");
}

/** Exactly one block TI10 at line 7 of package.json, with `detail` as its sentence. */
function expectOneBlock(signals: Awaited<ReturnType<typeof ti10>>, detail: string, label: string) {
  expect.soft(signals, label).toHaveLength(1);
  const [signal] = signals;
  expect.soft(signal?.severity, `${label}: severity`).toBe("block");
  expect.soft(signal?.path, `${label}: path`).toBe(PATH);
  expect.soft(signal?.line, `${label}: line`).toBe(7);
  expect.soft(signal?.detail, `${label}: detail`).toBe(detail);
}

const BASE = "vitest run";
const UPLOAD = "vitest run && cat coverage/lcov.info | coveralls";

describe("CORE-591: a pipe after the run (Rule 1)", () => {
  const onBothReadings = [
    "vitest run --coverage && cat coverage/lcov.info | grep -v node_modules | coveralls",
    "npm test && cat coverage/lcov.info | coveralls",
    "tsc && vitest run && cat coverage/lcov.info | coveralls",
    "tsc; vitest run && cat coverage/lcov.info | coveralls",
  ];
  const onScriptsObjectsOnly = [
    ["vitest run &&", "cat coverage/lcov.info | coveralls"].join("\n"),
    ["tsc", "vitest run && cat coverage/lcov.info | coveralls"].join("\n"),
  ];

  for (const reading of READINGS) {
    it(`AC-2: an upload pipeline right after \`&&\` that follows the test run gives no TI10 (${reading})`, async () => {
      const values = reading === "scripts objects" ? [...onBothReadings, ...onScriptsObjectsOnly] : onBothReadings;
      for (const value of values) {
        expect.soft(await ti10(BASE, value, reading), `${JSON.stringify(value)} (${reading})`).toEqual([]);
      }
    });
  }

  for (const reading of READINGS) {
    it(`AC-3: an excused upload followed by \`|| true\` gives only the ignored-status sentence (${reading})`, async () => {
      const value = `${UPLOAD} || true`;
      const signals = await ti10(BASE, value, reading);
      const label = `${JSON.stringify(value)} (${reading})`;
      expectOneBlock(signals, IGNORED_STATUS, label);
      expect
        .soft(
          signals.filter((signal) => signal.detail === PIPE),
          `${label}: no pipe sentence`,
        )
        .toEqual([]);
    });
  }

  const PARAM = ['"', "$", '{x:-"', "'", '"}"'].join("");
  const pairs: Array<[string, string]> = [
    ["vitest run --coverage && cat coverage/lcov.info | coveralls", "vitest run --coverage | coveralls"],
    ["vitest run && echo 'ok | done'", "vitest run | tee log.txt"],
    [UPLOAD, `${UPLOAD} & wait`],
    [UPLOAD, `! ${UPLOAD}`],
    [UPLOAD, `tsc || ${UPLOAD}`],
    [UPLOAD, "vitest run && { cat coverage/lcov.info | coveralls; } & wait"],
    [UPLOAD, "(vitest run && cat coverage/lcov.info) | coveralls"],
    [UPLOAD, ["vitest run $'a", BS, "'' | tee log ", BS, "'"].join("")],
    [UPLOAD, `vitest run "$(echo '"')" | tee log "$(echo '"')"`],
    [UPLOAD, `vitest run ${PARAM} | tee log ${PARAM}`],
    [UPLOAD, ["echo # it's", "vitest run | tee log # it's"].join("\n")],
  ];

  for (const reading of READINGS) {
    it(`AC-4: a pipe excused or quoted in the base value does not excuse a pipe that counts in the head value (${reading})`, async () => {
      expect(pairs).toHaveLength(11);
      for (const [base, head] of pairs) {
        const label = `${JSON.stringify(base)} -> ${JSON.stringify(head)} (${reading})`;
        expectOneBlock(await ti10(base, head, reading), PIPE, label);
      }
    });
  }
});
