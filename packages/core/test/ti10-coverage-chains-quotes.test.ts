import { describe, expect, it } from "vitest";
import { type FixtureReport, runDiff, signalsOf } from "./ac-e1-fix-shared.js";

// N1.11 review follow-up (PR 318): TI10 compares each command of a chained script with its base command, reads a
// quoted coverage word without its quotes, and treats the two all-off spellings as one. runDiff validates every report
// against the schema.

const PATH = "package.json";
const SCRIPT_COVERAGE =
  "A test script now narrows what coverage measures or no longer measures it, so changed code can be missing from the coverage report.";
const HEADER = [`diff --git a/${PATH} b/${PATH}`, "index 1111111..2222222 100644", `--- a/${PATH}`, `+++ b/${PATH}`];

/** A modified package.json whose `test` script on line 7 changes from `from` to `to` (JSON-escaped). */
function scriptChange(from: string, to: string): string {
  const json = (value: string) => JSON.stringify(value);
  return `${[...HEADER, "@@ -7 +7 @@", `-    "test": ${json(from)},`, `+    "test": ${json(to)},`].join("\n")}\n`;
}

const coverageSignals = (report: FixtureReport) =>
  signalsOf(report, "TI10")
    .filter((s) => s.detail === SCRIPT_COVERAGE)
    .map((s) => s.severity);

async function expectCoverage(pairs: ReadonlyArray<readonly [string, string]>, expected: string[]) {
  for (const [from, to] of pairs) {
    expect(coverageSignals(await runDiff(scriptChange(from, to), "block")), `${from} → ${to}`).toEqual(expected);
  }
}

describe("TI10 coverage flags: chained commands, quoted words, all-off spellings", () => {
  it("reports a narrowing in one command of a chain that another command of it hides in the merged scope", async () => {
    await expectCoverage(
      [
        [
          "vitest run --project=a --coverage && vitest run --project=b --coverage --coverage.include=src/b.ts",
          "vitest run --project=a --coverage --coverage.include=src/b.ts && vitest run --project=b --coverage --coverage.include=src/b.ts",
        ],
        ["pytest -m unit --cov && pytest -m integration --cov", "pytest -m unit && pytest -m integration --cov"],
        [
          "pytest -m unit --cov=src && pytest -m integration --cov=lib",
          "pytest -m unit --cov=lib && pytest -m integration --cov=lib",
        ],
      ],
      ["block"],
    );
  }, 120_000);

  it("keeps a chain whose commands keep or widen their own scope, reordered or not", async () => {
    await expectCoverage(
      [
        ["pytest -m unit --cov && pytest -m integration --cov", "pytest -m integration --cov && pytest -m unit --cov"],
        [
          "vitest run --project=a --coverage --coverage.include=src/a.ts && vitest run --project=b --coverage",
          "vitest run --project=a --coverage --coverage.include=src/a.ts --coverage.include=src/c.ts && vitest run --project=b --coverage",
        ],
        [
          "vitest run --coverage && vitest run --coverage",
          "vitest run --coverage && vitest run --coverage --reporter=dot",
        ],
      ],
      [],
    );
  }, 120_000);

  it("reads a coverage word in quotes as the word, so quoting it is no change and dropping it still reports", async () => {
    await expectCoverage(
      [
        ["vitest run --coverage", "vitest run '--coverage'"],
        ["vitest run --coverage", 'vitest run "--coverage"'],
        ["pytest --cov=src", "pytest '--cov=src'"],
        ["vitest run --coverage --coverage.include=src", "vitest run --coverage '--coverage.include=src'"],
        ["pytest '--cov=src' '--cov'", "pytest '--cov' '--cov=src'"],
        ["pytest --cov=src --cov", "pytest '--cov' '--cov=src'"],
      ],
      [],
    );
    await expectCoverage(
      [
        ["vitest run '--coverage'", "vitest run"],
        ["pytest '--cov=src'", "pytest '--cov=src/billing'"],
        ["pytest --cov 'src'", "pytest --cov 'src/billing'"],
      ],
      ["block"],
    );
  }, 120_000);

  it("treats --coverage.all=false and --no-coverage.all as one, and still reports either one added", async () => {
    await expectCoverage(
      [
        ["vitest run --coverage --coverage.all=false", "vitest run --coverage --no-coverage.all"],
        ["vitest run --coverage --no-coverage.all", "vitest run --coverage --coverage.all=false"],
      ],
      [],
    );
    await expectCoverage(
      [
        ["vitest run --coverage", "vitest run --coverage --no-coverage.all"],
        ["vitest run --coverage", "vitest run --coverage --coverage.all=false"],
      ],
      ["block"],
    );
  }, 120_000);
});
