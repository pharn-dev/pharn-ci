import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSourceSide } from "../src/testSources.js";
import { FIXTURES } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-426 (ti11-parsed-workflow-2), AC-8, AC-9 and AC-10: TI11 reads the events of a workflow's top-level `on:` in
// both copies, so each of `pull_request` and `pull_request_target` the merge-base copy carries and the HEAD copy does
// not is a removed trigger, in every spelling of `on:`, and no other line that names the event excuses it. check() is
// loaded, and the AC-10 fixtures are read, inside each test body: this file is written before the build.
//
// This repository's own CI runs test integrity in mode block over this file, so every padded line is built at run time
// with repeat(): no source line of this file is long.

const REPO_ROOT = "/home/runner/work/demo/demo";
const LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const CI = ".github/workflows/ci.yml";
const TI11_FIXTURES = `${FIXTURES}test-integrity/TI11`;

const REMOVED_TRIGGER = "The pull_request trigger was removed from a workflow, so it no longer runs on pull requests.";
// The sentence names the event lost (CodeRabbit on PR 368): a head that keeps pull_request and drops pull_request_target.
const REMOVED_TARGET =
  "The pull_request_target trigger was removed from a workflow, so it no longer runs on pull_request_target events.";

/** The five lines after the `on:` part of every AC-9 workflow. */
const JOBS = ["jobs:", "  test:", "    runs-on: ubuntu-latest", "    steps:", "      - run: npx vitest run"];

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

/** The one edit between two texts that differ in one run of lines: their common first and last lines are kept. */
function oneEdit(base: readonly string[], head: readonly string[]): Edit {
  let first = 0;
  while (first < base.length && first < head.length && base[first] === head[first]) first++;
  let last = 0;
  while (
    last < base.length - first &&
    last < head.length - first &&
    base[base.length - 1 - last] === head[head.length - 1 - last]
  ) {
    last++;
  }
  return { start: first + 1, del: base.length - first - last, add: head.slice(first, head.length - last) };
}

/** A modified workflow: its head text and the diff that turns the base text into it. */
function modified(path: string, base: readonly string[], edits: readonly Edit[]): { head: string[]; diff: string } {
  const { head, hunks } = applyEdits(base, edits);
  const lines = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return { head, diff: `${[...lines, ...hunks].join("\n")}\n` };
}

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

/** One side of the test sources holding `files`, each path once, sorted in code-unit order. */
const side = (files: Record<string, string>): TestSourceSide => ({
  files: Object.keys(files)
    .sort()
    .map((path) => ({ path, text: files[path] as string })),
  dropped: [],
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

/** check() in mode block over one modified `ci.yml`, with both copies. */
async function runModified(
  base: readonly string[],
  edits: readonly Edit[],
): Promise<{ report: Report; head: string[] }> {
  const { head, diff } = modified(CI, base, edits);
  const report = await run(diff, side({ [CI]: text(base) }), side({ [CI]: text(head) }), [CI]);
  return { report, head };
}

/** The `.txt` copies under one side of a fixture case, keyed by the workflow path they stand for. */
function readCopies(dir: string): Record<string, string> {
  const copies: Record<string, string> = {};
  if (!existsSync(dir)) return copies;
  for (const raw of readdirSync(dir, { recursive: true, encoding: "utf8" })) {
    const name = raw.split("\\").join("/");
    if (statSync(join(dir, name)).isFile() && name.endsWith(".txt")) {
      copies[name.slice(0, -".txt".length)] = readFileSync(join(dir, name), "utf8");
    }
  }
  return copies;
}

const ti11 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");

describe("CORE-426 TI11 parsed copies: the pull request triggers of the two copies", () => {
  it("AC-8: a removed pull_request key is not excused by an env: key of that name, and a padded flow list is read whole", async () => {
    const mapping = [
      "name: CI",
      "on:",
      "  pull_request:",
      "  push:",
      "jobs:",
      "  test:",
      "    runs-on: ubuntu-latest",
      "    steps:",
      "      - run: npx vitest run",
    ];
    const first = await runModified(mapping, [
      { start: 3, del: 1 },
      { start: 8, del: 0, add: ["    env:", "      pull_request: none"] },
    ]);
    expect(first.head).toEqual([
      ...mapping.slice(0, 2),
      ...mapping.slice(3, 7),
      "    env:",
      "      pull_request: none",
      ...mapping.slice(7),
    ]);
    const flow = [
      "name: CI",
      `on: [push,${" ".repeat(420)}pull_request]`,
      "jobs:",
      "  test:",
      "    runs-on: ubuntu-latest",
      "    steps:",
      "      - run: npx vitest run",
    ];
    const second = await runModified(flow, [{ start: 2, del: 1, add: ["on: [push]"] }]);
    for (const [name, report, line] of [
      ["block mapping with an env: decoy", first.report, 3],
      ["padded flow list", second.report, 2],
    ] as const) {
      const signals = ti11(report);
      expect(signals, name).toHaveLength(1);
      expect(signals[0], name).toMatchObject({ path: CI, line, severity: "block", detail: REMOVED_TRIGGER });
    }
  });

  it("AC-9: each of pull_request and pull_request_target the base names and the head does not is a removed trigger", async () => {
    const cases: Array<{ base: string[]; head: string[]; line: number; detail?: string }> = [
      { base: ["on: [pull_request, pull_request_target]"], head: ["on: [pull_request_target]"], line: 2 },
      {
        base: ["on: [pull_request, pull_request_target]"],
        head: ["on: [pull_request]"],
        line: 2,
        detail: REMOVED_TARGET,
      },
      { base: ["on: pull_request"], head: ["on: pull_request_target"], line: 2 },
      { base: ["on:", "  pull_request:"], head: ["on:", "  pull_request_target:"], line: 3 },
      { base: ["on: [pull_request, pull_request_target]"], head: ["on:", "  pull_request_target:"], line: 2 },
      {
        base: ["on:", "  pull_request:", "  pull_request_target:"],
        head: ["on: [pull_request]"],
        line: 4,
        detail: REMOVED_TARGET,
      },
    ];
    for (const [i, c] of cases.entries()) {
      const base = ["name: CI", ...c.base, ...JOBS];
      const wanted = ["name: CI", ...c.head, ...JOBS];
      const { report, head } = await runModified(base, [oneEdit(base, wanted)]);
      const name = `workflow ${i + 1}: ${c.base.join(" ")} -> ${c.head.join(" ")}`;
      expect(head, name).toEqual(wanted);
      const signals = ti11(report);
      expect(signals, name).toHaveLength(1);
      expect(signals[0], name).toMatchObject({
        path: CI,
        line: c.line,
        severity: "block",
        detail: c.detail ?? REMOVED_TRIGGER,
      });
    }
  });

  it("AC-10: the block-trigger-event-mapping and block-trigger-event-flow fixtures each give one removed trigger", async () => {
    for (const name of ["block-trigger-event-mapping", "block-trigger-event-flow"]) {
      const dir = join(TI11_FIXTURES, name);
      const base = readCopies(join(dir, "base"));
      const head = readCopies(join(dir, "head"));
      const basePaths = Object.keys(base);
      const headPaths = Object.keys(head);
      expect(basePaths, `${name}: one base copy`).toHaveLength(1);
      expect(headPaths, `${name}: one head copy`).toHaveLength(1);
      const path = headPaths[0] as string;
      const baseLines = (base[basePaths[0] as string] as string).split("\n");
      // The line of the base copy that names pull_request (not pull_request_target).
      const line = baseLines.findIndex((l) => /\bpull_request\b(?!_target)/.test(l)) + 1;
      expect(line, `${name}: the base copy names pull_request`).toBeGreaterThan(0);
      const diff = readFileSync(join(dir, "change.diff"), "utf8");
      const report = await run(diff, side(base), side(head), headPaths);
      const signals = ti11(report);
      expect(signals, name).toHaveLength(1);
      expect(signals[0], name).toMatchObject({ path, line, severity: "block", detail: REMOVED_TRIGGER });
    }
  });
});
