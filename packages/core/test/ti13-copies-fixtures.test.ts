import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { TestSources } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import { check } from "./text-coverage.js";

// CORE-426: TI13 decides a changed source file from its text at the merge base and at HEAD. Each case under
// fixtures/ti13-copies/ is a `--unified=0` diff and the copies (`head.txt`, and `base.txt` for a modified file), run
// through check() with no copies (the diff-line reader) and with both copies read, plus the variants in which a copy is
// unknown and the diff-line reader decides.

const text = (path: string) => readFileSync(new URL(`../../../fixtures/ti13-copies/${path}`, import.meta.url), "utf8");

interface Case {
  name: string;
  path: string;
  diff: string;
  base: string | undefined;
  head: string;
}

const load = (name: string, path: string): Case => ({
  name,
  path,
  diff: fixture(`ti13-copies/${name}/change.diff`),
  base: name.startsWith("added") ? undefined : text(`${name}/base.txt`),
  head: text(`${name}/head.txt`),
});

const CASES: Record<string, Case> = {
  widened: load("widened", "src/widened.ts"),
  respelled: load("respelled", "src/respelled.ts"),
  narrowed: load("narrowed", "src/narrowed.ts"),
  "added-py": load("added-py", "src/added.py"),
  "added-ts": load("added-ts", "src/added.ts"),
  "range-to-file": load("range-to-file", "src/range-to-file.ts"),
  "next-to-file": load("next-to-file", "src/next-to-file.ts"),
  "next-widened": load("next-widened", "src/next-widened.ts"),
  "next-narrowed": load("next-narrowed", "src/next-narrowed.ts"),
  "moved-respelled": load("moved-respelled", "src/moved-respelled.ts"),
  "moved-far": load("moved-far", "src/moved-far.ts"),
  "moved-same": load("moved-same", "src/moved-same.ts"),
  "same-line-file": load("same-line-file", "src/same-line-file.ts"),
  "reformat-moved": load("reformat-moved", "src/reformat-moved.ts"),
  "reformat-in-place": load("reformat-in-place", "src/reformat-in-place.ts"),
  "two-hints-moved": load("two-hints-moved", "src/two-hints-moved.ts"),
};

type Found = { line: number | null; severity: string };

function run(testCase: Case, sourceCopies: TestSources | undefined): Found[] {
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: testCase.diff },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: 80,
    repoFiles: [testCase.path],
    testIntegrityMode: { input: "block" },
    ...(sourceCopies === undefined ? {} : { sourceCopies }),
  });
  expectValidReport(report);
  return report.testIntegrity.signals
    .filter((s) => String(s.id) === "TI13")
    .map((s) => {
      expect(s.path).toBe(testCase.path);
      return { line: s.line, severity: s.severity };
    });
}

const side = (path: string, body: string | undefined) => ({
  files: body === undefined ? [] : [{ path, text: body }],
  dropped: [],
});
const both = (c: Case): TestSources => ({ base: side(c.path, c.base), head: side(c.path, c.head) });
const unavailable = { unavailable: "fake" };

describe("CORE-426: TI13 from the source copies, fixture cases", () => {
  it("widened: a next hint rewritten in place as a file hint gives one finding, where the diff-line reader gives none", () => {
    const c = CASES.widened as Case;
    expect(run(c, undefined)).toEqual([]);
    expect(run(c, both(c))).toEqual([{ line: 4, severity: "block" }]);
  });

  it("respelled: the block-comment spelling rewritten as a line comment gives none, where the diff-line reader gives one", () => {
    const c = CASES.respelled as Case;
    expect(run(c, undefined)).toEqual([{ line: 4, severity: "block" }]);
    expect(run(c, both(c))).toEqual([]);
    // One side unavailable: the diff-line reader decides, so the finding is back.
    expect(run(c, { base: unavailable, head: side(c.path, c.head) })).toEqual([{ line: 4, severity: "block" }]);
    expect(run(c, { base: side(c.path, c.base), head: unavailable })).toEqual([{ line: 4, severity: "block" }]);
  });

  it("narrowed: a file hint rewritten as a next hint gives one finding (the residual LIMITS names)", () => {
    const c = CASES.narrowed as Case;
    expect(run(c, undefined)).toEqual([]);
    expect(run(c, both(c))).toEqual([{ line: 4, severity: "block" }]);
  });

  it("range-to-file: the end of a range rewritten in place as a file hint gives one finding, where the diff-line reader gives none", () => {
    const c = CASES["range-to-file"] as Case;
    expect(run(c, undefined)).toEqual([]);
    expect(run(c, both(c))).toEqual([{ line: 3, severity: "block" }]);
  });

  it("next-to-file: a next hint with a count rewritten in place as a file hint gives one finding", () => {
    const c = CASES["next-to-file"] as Case;
    expect(run(c, undefined)).toEqual([]);
    expect(run(c, both(c))).toEqual([{ line: 2, severity: "block" }]);
  });

  it("next-widened: a next hint whose count rises from 2 to 500 gives one finding", () => {
    const c = CASES["next-widened"] as Case;
    expect(run(c, undefined)).toEqual([]);
    expect(run(c, both(c))).toEqual([{ line: 2, severity: "block" }]);
  });

  it("next-narrowed: a next hint whose count falls from 500 to 2 gives none", () => {
    const c = CASES["next-narrowed"] as Case;
    expect(run(c, undefined)).toEqual([]);
    expect(run(c, both(c))).toEqual([]);
  });

  it("moved-respelled: a line hint removed at line 2 and added under another comment start at line 9 gives one finding, as the diff-line reader does", () => {
    const c = CASES["moved-respelled"] as Case;
    expect(run(c, undefined)).toEqual([{ line: 9, severity: "block" }]);
    expect(run(c, both(c))).toEqual([{ line: 9, severity: "block" }]);
  });

  it("moved-respelled with context lines: the hunk headers are not exact change blocks, so only a removed hint with the same marker excuses the added one, as the diff-line reader rules", () => {
    const c = CASES["moved-respelled"] as Case;
    const withContext = {
      ...c,
      diff: [
        "diff --git a/src/moved-respelled.ts b/src/moved-respelled.ts",
        "index 1111111..2222222 100644",
        "--- a/src/moved-respelled.ts",
        "+++ b/src/moved-respelled.ts",
        "@@ -1,2 +1 @@",
        " export function a() {",
        "-  // c8 ignore next",
        "@@ -8,2 +7,4 @@ export function b() {",
        "   return 2;",
        " }",
        "+/* c8 ignore if */",
        "+if (process.env.X) setup();",
        "",
      ].join("\n"),
    };
    expect(run(withContext, undefined)).toEqual([{ line: 9, severity: "block" }]);
    expect(run(withContext, both(withContext))).toEqual([{ line: 9, severity: "block" }]);
  });

  it("moved-far: a line hint removed at line 2 and added respelled at line 195 gives one finding", () => {
    const c = CASES["moved-far"] as Case;
    expect(run(c, undefined)).toEqual([{ line: 195, severity: "block" }]);
    expect(run(c, both(c))).toEqual([{ line: 195, severity: "block" }]);
  });

  it("moved-same: a line hint moved from line 2 to line 195 with the same spelling gives none", () => {
    const c = CASES["moved-same"] as Case;
    expect(run(c, undefined)).toEqual([]);
    expect(run(c, both(c))).toEqual([]);
  });

  it("same-line-file: a file hint appended to a line that already holds a next hint gives one finding, where the diff-line reader gives none", () => {
    const c = CASES["same-line-file"] as Case;
    expect(run(c, undefined)).toEqual([]);
    expect(run(c, both(c))).toEqual([{ line: 2, severity: "block" }]);
  });

  it("reformat-moved: every line rewritten in one hunk, and a line hint moved from line 2 to line 202 and respelled, gives one finding", () => {
    const c = CASES["reformat-moved"] as Case;
    expect(run(c, undefined)).toEqual([{ line: 202, severity: "block" }]);
    expect(run(c, both(c))).toEqual([{ line: 202, severity: "block" }]);
  });

  it("reformat-in-place: every line rewritten in one hunk, and the hint at line 2 respelled in place, gives none", () => {
    const c = CASES["reformat-in-place"] as Case;
    expect(run(c, undefined)).toEqual([{ line: 2, severity: "block" }]);
    expect(run(c, both(c))).toEqual([]);
  });

  it("two-hints-moved: a removed line holding two hints excuses one of two moved hints, as the diff-line reader does", () => {
    const c = CASES["two-hints-moved"] as Case;
    expect(run(c, undefined)).toEqual([{ line: 25, severity: "block" }]);
    expect(run(c, both(c))).toEqual([{ line: 25, severity: "block" }]);
  });

  it("many hunks: past 1000 hunks the headers are cut, and a hint moved and respelled to line 2204 gives one finding", () => {
    // Built here, not kept as a fixtures/ .diff: ac-stream-diff AC-2 cuts every .diff fixture at every position, so a
    // 1102-hunk diff there costs that test minutes. The text is what `git diff --unified=0` writes for these two copies
    // (checked against git when the case was written): the hint removed at line 2, every even `x` line given a `;`, and
    // the hint added respelled after the last line.
    const n = 2201;
    const numbered = (map: (i: number) => string) => Array.from({ length: n }, (_, k) => map(k + 1));
    const base = ["a;", "// c8 ignore next", "b;", ...numbered((i) => (i % 2 === 0 ? `x${i}` : `y${i};`))];
    const head = ["a;", "b;", ...numbered((i) => (i % 2 === 0 ? `x${i};` : `y${i};`)), "/* c8 ignore next */", "z;"];
    const hunks = ["@@ -2 +1,0 @@", "-// c8 ignore next"];
    for (let i = 2; i <= n; i += 2) hunks.push(`@@ -${3 + i} +${2 + i} @@`, `-x${i}`, `+x${i};`);
    hunks.push(`@@ -${3 + n},0 +${3 + n},2 @@`, "+/* c8 ignore next */", "+z;");
    const path = "src/many-hunks-moved.ts";
    const c: Case = {
      name: "many-hunks",
      path,
      diff: [
        `diff --git a/${path} b/${path}`,
        "index 1111111..2222222 100644",
        `--- a/${path}`,
        `+++ b/${path}`,
        ...hunks,
        "",
      ].join("\n"),
      base: `${base.join("\n")}\n`,
      head: `${head.join("\n")}\n`,
    };
    expect(hunks.filter((line) => line.startsWith("@@")).length).toBeGreaterThan(1000);
    expect(run(c, undefined)).toEqual([{ line: 2204, severity: "block" }]);
    expect(run(c, both(c))).toEqual([{ line: 2204, severity: "block" }]);
  });

  it("added-py: an added .py file with a pragma line gives one warn", () => {
    const c = CASES["added-py"] as Case;
    expect(run(c, undefined)).toEqual([{ line: 2, severity: "warn" }]);
    expect(run(c, both(c))).toEqual([{ line: 2, severity: "warn" }]);
  });

  it("added-ts: an added .ts file reads from its head copy, and from its diff lines when that copy is unknown", () => {
    const c = CASES["added-ts"] as Case;
    const expected = [
      { line: 1, severity: "warn" },
      { line: 3, severity: "block" },
    ];
    expect(run(c, undefined)).toEqual(expected);
    expect(run(c, both(c))).toEqual(expected);
    const base = { files: [], dropped: [] };
    const heads = [
      { files: [], dropped: [{ path: c.path, reason: "too-large" as const }] },
      { files: [], dropped: [] },
      unavailable,
    ];
    for (const head of heads) expect(run(c, { base, head })).toEqual(expected);
  });
});
