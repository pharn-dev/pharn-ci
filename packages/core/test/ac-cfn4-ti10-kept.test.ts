import { describe, expect, it } from "vitest";
import { type FixtureReport, REPO_ROOT, runDiff, runFixture, signalsOf } from "./ac-e1-fix-shared.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// ti-coverage-flag-narrowing-4 (N1.11, CORE-400), AC-7 to AC-10: a widened, kept or first-adopted coverage scope gives
// no TI10 of the new kind, each paired with a narrowed case so the test fails before the build. check() is loaded
// inside each test body, so nothing the build adds runs while this file loads.

const PATH = "package.json";
const SCRIPT_COVERAGE =
  "A test script now narrows what coverage measures or no longer measures it, so changed code can be missing from the coverage report.";

const HEADER = [`diff --git a/${PATH} b/${PATH}`, "index 1111111..2222222 100644", `--- a/${PATH}`, `+++ b/${PATH}`];

/** A modified package.json whose `test` script on line 7 changes from `from` to `to`. */
function scriptChange(from: string, to: string): string {
  return `${[...HEADER, "@@ -7 +7 @@", `-    "test": "${from}",`, `+    "test": "${to}",`].join("\n")}\n`;
}

const ti10Short = (report: FixtureReport) =>
  signalsOf(report, "TI10").map((s) => ({ severity: s.severity, detail: s.detail }));
const ONE = [{ severity: "block", detail: SCRIPT_COVERAGE }];

describe("TI10: a widened, kept or first-adopted coverage scope is not a narrowed one (N1.11)", () => {
  it("AC-7: the widened, flags-kept and first-adoption fixtures give no TI10, and the widened change the other way round gives one", async () => {
    const fixtures: Array<[string, string, string]> = [
      [
        "TI10/pass-coverage-include-widened.diff",
        "vitest run --coverage --coverage.include=src/a.ts",
        "vitest run --coverage --coverage.include=src/a.ts --coverage.include=src/b.ts",
      ],
      [
        "TI10/pass-coverage-flags-kept.diff",
        "vitest run --coverage --coverage.include=src",
        "vitest run --coverage --coverage.include=src --reporter=dot",
      ],
      ["TI10/pass-coverage-first-adoption.diff", "vitest run", "vitest run --coverage --coverage.include=src"],
    ];
    for (const [name, from, to] of fixtures) {
      const text = fixture(`test-integrity/${name}`);
      expect(text, `${name}: removed line`).toContain(`-    "test": "${from}"`);
      expect(text, `${name}: added line`).toContain(`+    "test": "${to}"`);
      expect(ti10Short(await runFixture(name, "block")), name).toEqual([]);
    }
    const reversed = scriptChange(
      "vitest run --coverage --coverage.include=src/a.ts --coverage.include=src/b.ts",
      "vitest run --coverage --coverage.include=src/a.ts",
    );
    expect(ti10Short(await runDiff(reversed, "block")), "reversed").toEqual(ONE);
  }, 120_000);

  it("AC-8: a removed exclude, include or all-off word, a reordered set, an added --cov value, a bare --cov, a first adoption, an empty value and a new key give no TI10; a bare --cov narrowed to a value gives one", async () => {
    const kept: Array<[string, string]> = [
      ["vitest run --coverage --coverage.exclude=dist", "vitest run --coverage"],
      ["vitest run --coverage --coverage.include=src", "vitest run --coverage"],
      [
        "vitest run --coverage --coverage.include=src/a.ts --coverage.include=src/b.ts",
        "vitest run --coverage.include=src/b.ts --coverage --coverage.include=src/a.ts",
      ],
      ["vitest run --coverage --coverage.all=false", "vitest run --coverage"],
      ["pytest --cov=src", "pytest --cov=src --cov=lib"],
      ["pytest --cov=pkg", "pytest --cov"],
      ["jest", "jest --coverage --collectCoverageFrom=src/a.ts"],
      ["pytest", "pytest --cov=pkg"],
      ["vitest run --coverage", "vitest run --coverage && pytest --cov=pkg"],
      ["pytest --cov=src", "pytest --cov=src && jest --coverage --collectCoverageFrom=src/a.ts"],
      ["pytest --cov-config=a.ini", "pytest --cov-config=b.ini"],
      ["vitest run --coverage", "vitest run --coverage --coverage.include="],
      ["pytest --cov=src", "pytest --cov=src --cov="],
    ];
    for (const [from, to] of kept) {
      expect(ti10Short(await runDiff(scriptChange(from, to), "block")), `${from} → ${to}`).toEqual([]);
    }
    const newKey = `${[
      ...HEADER,
      "@@ -7,0 +8 @@",
      '+    "test:cov": "vitest run --coverage --coverage.include=src/other.ts",',
    ].join("\n")}\n`;
    expect(ti10Short(await runDiff(newKey, "block")), "a new test:cov script").toEqual([]);
    expect(ti10Short(await runDiff(scriptChange("pytest --cov", "pytest --cov=pkg"), "block")), "bare → pkg").toEqual(
      ONE,
    );
  }, 120_000);

  it("AC-9: an include value that is not plain gives one TI10; a * in the flag's own word, quoted or not, and an unchanged unknown value give none", async () => {
    const base = "vitest run --coverage --coverage.include=src/a.ts";
    const reported = ["--coverage.include src/*", "--coverage.include=!src/cart.ts", "--coverage.include 'src/**'"];
    const plain = ["--coverage.include=src/*", "--coverage.include='src/**'"];
    for (const words of reported) {
      expect(ti10Short(await runDiff(scriptChange(base, `${base} ${words}`), "block")), words).toEqual(ONE);
    }
    for (const words of plain) {
      expect(ti10Short(await runDiff(scriptChange(base, `${base} ${words}`), "block")), words).toEqual([]);
    }
    const unchanged = scriptChange(
      "vitest run --coverage --coverage.include src/*",
      "vitest run --coverage --coverage.include src/* --reporter=dot",
    );
    expect(ti10Short(await runDiff(unchanged, "block")), "the same unknown value").toEqual([]);
  }, 120_000);

  it("AC-10: with both package.json texts in the test sources, a reflowed scripts object gives one TI10 at the head line of the narrowed test script and none at test:cov", async () => {
    const { check } = await import("./text-coverage.js");
    const base = [
      "{",
      '  "name": "demo",',
      '  "scripts": {',
      '    "build": "tsc", "lint": "biome check",',
      '    "test": "vitest run --coverage"',
      "  }",
      "}",
      "",
    ].join("\n");
    const head = [
      "{",
      '  "name": "demo",',
      '  "scripts": {',
      '    "build": "tsc",',
      '    "lint": "biome check",',
      '    "test:cov": "vitest run --coverage --coverage.include=src/other.ts",',
      '    "test": "vitest run --coverage --coverage.include=src/other.ts"',
      "  }",
      "}",
      "",
    ].join("\n");
    expect(JSON.parse(head).scripts.test).toBe("vitest run --coverage --coverage.include=src/other.ts");
    const baseLines = base.split("\n").slice(0, -1);
    const headLines = head.split("\n").slice(0, -1);
    const testLine = headLines.findIndex((l) => l.includes('"test":')) + 1;
    const covLine = headLines.findIndex((l) => l.includes('"test:cov":')) + 1;
    expect(testLine).toBe(7);
    expect(covLine).toBe(6);
    const diff = `${[
      ...HEADER,
      `@@ -1,${baseLines.length} +1,${headLines.length} @@`,
      ...baseLines.map((l) => `-${l}`),
      ...headLines.map((l) => `+${l}`),
    ].join("\n")}\n`;
    const report = check({
      version: "0.1.0",
      coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
      diff: { text: diff },
      repoRoot: REPO_ROOT,
      threshold: 80,
      repoFiles: ["package.json", "src/a.ts", "src/a.test.ts"],
      testIntegrityMode: { input: "block" },
      testSources: {
        base: { files: [{ path: PATH, text: base }], dropped: [] },
        head: { files: [{ path: PATH, text: head }], dropped: [] },
      },
    });
    expectValidReport(report);
    const signals = signalsOf(report, "TI10").map((s) => ({
      path: s.path,
      line: s.line,
      severity: s.severity,
      detail: s.detail,
    }));
    expect(signals).toEqual([{ path: PATH, line: testLine, severity: "block", detail: SCRIPT_COVERAGE }]);
    expect(signals.some((s) => s.line === covLine)).toBe(false);
  }, 120_000);
});
