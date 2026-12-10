import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSources } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import type { TextCheckInput } from "./text-coverage.js";

// CORE-426 step 4 (TI13 from the source copies), AC-1, AC-2 and AC-9: TI13 counts the coverage-ignore hints in the text
// of a changed source file at the merge base and at HEAD, so a hint padded past character 400, or added after 5000
// changed lines, is found from the copies though the diff reader cut it. check() is loaded inside each test body: this
// file is written before the build, so nothing the build adds may run while it loads. Every hint spelling is built from
// parts and every padded line is built at run time with repeat(), so no line of this file is a hint or longer than 400
// characters.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PAD = " ".repeat(420);
const IGNORE = ["ig", "nore"].join("");
const ISTANBUL_NEXT = `/* ${["istan", "bul"].join("")} ${IGNORE} next */`;
const V8_START = `/* ${["v", "8"].join("")} ${IGNORE} start */`;
const PRAGMA = `# ${["prag", "ma"].join("")}: no ${["cov", "er"].join("")}`;

const BASE_TS = ["export function a() {", "  return 1;", "}"];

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

function inputOf(diff: string, repoFiles: string[], mode: "block" | "warn", sourceCopies?: TestSources): Input {
  return {
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles,
    testIntegrityMode: { input: mode },
    ...(sourceCopies === undefined ? {} : { sourceCopies }),
  };
}

async function run(input: Input): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check(input);
  expectValidReport(report);
  return report;
}

const ti13Of = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI13");

const brief = (report: Report) =>
  ti13Of(report)
    .map(({ path, line, severity }) => ({ path, line, severity }))
    .sort((a, b) => (a.path === b.path ? (a.line ?? 0) - (b.line ?? 0) : a.path < b.path ? -1 : 1));

/** The one TI13 signal today's diff-line reader gives for a fixture diff, with no source copies. */
async function referenceSignal(path: string, repoFiles: string[]) {
  const report = await run(inputOf(fixture(path), repoFiles, "block"));
  const signals = ti13Of(report);
  expect(signals, `${path}: one TI13 signal`).toHaveLength(1);
  return signals[0];
}

describe("CORE-426: TI13 finds a padded or late hint from the source copies", () => {
  it("AC-1: a V8 start hint and a pragma padded past character 400 give one TI13 each, with the fixtures' detail and fix", async () => {
    const tsHead = [...BASE_TS, `${PAD}${V8_START}`, "export const b = 2;"];
    const pyBase = ["x = 1", "y = 2"];
    const pyHead = ["x = 1", `y = 2${PAD}${PRAGMA}`];
    const diff = diffOf([
      ...header("src/app.py"),
      "@@ -2 +2 @@",
      `-${pyBase[1]}`,
      `+${pyHead[1]}`,
      ...header("src/app.ts"),
      "@@ -3,0 +4,2 @@",
      `+${tsHead[3]}`,
      `+${tsHead[4]}`,
    ]);
    const copies = copiesOf(
      { "src/app.py": textOf(pyBase), "src/app.ts": textOf(BASE_TS) },
      { "src/app.py": textOf(pyHead), "src/app.ts": textOf(tsHead) },
    );
    const v8 = await referenceSignal("test-integrity/TI13/block-v8-next.diff", ["src/b.mts"]);
    const pragma = await referenceSignal("test-integrity/TI13/block-pragma-no-cover.diff", ["tools/run.py"]);

    for (const mode of ["block", "warn"] as const) {
      const report = await run(inputOf(diff, ["src/app.py", "src/app.ts"], mode, copies));
      expect(brief(report), `${mode}: the TI13 signals`).toEqual([
        { path: "src/app.py", line: 2, severity: mode },
        { path: "src/app.ts", line: 4, severity: mode },
      ]);
      const ts = ti13Of(report).find((s) => s.path === "src/app.ts");
      const py = ti13Of(report).find((s) => s.path === "src/app.py");
      expect(ts?.detail, `${mode}: src/app.ts detail`).toBe(v8?.detail);
      // A fix's target is its own finding's path:line, so only kind and hint come from the fixture's signal.
      expect(ts?.fix, `${mode}: src/app.ts fix`).toEqual({
        kind: v8?.fix?.kind,
        target: "src/app.ts:4",
        hint: v8?.fix?.hint,
      });
      expect(py?.detail, `${mode}: src/app.py detail`).toBe(pragma?.detail);
      expect(py?.fix, `${mode}: src/app.py fix`).toEqual({
        kind: pragma?.fix?.kind,
        target: "src/app.py:2",
        hint: pragma?.fix?.hint,
      });
      const messages = report.messages.filter((m) => m.code === "TEST_INTEGRITY_TI13");
      expect(
        messages.map((m) => m.level),
        `${mode}: one TEST_INTEGRITY_TI13 message`,
      ).toEqual([mode === "block" ? "error" : "warn"]);
    }
  });

  it("AC-2: an Istanbul next hint added after 5001 changed lines gives one TI13 at line 5005", async () => {
    const filler = Array.from({ length: 5001 }, (_, k) => `const c${k + 1} = ${k + 1};`);
    const added = [...filler, ISTANBUL_NEXT, "export function b() {}"];
    const head = [...BASE_TS, ...added];
    const diff = diffOf([...header("src/app.ts"), "@@ -3,0 +4,5003 @@", ...added.map((line) => `+${line}`)]);
    const copies = copiesOf({ "src/app.ts": textOf(BASE_TS) }, { "src/app.ts": textOf(head) });

    const report = await run(inputOf(diff, ["src/app.ts"], "block", copies));
    expect(brief(report)).toEqual([{ path: "src/app.ts", line: 5005, severity: "block" }]);
  });

  it("AC-9: an Istanbul next hint inside a string, padded past character 400, gives one TI13 at line 4", async () => {
    const line = `${PAD}const s = "${ISTANBUL_NEXT}";`;
    const head = [...BASE_TS, line];
    const diff = diffOf([...header("src/app.ts"), "@@ -3,0 +4 @@", `+${line}`]);
    const copies = copiesOf({ "src/app.ts": textOf(BASE_TS) }, { "src/app.ts": textOf(head) });

    const report = await run(inputOf(diff, ["src/app.ts"], "block", copies));
    expect(brief(report)).toEqual([{ path: "src/app.ts", line: 4, severity: "block" }]);
  });
});
