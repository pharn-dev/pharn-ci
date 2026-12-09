import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSources } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-426 step 2 (TI04 from the test index), AC-17: never fail open for an added test file. An added file whose head
// the index refuses or the sources drop, and every file of a run whose base side is unavailable, keep the diff-line
// reader, while an indexed file in the same change is decided by the index. check() is loaded inside the test body.
// Every test text is an array of quoted strings and every focus spelling is built from parts, so no line of this file
// starts with a focus form.

const REPO_ROOT = "/home/runner/work/demo/demo";
const ONLY = ["on", "ly"].join("");
const FOCUS_IT = ["it", ONLY].join(".");
const A = "src/a.test.ts";
const B = "src/b.test.ts";
const NEW = "src/new.test.ts";

const A_BASE = ["setup();", 'it("a", () => {', "  expect(1).toBe(1);", "});"];
const A_HEAD = [`setup(); ${FOCUS_IT}("a", () => {`, "  expect(1).toBe(1);", "});"];
const B_BASE = ['it("b", () => {', "  expect(1).toBe(1);", "});"];
const B_HEAD = [`${FOCUS_IT}("b", () => {`, "  expect(1).toBe(1);", "});"];
const NEW_HEAD = [`${FOCUS_IT}("n", () => {`, "  expect(1).toBe(1);", "});"];
/** Twelve syntax errors: more than the test index accepts, so it refuses the text. */
const BROKEN = Array.from({ length: 12 }, () => "const = ;");

const textOf = (lines: readonly string[]): string => `${lines.join("\n")}\n`;

/** A `--unified=0` git diff of one modified file: one hunk over the lines between the common prefix and suffix. */
function modifiedDiff(path: string, base: readonly string[], head: readonly string[]): string {
  let pre = 0;
  while (pre < base.length && pre < head.length && base[pre] === head[pre]) pre++;
  let suf = 0;
  while (
    suf < base.length - pre &&
    suf < head.length - pre &&
    base[base.length - 1 - suf] === head[head.length - 1 - suf]
  ) {
    suf++;
  }
  const removed = base.slice(pre, base.length - suf);
  const added = head.slice(pre, head.length - suf);
  const range = (count: number) => (count === 0 ? `${pre},0` : count === 1 ? `${pre + 1}` : `${pre + 1},${count}`);
  const lines = [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    `@@ -${range(removed.length)} +${range(added.length)} @@`,
    ...removed.map((line) => `-${line}`),
    ...added.map((line) => `+${line}`),
  ];
  return `${lines.join("\n")}\n`;
}

/** A `--unified=0` git diff of an added file: one hunk adding every line. */
function addedDiff(path: string, head: readonly string[]): string {
  const lines = [
    `diff --git a/${path} b/${path}`,
    "new file mode 100644",
    "index 0000000..2222222",
    "--- /dev/null",
    `+++ b/${path}`,
    `@@ -0,0 +1,${head.length} @@`,
    ...head.map((line) => `+${line}`),
  ];
  return `${lines.join("\n")}\n`;
}

async function runCheck(diff: string, testSources: TestSources, paths: readonly string[]): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [...paths, "src/cart.ts"].sort(),
    testSources,
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

const ti04 = (report: Report) =>
  report.testIntegrity.signals
    .filter((s) => String(s.id) === "TI04")
    .map(({ path, line, severity }) => ({ path, line, severity }))
    .sort((x, y) => (x.path < y.path ? -1 : x.path > y.path ? 1 : (x.line ?? 0) - (y.line ?? 0)));

const unavailableNaming = (report: Report, path: string) =>
  report.messages.filter((m) => m.code === "TEST_INTEGRITY_INDEX_UNAVAILABLE").map((m) => m.text.includes(path));

describe("CORE-426: an added test file whose index is unknown keeps the diff-line reader", () => {
  it("AC-17: a refused or dropped added head, and a run with an unavailable base side, still give TI04 for src/new.test.ts at line 1", async () => {
    const refusedHead = [...NEW_HEAD, ...BROKEN];
    const refused = await runCheck(
      modifiedDiff(A, A_BASE, A_HEAD) + addedDiff(NEW, refusedHead),
      {
        base: { files: [{ path: A, text: textOf(A_BASE) }], dropped: [] },
        head: {
          files: [
            { path: A, text: textOf(A_HEAD) },
            { path: NEW, text: textOf(refusedHead) },
          ],
          dropped: [],
        },
      },
      [A, NEW],
    );

    const dropped = await runCheck(
      modifiedDiff(A, A_BASE, A_HEAD) + addedDiff(NEW, NEW_HEAD),
      {
        base: { files: [{ path: A, text: textOf(A_BASE) }], dropped: [] },
        head: { files: [{ path: A, text: textOf(A_HEAD) }], dropped: [{ path: NEW, reason: "too-large" }] },
      },
      [A, NEW],
    );

    const notRun = await runCheck(
      modifiedDiff(B, B_BASE, B_HEAD) + addedDiff(NEW, NEW_HEAD),
      {
        base: { unavailable: "shallow clone" },
        head: {
          files: [
            { path: B, text: textOf(B_HEAD) },
            { path: NEW, text: textOf(NEW_HEAD) },
          ],
          dropped: [],
        },
      },
      [B, NEW],
    );

    expect({
      refused: { ti04: ti04(refused), unavailable: unavailableNaming(refused, NEW) },
      dropped: { ti04: ti04(dropped), unavailable: unavailableNaming(dropped, NEW) },
      notRun: { ti04: ti04(notRun) },
    }).toEqual({
      refused: {
        ti04: [
          { path: A, line: 1, severity: "block" },
          { path: NEW, line: 1, severity: "block" },
        ],
        unavailable: [true],
      },
      dropped: {
        ti04: [
          { path: A, line: 1, severity: "block" },
          { path: NEW, line: 1, severity: "block" },
        ],
        unavailable: [true],
      },
      notRun: {
        ti04: [
          { path: B, line: 1, severity: "block" },
          { path: NEW, line: 1, severity: "block" },
        ],
      },
    });
  });
});
