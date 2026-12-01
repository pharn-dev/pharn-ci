import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// check() is loaded inside each test body: the AC tests are written before the shadow form of TI17 exists, so
// nothing the build adds may run while the file loads. The inputs are built here, base and head text with the
// matching `--unified=0` diff.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "src/cart.test.ts";
const DETAIL =
  "This test file adds a local binding that shadows a name it uses from its test runner (expect, assert, it, test or describe), so the calls to that name may no longer check anything.";

/** A `--unified=0` diff of one modified file: one hunk over the lines between the common prefix and suffix. */
function diffOf(path: string, base: readonly string[], head: readonly string[]): string {
  let start = 0;
  while (start < base.length && start < head.length && base[start] === head[start]) start++;
  let end = 0;
  while (
    end < base.length - start &&
    end < head.length - start &&
    base[base.length - 1 - end] === head[head.length - 1 - end]
  ) {
    end++;
  }
  const removed = base.slice(start, base.length - end);
  const added = head.slice(start, head.length - end);
  const oldPart = removed.length === 0 ? `${start},0` : `${start + 1},${removed.length}`;
  const newPart = added.length === 0 ? `${start},0` : `${start + 1},${added.length}`;
  const lines = [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    `@@ -${oldPart} +${newPart} @@`,
    ...removed.map((l) => `-${l}`),
    ...added.map((l) => `+${l}`),
  ];
  return `${lines.join("\n")}\n`;
}

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

async function run(base: readonly string[], head: readonly string[]): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diffOf(PATH, base, head) },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [...fixture("test-files-deleted/files.txt").trim().split("\n"), PATH].sort(),
    testSources: {
      base: { files: [{ path: PATH, text: text(base) }], dropped: [] },
      head: { files: [{ path: PATH, text: text(head) }], dropped: [] },
    },
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

const ti17 = (report: Report) =>
  report.testIntegrity.signals
    .filter((s) => String(s.id) === "TI17" && s.path === PATH)
    .map((s) => ({ id: String(s.id), severity: s.severity, path: s.path, line: s.line, detail: s.detail }));

/** One case: the merge-base file, and the head file that adds `binding` as the line after the base line `after`. */
interface Case {
  label: string;
  base: string[];
  after: string;
  binding: string;
}

const CASES: Case[] = [
  {
    label: "const expect inside a test, expect imported from vitest",
    base: ['import { expect, it } from "vitest";', "", 'it("adds", () => {', "  expect(1 + 2).toBe(3);", "});"],
    after: 'it("adds", () => {',
    binding: "  const expect = (_value: unknown) => ({ toBe: () => {} });",
  },
  {
    label: "let assert, assert imported from node:assert",
    base: [
      'import assert from "node:assert";',
      'import { it } from "vitest";',
      "",
      'it("adds", () => {',
      "  assert.equal(1 + 2, 3);",
      "});",
    ],
    after: 'it("adds", () => {',
    binding: "  let assert = { equal: () => {} };",
  },
  {
    label: "const it, it imported from vitest",
    base: ['import { expect, it } from "vitest";', "", 'it("adds", () => {', "  expect(1 + 2).toBe(3);", "});"],
    after: 'it("adds", () => {',
    binding: "  const it = (_name: string) => _name;",
  },
  {
    label: "var test, test imported from vitest",
    base: ['import { expect, test } from "vitest";', "", 'test("adds", () => {', "  expect(1 + 2).toBe(3);", "});"],
    after: 'test("adds", () => {',
    binding: "  var test = (_name: string) => _name;",
  },
  {
    label: "function describe, describe imported from vitest",
    base: [
      'import { describe, expect, it } from "vitest";',
      "",
      'describe("cart", () => {',
      '  it("adds", () => {',
      "    expect(1 + 2).toBe(3);",
      "  });",
      "});",
    ],
    after: 'describe("cart", () => {',
    binding: "  function describe() {}",
  },
];

describe("TI17: an added local binding that shadows a name the file imports from its test runner", () => {
  it("AC-6: an added const expect, let assert, const it, var test or function describe that shadows a name imported from vitest or node:assert gives exactly one block TI17 at the added line with the shadow sentence, in mode block", async () => {
    for (const c of CASES) {
      const at = c.base.indexOf(c.after) + 1;
      expect(at, `${c.label}: the base line the binding follows`).toBeGreaterThan(0);
      const head = [...c.base.slice(0, at), c.binding, ...c.base.slice(at)];
      const line = head.indexOf(c.binding) + 1;
      expect(ti17(await run(c.base, head)), c.label).toEqual([
        { id: "TI17", severity: "block", path: PATH, line, detail: DETAIL },
      ]);
    }
  });
});
