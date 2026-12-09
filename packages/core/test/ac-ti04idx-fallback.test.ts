import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { MAX_TEST_INDEX_CHARS } from "../src/testIndex/types.js";
import type { TestSourceSide } from "../src/testSources.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-426 step 2 (TI04 from the test index), AC-10: never fail open. A file whose base or head index is unknown (the
// index refused a side, a side was dropped, or a side is too large to index) keeps the diff-line reader, while an
// indexed file in the same change is decided by the index. check() is loaded inside the test body. Every test text is
// an array of quoted strings, long texts are built at run time and every focus spelling is built from parts, so no line
// of this file starts with a focus form or is longer than 400 characters.

const REPO_ROOT = "/home/runner/work/demo/demo";
const ONLY = ["on", "ly"].join("");
const FOCUS_IT = ["it", ONLY].join(".");
const A = "src/a.test.ts";
const B = "src/b.test.ts";

const A_BASE = ["setup();", 'it("a", () => {', "  expect(1).toBe(1);", "});"];
const A_HEAD = [`setup(); ${FOCUS_IT}("a", () => {`, "  expect(1).toBe(1);", "});"];
const B_BASE = ['it("b", () => {', "  expect(1).toBe(1);", "});"];
const B_HEAD = [`${FOCUS_IT}("b", () => {`, "  expect(1).toBe(1);", "});"];
/** Twelve syntax errors: more than the test index accepts, so it refuses the text. */
const BROKEN = Array.from({ length: 12 }, () => "const = ;");

const textOf = (lines: readonly string[]): string => `${lines.join("\n")}\n`;

/** A `--unified=0` git diff of one modified file: one hunk over the lines between the common prefix and suffix. */
function fileDiff(path: string, base: readonly string[], head: readonly string[]): string {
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

/** One variant: the base and head lines of src/b.test.ts the diff shows, and how each side of the sources holds it. */
interface Variant {
  name: string;
  bBase: readonly string[];
  bHead: readonly string[];
  /** `text`: the side holds bBase/bHead as text; `missing` / `too-large`: the side lists the file as dropped. */
  baseSide: "text" | "missing";
  headSide: "text" | "too-large";
}

function variants(): Variant[] {
  const oversized = `// ${"x".repeat(MAX_TEST_INDEX_CHARS + 16)}`;
  const text = { baseSide: "text", headSide: "text" } as const;
  return [
    { name: "head refused (twelve broken lines)", bBase: B_BASE, bHead: [...B_HEAD, ...BROKEN], ...text },
    { name: "head dropped too-large", bBase: B_BASE, bHead: B_HEAD, baseSide: "text", headSide: "too-large" },
    { name: "head over the index size limit", bBase: B_BASE, bHead: [...B_HEAD, oversized], ...text },
    { name: "base refused (twelve broken lines)", bBase: [...B_BASE, ...BROKEN], bHead: B_HEAD, ...text },
    { name: "base dropped missing", bBase: B_BASE, bHead: B_HEAD, baseSide: "missing", headSide: "text" },
  ];
}

async function runVariant(v: Variant): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const base: TestSourceSide =
    v.baseSide === "text"
      ? {
          files: [
            { path: A, text: textOf(A_BASE) },
            { path: B, text: textOf(v.bBase) },
          ],
          dropped: [],
        }
      : { files: [{ path: A, text: textOf(A_BASE) }], dropped: [{ path: B, reason: "missing" }] };
  const head: TestSourceSide =
    v.headSide === "text"
      ? {
          files: [
            { path: A, text: textOf(A_HEAD) },
            { path: B, text: textOf(v.bHead) },
          ],
          dropped: [],
        }
      : { files: [{ path: A, text: textOf(A_HEAD) }], dropped: [{ path: B, reason: "too-large" }] };
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: fileDiff(A, A_BASE, A_HEAD) + fileDiff(B, v.bBase, v.bHead) },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [A, B, "src/cart.ts"],
    testSources: { base, head },
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

describe("CORE-426: a file whose base or head index is unknown keeps the diff-line reader", () => {
  it("AC-10: in each of five unknown-index variants of src/b.test.ts both files give TI04 at line 1 and one TEST_INTEGRITY_INDEX_UNAVAILABLE names src/b.test.ts", async () => {
    const results: Record<string, unknown> = {};
    const expected: Record<string, unknown> = {};
    for (const v of variants()) {
      const report = await runVariant(v);
      results[v.name] = {
        ti04: report.testIntegrity.signals
          .filter((s) => String(s.id) === "TI04")
          .map(({ path, line, severity }) => ({ path, line, severity }))
          .sort((x, y) => (x.path < y.path ? -1 : x.path > y.path ? 1 : (x.line ?? 0) - (y.line ?? 0))),
        unavailable: report.messages
          .filter((m) => m.code === "TEST_INTEGRITY_INDEX_UNAVAILABLE")
          .map((m) => m.text.includes(B)),
      };
      expected[v.name] = {
        ti04: [
          { path: A, line: 1, severity: "block" },
          { path: B, line: 1, severity: "block" },
        ],
        unavailable: [true],
      };
    }
    expect(results).toEqual(expected);
  });
});
