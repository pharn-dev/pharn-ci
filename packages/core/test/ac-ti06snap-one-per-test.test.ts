import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestBlock as Block } from "../src/testIndex/types.js";
import type { TestSourceFile as SourceFile } from "../src/testSources.js";
import { FIXTURES, fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-619 (TI06 snapshot laundering). check(), the test index and the fixture are loaded inside the test body: the AC
// test is written before the fixture exists, so nothing that depends on it may run while the file loads. The fixture is
// written by the build, so the test first checks, through the existing JS/TS test index, that the one changed test
// holds exactly the change the AC describes, and takes its head line from the fixture text.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CASE = "warn-snapshot-two-replaced";

interface Case {
  diff: string;
  base: SourceFile[];
  head: SourceFile[];
}

const byPath = (a: SourceFile, b: SourceFile) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0);

/** The `<logical path>.txt` files under one side of a case, as test-source files sorted by logical path. */
function sideFiles(dir: string): SourceFile[] {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .map((name) => name.split("\\").join("/"))
    .filter((name) => name.endsWith(".txt") && statSync(join(dir, name)).isFile())
    .map((name) => ({ path: name.slice(0, -".txt".length), text: readFileSync(join(dir, name), "utf8") }))
    .sort(byPath);
}

function loadCase(name: string): Case {
  const root = `${FIXTURES}test-integrity/TI06/${name}/`;
  return {
    diff: readFileSync(`${root}change.diff`, "utf8"),
    base: sideFiles(`${root}base`),
    head: sideFiles(`${root}head`),
  };
}

const diffPaths = (diff: string) => [...diff.matchAll(/^\+\+\+ b\/(.+)$/gm)].map((m) => m[1] as string);

async function runBlock(c: Case): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: c.diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [...new Set([...c.head.map((f) => f.path), ...diffPaths(c.diff)])].sort(),
    testSources: { base: { files: c.base, dropped: [] }, head: { files: c.head, dropped: [] } },
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

async function testsOf(file: SourceFile | undefined): Promise<Block[]> {
  if (file === undefined) throw new Error("the fixture file is missing");
  const core = await import("../src/testIndex/indexTestFile.js");
  const result = core.indexTestFile(file.path, file.text);
  if (!result.parsed) throw new Error(`the fixture ${file.path} does not parse: ${JSON.stringify(result)}`);
  return (result.tests ?? []).filter((b) => b.kind === "test");
}

const fullName = (b: Block) => b.path.join(" › ");
const squash = (text: string) => text.replace(/\s+/g, "");
const count = (text: string, part: string) => squash(text).split(squash(part)).length - 1;

/** The one test file the case changes, and the one test of the same full name whose body changed. */
async function changedTest(c: Case): Promise<{ path: string; was: Block; now: Block }> {
  expect(c.head, "one test file at head").toHaveLength(1);
  const path = (c.head[0] as SourceFile).path;
  expect(path).toMatch(/\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/);
  expect(c.diff).toContain(`--- a/${path}`);
  expect(c.diff).toContain(`+++ b/${path}`);
  const base = await testsOf(c.base.find((f) => f.path === path));
  const head = await testsOf(c.head[0]);
  const pairs = head.flatMap((now) => {
    const was = base.filter((b) => fullName(b) === fullName(now));
    return was.length === 1 && (was[0] as Block).bodyHash !== now.bodyHash ? [{ was: was[0] as Block, now }] : [];
  });
  expect(pairs, "exactly one test changes").toHaveLength(1);
  const { was, now } = pairs[0] as { was: Block; now: Block };
  for (const m of ["skip", "todo", "skipIf", "runIf"]) expect(now.modifiers).not.toContain(m);
  return { path, was, now };
}

describe("TI06: several values replaced by snapshots in one test give one finding", () => {
  it("AC-5: toHaveLength(2) and toEqual({ id: 1 }) both replaced by toMatchSnapshot() give exactly one TI06 for that test, not one per replaced assertion", async () => {
    const c = loadCase(CASE);
    const { path, was, now } = await changedTest(c);

    // The Given: two strong assertions at the merge base, each replaced by a toMatchSnapshot() at HEAD.
    expect(count(was.body, "expect(items).toHaveLength(2)")).toBe(1);
    expect(count(was.body, "expect(items[0]).toEqual({ id: 1 })")).toBe(1);
    expect(count(was.body, ".toMatchSnapshot(")).toBe(0);
    expect(count(now.body, ".toHaveLength(")).toBe(0);
    expect(count(now.body, ".toEqual(")).toBe(0);
    expect(count(now.body, "expect(items).toMatchSnapshot()")).toBe(1);
    expect(count(now.body, "expect(items[0]).toMatchSnapshot()")).toBe(1);
    expect(count(now.body, ".toMatchSnapshot()")).toBe(2);

    const report = await runBlock(c);
    const ti06 = report.testIntegrity.signals.filter((s) => String(s.id) === "TI06" && s.path === path);
    expect(ti06, "one TI06 for the test, not one per replaced assertion").toHaveLength(1);
    const signal = ti06[0] as (typeof ti06)[number];
    expect(signal.line).toBe(now.line);
    expect(signal.severity).toBe("warn");
    expect(signal.detail).toBe("The test was weakened: toEqual, toHaveLength → toMatchSnapshot.");
  });
});
