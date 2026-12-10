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
