import { describe, expect, it } from "vitest";
import { type FixtureReport, messagesOf, runDiff, runFixture, signalsOf } from "./ac-e1-fix-shared.js";
import { fixture } from "./helpers.js";

// ti-coverage-flag-narrowing-4 (N1.11, CORE-400), AC-1 to AC-6: TI10 reports a test script whose coverage flags narrow
// what coverage measures, or that no longer switches coverage on. check() is loaded inside each test body (through
// runDiff and runFixture), so nothing the build adds runs while this file loads.

const PATH = "package.json";
const SCRIPT_COVERAGE =
  "A test script now narrows what coverage measures or no longer measures it, so changed code can be missing from the coverage report.";
type Mode = "block" | "warn" | "off";

/** A modified package.json whose `test` script on line 7 changes from `from` to `to`. */
function scriptChange(from: string, to: string): string {
  return `${[
    `diff --git a/${PATH} b/${PATH}`,
    "index 1111111..2222222 100644",
    `--- a/${PATH}`,
    `+++ b/${PATH}`,
    "@@ -7 +7 @@",
    `-    "test": "${from}",`,
    `+    "test": "${to}",`,
  ].join("\n")}\n`;
}

/** The new-file line of the first added `"test"` line of a diff, read from the `@@ … +N` header. */
function addedTestLine(diff: string): number {
  let newLine = 0;
  for (const line of diff.split("\n")) {
    const header = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
    if (header) {
      newLine = Number(header[1]);
      continue;
    }
    if (line.startsWith("+++") || line.startsWith("---")) continue;
    if (line.startsWith("+")) {
      if (/^\+\s*"test"\s*:/.test(line)) return newLine;
      newLine += 1;
    } else if (line.startsWith(" ")) {
      newLine += 1;
    }
  }
  throw new Error('the diff adds no "test" line');
}

const ti10 = (report: FixtureReport) =>
  signalsOf(report, "TI10").map((s) => ({ path: s.path, line: s.line, severity: s.severity, detail: s.detail }));
const ti10Short = (report: FixtureReport) =>
  signalsOf(report, "TI10").map((s) => ({ severity: s.severity, detail: s.detail }));

/** Every pair gives exactly one block TI10 with the script coverage sentence. */
async function expectNarrowed(pairs: ReadonlyArray<readonly [string, string]>) {
  for (const [from, to] of pairs) {
    expect(ti10Short(await runDiff(scriptChange(from, to), "block")), `${from} → ${to}`).toEqual([
      { severity: "block", detail: SCRIPT_COVERAGE },
    ]);
  }
}

describe("TI10: a test script whose coverage flags narrow the scope (N1.11)", () => {
  it("AC-1: an include flag added to a script that carried --coverage gives one TI10 at the mode's level, and a changed file the report does not track still passes as NO_COVERABLE_CHANGES", async () => {
    const name = "TI10/block-coverage-include-added.diff";
    const text = fixture(`test-integrity/${name}`);
    expect(text, "the fixture modifies package.json").toContain(`+++ b/${PATH}`);
    expect(text).toMatch(/^-\s*"test": "vitest run --coverage",?$/m);
    expect(text).toMatch(/^\+\s*"test": "vitest run --coverage --coverage\.include=src\/other\.ts",?$/m);
    const line = addedTestLine(text);

    const block = await runFixture(name, "block");
    expect(block.verdict, "block: the verdict").toBe("fail");
    expect(ti10(block), "block").toEqual([{ path: PATH, line, severity: "block", detail: SCRIPT_COVERAGE }]);

    const warn = await runFixture(name, "warn");
    expect(ti10(warn), "warn").toEqual([{ path: PATH, line, severity: "warn", detail: SCRIPT_COVERAGE }]);

    const off = await runFixture(name, "off");
    expect(ti10(off), "off").toEqual([]);

    const withCart = `${scriptChange("vitest run --coverage", "vitest run --coverage --coverage.include=src/other.ts")}${[
      "diff --git a/src/cart.ts b/src/cart.ts",
      "index 3333333..4444444 100644",
      "--- a/src/cart.ts",
      "+++ b/src/cart.ts",
      "@@ -10,0 +11,3 @@",
      "+export function discount(total: number): number {",
      "+  return total > 100 ? total * 0.9 : total;",
      "+}",
    ].join("\n")}\n`;
    for (const mode of ["block", "warn", "off"] as const satisfies readonly Mode[]) {
      const report = await runDiff(withCart, mode);
      expect(messagesOf(report, "NO_COVERABLE_CHANGES").length, `${mode}: NO_COVERABLE_CHANGES`).toBeGreaterThan(0);
    }
  }, 120_000);

  it("AC-2: a --collectCoverageFrom flag added to a script that carried jest --coverage gives one block TI10", async () => {
    const name = "TI10/block-collect-coverage-from-added.diff";
    const text = fixture(`test-integrity/${name}`);
    expect(text).toMatch(/^-\s*"test": "jest --coverage",?$/m);
    expect(text).toMatch(/^\+\s*"test": "jest --coverage --collectCoverageFrom=src\/other\.ts",?$/m);

    const report = await runFixture(name, "block");
    expect(report.verdict).toBe("fail");
    expect(ti10Short(report)).toEqual([{ severity: "block", detail: SCRIPT_COVERAGE }]);
  }, 120_000);

  it("AC-3: an include value replaced, dropped from a set or added where the base had none gives one block TI10", async () => {
    await expectNarrowed([
      ["vitest run --coverage --coverage.include=src", "vitest run --coverage --coverage.include=src/other.ts"],
      [
        "vitest run --coverage --coverage.include=src/a.ts --coverage.include=src/b.ts",
        "vitest run --coverage --coverage.include=src/a.ts",
      ],
      ["vitest run --coverage", "vitest run --coverage --coverage.include src/other.ts"],
      ["vitest run --coverage.enabled", "vitest run --coverage.enabled --coverage.include=src/other.ts"],
      ["jest --coverage --collectCoverageFrom=src/a.ts", "jest --coverage --collectCoverageFrom=src/b.ts"],
      ["vitest run --coverage.include=src", "vitest run --coverage.include=src/other.ts"],
    ]);
  }, 120_000);

  it("AC-4: an exclude value or an all-off word the base lacked gives one block TI10", async () => {
    await expectNarrowed([
      ["vitest run --coverage", "vitest run --coverage --coverage.exclude=src/cart.ts"],
      ["vitest run --coverage --coverage.exclude=dist", "vitest run --coverage --coverage.exclude=src/cart.ts"],
      [
        "vitest run --coverage --coverage.exclude=dist",
        "vitest run --coverage --coverage.exclude=dist --coverage.exclude=src/cart.ts",
      ],
      ["jest --coverage", "jest --coverage --coveragePathIgnorePatterns=src/cart"],
      ["vitest run --coverage", "vitest run --coverage --coverage.all=false"],
      ["vitest run --coverage", "vitest run --coverage --no-coverage.all"],
      ["vitest run --coverage --coverage.all=false", "vitest run --coverage --no-coverage.all"],
    ]);
  }, 120_000);

  it("AC-5: a narrowed --cov source and a --cov-config added, changed, removed or reordered give one block TI10", async () => {
    await expectNarrowed([
      ["pytest --cov", "pytest --cov=pkg"],
      ["pytest --cov=src", "pytest --cov=src/billing"],
      ["pytest --cov=src --cov=lib", "pytest --cov=src"],
      ["pytest --cov src", "pytest --cov src/billing"],
      ["pytest --cov=src", "pytest --cov=src --cov-config=.cov.ini"],
      ["pytest --cov=src --cov-config=a.ini", "pytest --cov=src --cov-config=b.ini"],
      ["pytest --cov=src --cov-config=a.ini", "pytest --cov=src"],
      ["pytest --cov=src", "pytest --cov=src --cov-config .cov.ini"],
      [
        "pytest --cov=src --cov-config=a.ini --cov-config=b.ini",
        "pytest --cov=src --cov-config=b.ini --cov-config=a.ini",
      ],
    ]);
  }, 120_000);

  it("AC-6: a script that no longer switches coverage on gives one block TI10", async () => {
    await expectNarrowed([
      ["vitest run --coverage", "vitest run"],
      ["jest --coverage --collectCoverageFrom=src/a.ts", "jest"],
      ["pytest --cov=src --cov-report=xml", "pytest"],
      ["vitest run --coverage", "vitest run --coverage=false"],
      ["pytest --cov=src --cov-config=a.ini", "pytest --cov-config=a.ini"],
      ["pytest --cov --cov-report=xml", "pytest --cov-report=xml"],
      ["pytest --cov=src", "pytest --cov="],
      ["vitest run --coverage --coverage.include=src", "vitest run --coverage.include=src"],
      ["vitest run --coverage && pytest --cov=src", "vitest run --coverage && pytest"],
    ]);
  }, 120_000);
});
