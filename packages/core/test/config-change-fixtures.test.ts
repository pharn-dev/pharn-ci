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

  it("a node-version bump and a report flag on the test command are a note; a guarded edit or a test-job edit stays a warning", () => {
    for (const name of ["w-node-24", "w-coverage"]) {
      const report = workflowEdit(name);
      expect(levelOf(report), name).toBe("info");
      expect(report.verdict, name).toBe("pass");
    }
    for (const name of [
      "w-threshold-10",
      "w-contents-write",
      "w-push-trigger",
      "w-coverage-exclude",
      "w-coverage-overwrite",
      "w-checkout-ref",
      "w-setup-owner",
    ]) {
      expect(levelOf(workflowEdit("w-node-24")), `control beside ${name}`).toBe("info");
      const report = workflowEdit(name);
      expect(levelOf(report), name).toBe("warn");
      expect(report.verdict, name).toBe("warn");
    }
  });
});

/** check() over a change that edits only the workflow from `base` to `head` (text, one contiguous block). */
function workflowTextEdit(base: string, head: string): Report {
  return run({
    diff: { text: oneHunkDiff(CI, base, head) },
    testIntegrityMode: { input: "warn" },
    testSources: sources(base, head),
  });
}

describe("in a job that runs tests, only a setup action's with: values or ref may change (CORE-415, PR 337)", () => {
  const W = read("workflow/w.yml");
  const swap = (from: string, to: string) => {
    expect(W.split(from), from).toHaveLength(2);
    return W.replace(from, to);
  };
  const withRef = swap(
    "      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4",
    [
      "      - uses: actions/checkout@v4",
      "        with:",
      "          ref: refs/heads/main",
      "      - uses: actions/setup-node@v4",
    ].join("\n"),
  );

  it("the setup action's ref is a note", () => {
    const report = workflowTextEdit(W, swap("actions/setup-node@v4", "actions/setup-node@v5"));
    expect(levelOf(report)).toBe("info");
    expect(report.verdict).toBe("pass");
  });

  it("another setup action, a renamed with: key, an env: line, a removed setup step or a changed checkout ref stays a warning", () => {
    const edits: [string, string, string][] = [
      ["setup-node → setup-python", W, swap("actions/setup-node@v4", "actions/setup-python@v4")],
      ["node-version → node-version-file", W, swap("node-version: 22", "node-version-file: .nvmrc")],
      [
        "env: added to the setup step",
        W,
        swap(
          "        with:\n          node-version: 22\n",
          "        env:\n          A: b\n        with:\n          node-version: 22\n",
        ),
      ],
      [
        "setup step removed",
        W,
        swap("      - uses: actions/setup-node@v4\n        with:\n          node-version: 22\n", ""),
      ],
      ["checkout ref changed", withRef, withRef.replace("ref: refs/heads/main", "ref: refs/heads/other")],
    ];
    for (const [label, base, head] of edits) {
      expect(
        levelOf(workflowTextEdit(W, swap("node-version: 22", "node-version: 24"))),
        `control beside ${label}`,
      ).toBe("info");
      const report = workflowTextEdit(base, head);
      expect(levelOf(report), label).toBe("warn");
      expect(report.verdict, label).toBe("warn");
    }
  });
});
