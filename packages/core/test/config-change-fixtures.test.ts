import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSources } from "../src/testSources.js";
import { expectValidReport } from "./schema.js";
import { check, type TextCheckInput } from "./text-coverage.js";

// CORE-415: the level of CONFIG_CHANGED_IN_DIFF for the fixture edits of fixtures/config-changed-info, through check().
// Each edit is one contiguous block against its base file, so the diff of a pair is one hunk with no context lines, in
// git's `--unified=0` form (what the CLI and the Action ask git for).

const ROOT = new URL("../../../fixtures/config-changed-info/", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");
const REPO_ROOT = "/home/runner/work/demo/demo";
const CONFIG = ".pharn/ci.yml";
const CI = ".github/workflows/ci.yml";
const CODE = "CONFIG_CHANGED_IN_DIFF";
const PACKAGE_JSON = `${JSON.stringify({ name: "demo", private: true, scripts: { test: "vitest run" } }, null, 2)}\n`;

const lines = (text: string) => text.replace(/\n$/, "").split("\n");

/** The diff of a file modified in place from `base` to `head`, which differ in one contiguous block. */
function oneHunkDiff(path: string, base: string, head: string): string {
  const a = lines(base);
  const b = lines(head);
  let prefix = 0;
  while (prefix < a.length && prefix < b.length && a[prefix] === b[prefix]) prefix++;
  let suffix = 0;
  while (
    suffix < a.length - prefix &&
    suffix < b.length - prefix &&
    a[a.length - 1 - suffix] === b[b.length - 1 - suffix]
  ) {
    suffix++;
  }
  const removed = a.slice(prefix, a.length - suffix);
  const added = b.slice(prefix, b.length - suffix);
  const range = (start: number, count: number) => (count === 1 ? `${start}` : `${start},${count}`);
  const oldStart = removed.length === 0 ? prefix : prefix + 1;
  const newStart = added.length === 0 ? prefix : prefix + 1;
  return `${[
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    `@@ -${range(oldStart, removed.length)} +${range(newStart, added.length)} @@`,
    ...removed.map((line) => `-${line}`),
    ...added.map((line) => `+${line}`),
  ].join("\n")}\n`;
}

const sources = (base: string, head: string): TestSources => ({
  base: {
    files: [
      { path: "package.json", text: PACKAGE_JSON },
      { path: CI, text: base },
    ],
    dropped: [],
  },
  head: {
    files: [
      { path: "package.json", text: PACKAGE_JSON },
      { path: CI, text: head },
    ],
    dropped: [],
  },
});

function run(extra: Partial<TextCheckInput> & { diff: TextCheckInput["diff"] }): Report {
  const input: TextCheckInput = {
    version: "0.12.0",
    coverage: { text: read("coverage.info"), format: "lcov" },
    repoRoot: REPO_ROOT,
    threshold: null,
    repoFiles: read("files.txt").trim().split("\n"),
    ...extra,
  };
  const report = check(input);
  expectValidReport(report);
  return report;
}

/** check() over a change that edits only the config from `config/base.yml` to `config/<name>.yml`. */
function configEdit(name: string): Report {
  const base = read("config/base.yml");
  const head = read(`config/${name}.yml`);
  return run({
    diff: { text: oneHunkDiff(CONFIG, base, head) },
    threshold: 80,
    exclude: ["src/generated/**", "src/legacy/**"],
    testIntegrityMode: { config: "warn" },
    configSource: "merge-base",
    configCopies: { base, head },
  });
}

/** check() over a change that edits only the workflow from `workflow/w.yml` to `workflow/<name>.yml`. */
function workflowEdit(name: string): Report {
  const base = read("workflow/w.yml");
  const head = read(`workflow/${name}.yml`);
  return run({
    diff: { text: oneHunkDiff(CI, base, head) },
    testIntegrityMode: { input: "warn" },
    testSources: sources(base, head),
  });
}

const levelOf = (report: Report): string | undefined => {
  const messages = report.messages.filter((m) => String(m.code) === CODE);
  expect(messages, `one ${CODE}`).toHaveLength(1);
  return messages[0]?.level;
};

describe("CONFIG_CHANGED_IN_DIFF level for the fixture edits (CORE-415)", () => {
  it("a raised threshold, a removed exclusion and a stricter mode are a note; a lowered threshold stays a warning", () => {
    for (const name of ["threshold-raised", "exclusion-removed", "mode-block"]) {
      const report = configEdit(name);
      expect(levelOf(report), name).toBe("info");
      expect(report.verdict, name).toBe("pass");
    }
    expect(levelOf(configEdit("threshold-raised")), "control").toBe("info");
    const lowered = configEdit("threshold-lowered");
    expect(levelOf(lowered), "threshold-lowered").toBe("warn");
    expect(lowered.verdict).toBe("warn");
  });

  it("a node-version bump and a report flag on the test command are a note; a guarded edit stays a warning", () => {
    for (const name of ["w-node-24", "w-coverage"]) {
      const report = workflowEdit(name);
      expect(levelOf(report), name).toBe("info");
      expect(report.verdict, name).toBe("pass");
    }
    for (const name of ["w-threshold-10", "w-contents-write", "w-push-trigger", "w-coverage-exclude"]) {
      expect(levelOf(workflowEdit("w-node-24")), `control beside ${name}`).toBe("info");
      const report = workflowEdit(name);
      expect(levelOf(report), name).toBe("warn");
      expect(report.verdict, name).toBe("warn");
    }
  });
});
