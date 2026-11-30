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
const CASE = "warn-snapshot-to-equal";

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
  expect(path).toMatch(/\.(ts|tsx|mts|cts)$/);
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

describe("TI06: a concrete expected value replaced by toMatchSnapshot() is a weakened test", () => {
  it("AC-1: toEqual(42) replaced by toMatchSnapshot() gives exactly one warn TI06 at the head path and line, whose detail names both matchers and holds neither the test name nor 42", async () => {
    const c = loadCase(CASE);
    const { path, was, now } = await changedTest(c);

    // The Given: toEqual(42) at the merge base, toMatchSnapshot() in its place at HEAD, nothing else changed.
    expect(count(was.body, ".toEqual(42)")).toBe(1);
    expect(count(was.body, ".toMatchSnapshot()")).toBe(0);
    expect(count(now.body, ".toEqual(42)")).toBe(0);
    expect(count(now.body, ".toMatchSnapshot()")).toBe(1);
    expect(count(was.body, "expect(total(cart))")).toBe(1);
    expect(count(now.body, "expect(total(cart))")).toBe(1);
    expect(squash(was.body).replace(".toEqual(42)", ".toMatchSnapshot()"), "nothing else in the test changed").toBe(
      squash(now.body),
    );

    const report = await runBlock(c);
    const ti06 = report.testIntegrity.signals.filter((s) => String(s.id) === "TI06" && s.path === path);
    expect(ti06, "exactly one TI06 for the file").toHaveLength(1);
    const signal = ti06[0] as (typeof ti06)[number];
    expect(signal.severity).toBe("warn");
    expect(signal.path).toBe(path);
    expect(signal.line).toBe(now.line);
    expect(signal.detail).toBe("The test was weakened: toEqual → toMatchSnapshot.");
    expect(signal.detail).not.toContain(now.name);
    expect(signal.detail).not.toContain("42");
  });
});
