import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import type { Report, TestIntegritySignal as Signal } from "../../core/src/report.js";
import { expectValidReport } from "../../core/test/schema.js";

// indexPythonTestSources and check() are loaded inside each test body: the AC tests are written before the row rule
// exists, so nothing the build adds may run while the file loads. Every input is written in this file: the pytest file
// at the merge base and at HEAD, and the unified diff between them, computed here from the two texts. The real
// interpreter runs; with no python3 of 3.8 or newer on PATH the tests fail with that reason, never skip.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = "tests/test_total.py";
const SLOW = 60_000;

/** The python3 on PATH and whether it is 3.8 or newer, decided once while the file loads (no build code runs). */
const PYTHON = (() => {
  const run = spawnSync("python3", ["-c", "import sys; print(sys.version_info >= (3, 8), sys.version.split()[0])"], {
    encoding: "utf8",
    timeout: 10_000,
  });
  const [ok, version] = (run.stdout ?? "").trim().split(" ");
  return { ok: run.status === 0 && ok === "True", version: version ?? "", error: run.error?.message ?? "" };
})();

/** Fails the test, with the reason, when no python3 of 3.8 or newer is on PATH. */
function requirePython(): void {
  if (!PYTHON.ok) {
    throw new Error(
      `this test needs python3 3.8 or newer on PATH and found ${PYTHON.version === "" ? `none (${PYTHON.error || "python3 did not run"})` : `python3 ${PYTHON.version}`}`,
    );
  }
}

/** The lines of a text that ends with a newline, without the empty string after the last one. */
function linesOf(text: string): string[] {
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
}

/** One `diff --git` section for a file modified from `before` to `after`: one hunk over the whole file, with context. */
function fileDiff(path: string, before: string, after: string): string {
  const a = linesOf(before);
  const b = linesOf(after);
  const lcs: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  const at = (i: number, j: number) => (lcs[i] as number[])[j] as number;
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      (lcs[i] as number[])[j] = a[i] === b[j] ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1));
    }
  }
  const body: string[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      body.push(` ${a[i]}`);
      i++;
      j++;
    } else if (i < a.length && (j === b.length || at(i + 1, j) >= at(i, j + 1))) {
      body.push(`-${a[i]}`);
      i++;
    } else {
      body.push(`+${b[j]}`);
      j++;
    }
  }
  return [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    `@@ -1,${a.length} +1,${b.length} @@`,
    ...body,
    "",
  ].join("\n");
}

/** Index both sides of the pytest file with node-io and the real interpreter, then run check() in mode block. */
async function runPython(base: string, head: string): Promise<Report> {
  const io = await import("../src/index.js");
  const sources = {
    base: { files: [{ path: PATH, text: base }], dropped: [] },
    head: { files: [{ path: PATH, text: head }], dropped: [] },
  };
  const pythonTestIndex = await io.indexPythonTestSources(sources);
  expect(pythonTestIndex?.available, "the Python index ran").toBe(true);

  const { check } = await import("../../core/test/text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: "SF:shop.py\nDA:1,1\nend_of_record\n", format: "lcov" },
    diff: { text: fileDiff(PATH, base, head) },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: ["shop.py", PATH],
    testSources: sources,
    pythonTestIndex,
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

const ti02Of = (report: Report): Signal[] => report.testIntegrity.signals.filter((s) => String(s.id) === "TI02");
const ti02MessagesOf = (report: Report) => report.messages.filter((m) => String(m.code) === "TEST_INTEGRITY_TI02");

/** The 1-based line of the `def` of the named test in a pytest file. */
function lineOfDef(text: string, name: string): number {
  const index = linesOf(text).findIndex((line) => line.startsWith(`def ${name}(`));
  if (index < 0) throw new Error(`the pytest file has no def ${name}`);
  return index + 1;
}

const HEADER = ["import pytest", "", "from shop import total", ""];

/** A hand-written pytest test of `total`: [name, input list, expected total]. */
type Hand = readonly [string, string, string];

const ONE_ITEM: Hand = ["test_one_item", "[1]", "1"];
const TWO_ITEMS: Hand = ["test_two_items", "[1, 2]", "3"];
const THREE_ITEMS: Hand = ["test_three_items", "[1, 2, 3]", "6"];

const handTest = ([name, items, expected]: Hand) => [
  "",
  `def ${name}():`,
  `    assert total(${items}) == ${expected}`,
  "",
];
const EMPTY = ["", "def test_empty():", "    assert total([]) == 0", ""];

/** The base file: the hand-written tests, then `test_empty`. */
function baseFile(hand: readonly Hand[]): string {
  return [...HEADER, ...hand.flatMap(handTest), ...EMPTY].join("\n");
}

/**
 * The head file: `above` (module-level lines placed above the test), then `test_total` under the given decorators,
 * whose body is `assert total(items) == expected`, then `test_empty`, which stays.
 */
function headFile(decorators: readonly string[], options: { above?: readonly string[]; params?: string } = {}): string {
  const above = options.above === undefined ? [] : ["", ...options.above, ""];
  return [
    ...HEADER,
    ...above,
    "",
    ...decorators,
    `def test_total(${options.params ?? "items, expected"}):`,
    "    assert total(items) == expected",
    "",
    ...EMPTY,
  ].join("\n");
}

const table = (rows: string) => `@pytest.mark.parametrize("items,expected", ${rows})`;

/** Exactly the removed tests as `block` TI02s at their base lines, and one `error` message. */
function expectBlocked(report: Report, base: string, removed: readonly Hand[]): void {
  const found = ti02Of(report)
    .map((s) => ({ path: s.path, line: s.line, severity: s.severity }))
    .sort((x, y) => (x.line ?? 0) - (y.line ?? 0));
  expect(found).toEqual(
    removed
      .map(([name]) => ({ path: PATH, line: lineOfDef(base, name), severity: "block" }))
      .sort((x, y) => (x.line ?? 0) - (y.line ?? 0)),
  );
  const messages = ti02MessagesOf(report);
  expect(messages, "exactly one TEST_INTEGRITY_TI02 message").toHaveLength(1);
  expect(messages[0]?.level).toBe("error");
}

describe("TI02: a pytest parametrize table with fewer counted rows than the tests it replaces clears none of them", () => {
  it(
    "AC-8: two removed tests and a parametrize table of one row give two block TI02s and totals of 2 removed, 1 added, 0 renamed",
    async () => {
      requirePython();
      const base = baseFile([ONE_ITEM, TWO_ITEMS]);
      const head = headFile([table("[([1], 1)]")]);

      const report = await runPython(base, head);
      expectBlocked(report, base, [ONE_ITEM, TWO_ITEMS]);
      const totals = report.testIntegrity.changes?.totals;
      expect(totals?.removed).toBe(2);
      expect(totals?.added).toBe(1);
      expect(totals?.renamed).toBe(0);
    },
    SLOW,
  );

  it(
    "AC-8: three removed tests and a parametrize table of two rows give three block TI02s",
    async () => {
      requirePython();
      const base = baseFile([ONE_ITEM, TWO_ITEMS, THREE_ITEMS]);
      const head = headFile([table("[([1], 1), ([1, 2], 3)]")]);

      const report = await runPython(base, head);
      expectBlocked(report, base, [ONE_ITEM, TWO_ITEMS, THREE_ITEMS]);
    },
    SLOW,
  );

  it(
    "AC-9: a parametrize table held in the module-level name CASES clears neither removed test",
    async () => {
      requirePython();
      const base = baseFile([ONE_ITEM, TWO_ITEMS]);
      const head = headFile([table("CASES")], { above: ["CASES = [([1], 1), ([1, 2], 3)]"] });

      const report = await runPython(base, head);
      expectBlocked(report, base, [ONE_ITEM, TWO_ITEMS]);
    },
    SLOW,
  );

  it(
    "AC-9: a parametrize table given as the call make_cases() clears neither removed test",
    async () => {
      requirePython();
      const base = baseFile([ONE_ITEM, TWO_ITEMS]);
      const head = headFile([table("make_cases()")], {
        above: ["def make_cases():", "    return [([1], 1), ([1, 2], 3)]"],
      });

      const report = await runPython(base, head);
      expectBlocked(report, base, [ONE_ITEM, TWO_ITEMS]);
    },
    SLOW,
  );

  it(
    "AC-9: a parametrize table with a starred element [*CASES, ([1, 2], 3)] clears neither removed test",
    async () => {
      requirePython();
      const base = baseFile([ONE_ITEM, TWO_ITEMS]);
      const head = headFile([table("[*CASES, ([1, 2], 3)]")], { above: ["CASES = [([1], 1)]"] });

      const report = await runPython(base, head);
      expectBlocked(report, base, [ONE_ITEM, TWO_ITEMS]);
    },
    SLOW,
  );

  it(
    "AC-9: two stacked parametrize decorators, the second table the name SCALES, clear neither removed test",
    async () => {
      requirePython();
      const base = baseFile([ONE_ITEM, TWO_ITEMS]);
      const head = headFile([table("[([1], 1), ([1, 2], 3)]"), '@pytest.mark.parametrize("scale", SCALES)'], {
        above: ["SCALES = [1, 10]"],
        params: "items, expected, scale",
      });

      const report = await runPython(base, head);
      expectBlocked(report, base, [ONE_ITEM, TWO_ITEMS]);
    },
    SLOW,
  );

  it(
    "AC-10: a second row pytest.param marked pytest.mark.skip is not counted, so neither removed test is cleared",
    async () => {
      requirePython();
      const base = baseFile([ONE_ITEM, TWO_ITEMS]);
      const head = headFile([table("[([1], 1), pytest.param([1, 2], 3, marks=pytest.mark.skip)]")]);

      const report = await runPython(base, head);
      expectBlocked(report, base, [ONE_ITEM, TWO_ITEMS]);
    },
    SLOW,
  );

  it(
    "AC-10: a second row pytest.param marked pytest.mark.skipif(True) is not counted, so neither removed test is cleared",
    async () => {
      requirePython();
      const base = baseFile([ONE_ITEM, TWO_ITEMS]);
      const head = headFile([
        table('[([1], 1), pytest.param([1, 2], 3, marks=pytest.mark.skipif(True, reason="never"))]'),
      ]);

      const report = await runPython(base, head);
      expectBlocked(report, base, [ONE_ITEM, TWO_ITEMS]);
    },
    SLOW,
  );

  it(
    "AC-10: a second row pytest.param whose marks list holds pytest.mark.xfail is not counted, so neither removed test is cleared",
    async () => {
      requirePython();
      const base = baseFile([ONE_ITEM, TWO_ITEMS]);
      const head = headFile([table('[([1], 1), pytest.param([1, 2], 3, marks=[pytest.mark.xfail(reason="later")])]')]);

      const report = await runPython(base, head);
      expectBlocked(report, base, [ONE_ITEM, TWO_ITEMS]);
    },
    SLOW,
  );
});
