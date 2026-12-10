import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSources } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import type { TextCheckInput } from "./text-coverage.js";

// CORE-426 step 4 (TI13 from the source copies), AC-3, AC-4, AC-5 and AC-8: for a file whose copies are known, TI13
// compares per family and per reach the hints counted at the merge base and at HEAD. A hint the base already had gives
// none, a moved hint gives none and a second copy gives one, a hint widened in place gives one, a renamed file compares
// the text at its old path with the text at its new path, and the cap of 20 per file holds. check() is loaded inside
// each test body: this file is written before the build, so nothing the build adds may run while it loads. Every hint
// spelling is built from parts and every padded line is built at run time with repeat().

const REPO_ROOT = "/home/runner/work/demo/demo";
const PAD = " ".repeat(420);
const IGNORE = ["ig", "nore"].join("");
const ISTANBUL = ["istan", "bul"].join("");
const ISTANBUL_NEXT = `/* ${ISTANBUL} ${IGNORE} next */`;
const ISTANBUL_FILE = `/* ${ISTANBUL} ${IGNORE} file */`;
const C8_NEXT = `/* ${["c", "8"].join("")} ${IGNORE} next */`;

const FN_A = "export function a() {}";
const FN_B = "export function b() {}";
const FN_C = "export function c() {}";

/** `check()`'s input with the source copies the build adds to `CheckInput`. */
type Input = TextCheckInput & { sourceCopies?: TestSources };

const textOf = (lines: readonly string[]): string => `${lines.join("\n")}\n`;

/** The header lines git writes for a modified file. */
const header = (path: string): string[] => [
  `diff --git a/${path} b/${path}`,
  "index 1111111..2222222 100644",
  `--- a/${path}`,
  `+++ b/${path}`,
];

const diffOf = (lines: readonly string[]): string => `${lines.join("\n")}\n`;

/** Both sides of the source copies, every file read and none dropped. */
function copiesOf(base: Record<string, string>, head: Record<string, string>): TestSources {
  const side = (files: Record<string, string>) => ({
    files: Object.entries(files).map(([path, text]) => ({ path, text })),
    dropped: [],
  });
  return { base: side(base), head: side(head) };
}

async function run(diff: string, repoFiles: string[], sourceCopies: TestSources): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const input: Input = {
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles,
    testIntegrityMode: { input: "block" },
    sourceCopies,
  };
  const report = check(input);
  expectValidReport(report);
  return report;
}

const ti13Of = (report: Report, path: string) =>
  report.testIntegrity.signals
    .filter((s) => String(s.id) === "TI13" && s.path === path)
    .map(({ path, line, severity }) => ({ path, line, severity }))
    .sort((a, b) => (a.line ?? 0) - (b.line ?? 0));

describe("CORE-426: TI13 compares the hints counted at the merge base and at HEAD", () => {
  it("AC-3: a re-indented hint the base had gives none, and a moved hint beside a second copy gives one at line 4", async () => {
    const aBase = [`${PAD}${ISTANBUL_NEXT}`, FN_A];
    const aHead = [ISTANBUL_NEXT, FN_A];
    const bBase = [ISTANBUL_NEXT, FN_A, FN_B];
    const bHead = [FN_A, ISTANBUL_NEXT, FN_B, ISTANBUL_NEXT, FN_C];
    const diff = diffOf([
      ...header("src/a.ts"),
      "@@ -1 +1 @@",
      `-${aBase[0]}`,
      `+${aHead[0]}`,
      ...header("src/b.ts"),
      "@@ -1 +0,0 @@",
      `-${bBase[0]}`,
      "@@ -2,0 +2 @@",
      `+${bHead[1]}`,
      "@@ -3,0 +4,2 @@",
      `+${bHead[3]}`,
      `+${bHead[4]}`,
    ]);
    const copies = copiesOf(
      { "src/a.ts": textOf(aBase), "src/b.ts": textOf(bBase) },
      { "src/a.ts": textOf(aHead), "src/b.ts": textOf(bHead) },
    );

    const report = await run(diff, ["src/a.ts", "src/b.ts"], copies);
    expect(ti13Of(report, "src/a.ts"), "src/a.ts: its hint was already there").toEqual([]);
    expect(ti13Of(report, "src/b.ts"), "src/b.ts: the second copy").toEqual([
      { path: "src/b.ts", line: 4, severity: "block" },
    ]);
  });

  it("AC-4: an Istanbul next hint widened in place to a file hint gives one TI13 at line 1", async () => {
    const base = [ISTANBUL_NEXT, FN_A];
    const head = [ISTANBUL_FILE, FN_A];
    const diff = diffOf([...header("src/a.ts"), "@@ -1 +1 @@", `-${base[0]}`, `+${head[0]}`]);
    const copies = copiesOf({ "src/a.ts": textOf(base) }, { "src/a.ts": textOf(head) });

    const report = await run(diff, ["src/a.ts"], copies);
    expect(ti13Of(report, "src/a.ts")).toEqual([{ path: "src/a.ts", line: 1, severity: "block" }]);
  });

  it("AC-5: a renamed file compares the base text at its old path with the head text at its new path: one TI13 at line 3", async () => {
    const base = [`${PAD}${C8_NEXT}`, FN_A, FN_B];
    const head = [C8_NEXT, FN_A, `${PAD}${C8_NEXT}`, FN_B];
    const diff = diffOf([
      "diff --git a/src/old.ts b/src/new.ts",
      "similarity index 60%",
      "rename from src/old.ts",
      "rename to src/new.ts",
      "index 1111111..2222222 100644",
      "--- a/src/old.ts",
      "+++ b/src/new.ts",
      "@@ -1 +1 @@",
      `-${base[0]}`,
      `+${head[0]}`,
      "@@ -2,0 +3 @@",
      `+${head[2]}`,
    ]);
    const copies = copiesOf({ "src/old.ts": textOf(base) }, { "src/new.ts": textOf(head) });

    const report = await run(diff, ["src/new.ts"], copies);
    const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI13");
    expect(
      signals.map(({ path, line, severity }) => ({ path, line, severity })),
      "exactly one TI13 signal",
    ).toEqual([{ path: "src/new.ts", line: 3, severity: "block" }]);
    expect(
      signals.filter((s) => s.line === 1),
      "none at line 1",
    ).toEqual([]);
  });

  it("AC-8: 25 padded hints added to a 25-line file give 20 TI13 signals, at lines 1 to 20", async () => {
    const base = Array.from({ length: 25 }, (_, k) => `export const v${k + 1} = ${k + 1};`);
    const head = base.map((line) => `${line}${PAD}${ISTANBUL_NEXT}`);
    const diff = diffOf([
      ...header("src/app.ts"),
      "@@ -1,25 +1,25 @@",
      ...base.map((line) => `-${line}`),
      ...head.map((line) => `+${line}`),
    ]);
    const copies = copiesOf({ "src/app.ts": textOf(base) }, { "src/app.ts": textOf(head) });

    const report = await run(diff, ["src/app.ts"], copies);
    expect(ti13Of(report, "src/app.ts").map((s) => s.line)).toEqual(Array.from({ length: 20 }, (_, k) => k + 1));
  });
});
