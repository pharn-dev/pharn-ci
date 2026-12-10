import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSourceDrop, TestSourceSide } from "../src/testSources.js";
import { expectValidReport } from "./schema.js";

// CORE-426 (ti11-parsed-workflow-2), AC-13 and AC-23. AC-13: a workflow whose copy TI11 cannot use (one the reader
// refuses on one side, one dropped from a side, one on neither side) keeps today's diff-line reading, while a workflow
// of the same diff whose copies are known is decided from them. AC-23: a workflow renamed inside the folder is compared
// old-path base against new-path head. check() is loaded inside each test body: this file is written before the build.
//
// This repository's own CI runs test integrity in mode block over this file, so every padded line is built at run time
// with repeat(): no source line of this file is long.

const REPO_ROOT = "/home/runner/work/demo/demo";
const LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const CI = ".github/workflows/ci.yml";
const E2E = ".github/workflows/e2e.yml";
const TESTS = ".github/workflows/tests.yml";

const REMOVED_STEP = "A step that runs tests was removed from a workflow.";

/** The plain workflow: twelve lines, the Test step on lines 9 and 10. */
const PLAIN = [
  "name: CI",
  "on:",
  "  pull_request:",
  "jobs:",
  "  test:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - uses: actions/checkout@v4",
  "      - name: Test",
  "        run: npx vitest run",
  "      - name: Lint",
  "        run: npm run lint",
];
/** The padded workflow: the plain workflow with its test command past the 400-character kept-line cap. */
const PADDED = PLAIN.map((line, i) => (i === 9 ? `        run:${" ".repeat(420)}npx vitest run` : line));
/** Two lines with an anchor, a construct the workflow reader refuses. */
const ANCHOR = ["    env: &shared", "      A: b"];

/** One edit of a base text: its lines [start, start + del) become `add` (1-based; `del` 0 inserts before `start`). */
interface Edit {
  start: number;
  del: number;
  add?: readonly string[];
}

/** The head text the edits give, and the zero-context hunks of the diff between the two texts. */
function applyEdits(base: readonly string[], edits: readonly Edit[]): { head: string[]; hunks: string[] } {
  const head: string[] = [];
  const hunks: string[] = [];
  let next = 1;
  for (const { start, del, add = [] } of edits) {
    while (next < start) head.push(base[next++ - 1] as string);
    const oldStart = del === 0 ? start - 1 : start;
    const newStart = add.length === 0 ? head.length : head.length + 1;
    hunks.push(`@@ -${oldStart},${del} +${newStart},${add.length} @@`);
    for (let i = 0; i < del; i++) hunks.push(`-${base[start - 1 + i]}`);
    for (const line of add) hunks.push(`+${line}`);
    for (const line of add) head.push(line);
    next = start + del;
  }
  while (next <= base.length) head.push(base[next++ - 1] as string);
  return { head, hunks };
}

/** A modified workflow: its head text and the diff that turns the base text into it. */
function modified(path: string, base: readonly string[], edits: readonly Edit[]): { head: string[]; diff: string } {
  const { head, hunks } = applyEdits(base, edits);
  const lines = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return { head, diff: `${[...lines, ...hunks].join("\n")}\n` };
}

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

/** One side of the test sources holding `files` and `dropped`, each sorted in code-unit order. */
const side = (files: Record<string, string>, dropped: TestSourceDrop[] = []): TestSourceSide => ({
  files: Object.keys(files)
    .sort()
    .map((path) => ({ path, text: files[path] as string })),
  dropped: [...dropped].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0)),
});

async function run(diff: string, base: TestSourceSide, head: TestSourceSide, repoFiles: string[]): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: LCOV, format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: ["src/cart.ts", ...repoFiles],
    testIntegrityMode: { input: "block" },
    testSources: { base, head },
  });
  expectValidReport(report);
  return report;
}

const ti11 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");

describe("CORE-426 TI11 parsed copies: an unknown copy keeps the diff-line reading for its file only", () => {
  it("AC-13: e2e.yml with a refused, dropped or absent copy and ci.yml with known copies each give a removed step at line 10", async () => {
    const ci = modified(CI, PADDED, [{ start: 9, del: 2 }]);
    const plainE2e = modified(E2E, PLAIN, [{ start: 9, del: 2 }]);
    const anchorBase = [...PLAIN, ...ANCHOR];
    const anchorAtBase = modified(E2E, anchorBase, [
      { start: 9, del: 2 },
      { start: 13, del: 2 },
    ]);
    const anchorAtHead = modified(E2E, PLAIN, [
      { start: 9, del: 2 },
      { start: 13, del: 0, add: ANCHOR },
    ]);
    const ciBase = { [CI]: text(PADDED) };
    const ciHead = { [CI]: text(ci.head) };
    const variants: Array<{ name: string; diff: string; base: TestSourceSide; head: TestSourceSide }> = [
      {
        name: "anchor in the e2e.yml base copy only",
        diff: anchorAtBase.diff,
        base: side({ ...ciBase, [E2E]: text(anchorBase) }),
        head: side({ ...ciHead, [E2E]: text(anchorAtBase.head) }),
      },
      {
        name: "anchor in the e2e.yml head copy only",
        diff: anchorAtHead.diff,
        base: side({ ...ciBase, [E2E]: text(PLAIN) }),
        head: side({ ...ciHead, [E2E]: text(anchorAtHead.head) }),
      },
      {
        name: "e2e.yml head copy dropped as too-large",
        diff: plainE2e.diff,
        base: side({ ...ciBase, [E2E]: text(PLAIN) }),
        head: side(ciHead, [{ path: E2E, reason: "too-large" }]),
      },
      {
        name: "e2e.yml head copy dropped as binary",
        diff: plainE2e.diff,
        base: side({ ...ciBase, [E2E]: text(PLAIN) }),
        head: side(ciHead, [{ path: E2E, reason: "binary" }]),
      },
      {
        name: "e2e.yml base copy dropped as missing",
        diff: plainE2e.diff,
        base: side(ciBase, [{ path: E2E, reason: "missing" }]),
        head: side({ ...ciHead, [E2E]: text(plainE2e.head) }),
      },
      {
        name: "e2e.yml on neither side",
        diff: plainE2e.diff,
        base: side(ciBase),
        head: side(ciHead),
      },
    ];
    for (const v of variants) {
      const report = await run(`${ci.diff}${v.diff}`, v.base, v.head, [CI, E2E]);
      const signals = ti11(report);
      expect(signals, v.name).toHaveLength(2);
      const byPath = [...signals].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
      expect(byPath[0], v.name).toMatchObject({ path: CI, line: 10, severity: "block", detail: REMOVED_STEP });
      expect(byPath[1], v.name).toMatchObject({ path: E2E, line: 10, severity: "block", detail: REMOVED_STEP });
    }
  });

  it("AC-23: a padded workflow renamed inside the folder with its test step removed gives one TI11 on the new path at line 10", async () => {
    const { head, hunks } = applyEdits(PADDED, [{ start: 9, del: 2 }]);
    const diff = `${[
      `diff --git a/${CI} b/${TESTS}`,
      "similarity index 90%",
      `rename from ${CI}`,
      `rename to ${TESTS}`,
      "index 1111111..2222222 100644",
      `--- a/${CI}`,
      `+++ b/${TESTS}`,
      ...hunks,
    ].join("\n")}\n`;
    const report = await run(diff, side({ [CI]: text(PADDED) }), side({ [TESTS]: text(head) }), [TESTS]);
    const signals = ti11(report);
    expect(signals).toHaveLength(1);
    expect(signals[0]).toMatchObject({ path: TESTS, line: 10, severity: "block", detail: REMOVED_STEP });
  });
});
