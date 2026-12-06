import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type Labelled, labelledAssertions } from "../src/signals/matcherStrength.js";
import { detectTI06 } from "../src/signals/ti06.js";
import { indexTestFile } from "../src/testIndex/indexTestFile.js";
import type { TestBlock } from "../src/testIndex/types.js";
import type { TestSourceFile as SourceFile } from "../src/testSources.js";
import { FIXTURES, fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import { check } from "./text-coverage.js";

// CORE-619: a strong matcher replaced by a snapshot matcher is a weakened test (TI06). The AC tests pin the warn cases
// one by one; this file runs the must-not-trigger cases, the weak-plus-snapshot case that pins the merged and sorted
// gained list, and the label rules of the matcher table.

const REPO_ROOT = "/home/runner/work/demo/demo";
const MODES = ["block", "warn"] as const;

const PASS_CASES = [
  "pass-snapshot-throw-bare",
  "pass-snapshot-inline-valued",
  "pass-snapshot-beside",
  "pass-snapshot-from-truthy",
  "pass-snapshot-kept",
  "pass-snapshot-strong-dropped",
  "pass-snapshot-added-test",
] as const;

function sideFiles(dir: string): SourceFile[] {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .map((name) => name.split("\\").join("/"))
    .filter((name) => name.endsWith(".txt") && statSync(join(dir, name)).isFile())
    .map((name) => ({ path: name.slice(0, -".txt".length), text: readFileSync(join(dir, name), "utf8") }))
    .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

function run(name: string, mode: (typeof MODES)[number]) {
  const root = `${FIXTURES}test-integrity/TI06/${name}/`;
  const diff = readFileSync(`${root}change.diff`, "utf8");
  const base = sideFiles(`${root}base`);
  const head = sideFiles(`${root}head`);
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: head.map((f) => f.path).sort(),
    testSources: { base: { files: base, dropped: [] }, head: { files: head, dropped: [] } },
    testIntegrityMode: { input: mode },
  });
  expectValidReport(report);
  return { report, head };
}

/** The tests of a one-file snippet, as the JS/TS index reads them. */
function blocks(text: string): TestBlock[] {
  const result = indexTestFile("src/a.test.ts", text);
  if (!result.parsed) throw new Error("the snippet does not parse");
  return result.tests.filter((b) => b.kind === "test");
}

const labelsOf = (assertions: string): Labelled[] => {
  const [block] = blocks(`it("t", () => {\n${assertions}\n});\n`);
  return labelledAssertions(block as TestBlock, "js");
};

describe("TI06: a strong matcher replaced by a snapshot matcher, the must-not-trigger cases", () => {
  for (const name of PASS_CASES) {
    for (const mode of MODES) {
      it(`${name} gives no TI06 in mode ${mode}`, () => {
        const { report } = run(name, mode);
        expect(report.testIntegrity.signals.filter((s) => String(s.id) === "TI06")).toEqual([]);
      });
    }
  }
});

describe("TI06: the gained labels are the weak and the snapshot labels in one sorted list", () => {
  for (const mode of MODES) {
    it(`warn-snapshot-with-weak gives one TI06 with the merged list in mode ${mode}`, () => {
      const { report, head } = run("warn-snapshot-with-weak", mode);
      const ti06 = report.testIntegrity.signals.filter((s) => String(s.id) === "TI06");
      expect(ti06).toHaveLength(1);
      const signal = ti06[0] as (typeof ti06)[number];
      expect(signal.path).toBe("src/cart.test.ts");
      const [test] = blocks((head[0] as SourceFile).text).filter((b) => b.name === "totals and checks out");
      expect((test as TestBlock).line).toBe(signal.line);
      expect(signal.detail).toBe("The test was weakened: toEqual, toThrow(error) → toMatchSnapshot, toThrow().");
    });
  }
});

describe("labelledAssertions: the snapshot label", () => {
  it("labels toMatchSnapshot with a hint and toThrowErrorMatchingSnapshot as snapshot", () => {
    expect(labelsOf('expect(a).toMatchSnapshot("hint");')).toEqual([
      { strength: "snapshot", label: "toMatchSnapshot" },
    ]);
    expect(labelsOf("expect(() => f()).toThrowErrorMatchingSnapshot();")).toEqual([
      { strength: "snapshot", label: "toThrowErrorMatchingSnapshot" },
    ]);
  });

  it("labels toMatchInlineSnapshot() with no argument as snapshot and one with a value as neutral", () => {
    expect(labelsOf("expect(a).toMatchInlineSnapshot();")).toEqual([
      { strength: "snapshot", label: "toMatchInlineSnapshot" },
    ]);
    expect(labelsOf("expect(a).toMatchInlineSnapshot(`x`);")).toEqual([]);
  });

  it("leaves an inline snapshot of property matchers neutral (an accepted miss)", () => {
    expect(labelsOf("expect(a).toMatchInlineSnapshot({ id: expect.any(Number) });")).toEqual([]);
  });

  it("leaves a negated snapshot matcher neutral", () => {
    expect(labelsOf("expect(a).not.toMatchSnapshot();")).toEqual([]);
  });

  it("gives one TI06 for a strong matcher replaced by toMatchSnapshot('hint')", () => {
    const [base] = blocks('it("t", () => {\n  expect(a).toEqual(1);\n});\n');
    const [head] = blocks('it("t", () => {\n  expect(a).toMatchSnapshot("hint");\n});\n');
    const found = detectTI06(
      {
        pairs: [
          { basePath: "src/a.test.ts", headPath: "src/a.test.ts", base: base as TestBlock, head: head as TestBlock },
        ],
      },
      "block",
    );
    expect(found).toHaveLength(1);
    expect((found[0] as (typeof found)[number]).detail).toBe("The test was weakened: toEqual → toMatchSnapshot.");
  });
});
