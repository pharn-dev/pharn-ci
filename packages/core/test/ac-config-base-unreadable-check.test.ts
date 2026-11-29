import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import type { Report } from "../src/index.js";
import { expectValidReport } from "./schema.js";

// CORE-408 in core: a change that modifies, deletes or renames away the config in use while its copy at the merge base
// could not be read (configSource "unreadable") gets one CONFIG_BASE_UNREADABLE error, whatever the threshold and the
// test-integrity mode, so the verdict is fail. check() (through text-coverage.ts) is loaded inside each test body. The
// new code is not in the MessageCode union while these tests are written, so codes are compared as plain strings.
// Inputs: fixtures/config-at-merge-base/ and fixtures/gate-tamper/.

const FIXTURES = new URL("../../../fixtures/", import.meta.url);
const fixture = (path: string) => readFileSync(new URL(path, FIXTURES), "utf8");
const REPO_ROOT = "/home/runner/work/demo/demo";

const CODE: string = "CONFIG_BASE_UNREADABLE";
const CHANGED: string = "CONFIG_CHANGED_IN_DIFF";
const MODIFIED = "config-at-merge-base/exclude-all/change.diff";
const DELETED = "config-at-merge-base/deleted.diff";
const WORKFLOW = "gate-tamper/workflow-modified.diff";

type Source = "merge-base" | "absent" | "unreadable";
type Mode = "off" | "warn" | "block";

interface Case {
  diff: string;
  configSource?: Source;
  threshold: number | null;
  mode?: Mode;
}

async function run(c: Case): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.12.0",
    coverage: { text: fixture("config-at-merge-base/coverage.info"), format: "lcov" },
    diff: { text: fixture(c.diff) },
    repoRoot: REPO_ROOT,
    threshold: c.threshold,
    repoFiles: fixture("config-at-merge-base/files.txt").trim().split("\n"),
    ...(c.configSource === undefined ? {} : { configSource: c.configSource }),
    ...(c.mode === undefined ? {} : { testIntegrityMode: { input: c.mode } }),
  });
  expectValidReport(report);
  return report;
}

/** The report's messages with the given code, the code read as a plain string. */
const withCode = (report: Report, code: string) => report.messages.filter((m) => (m.code as string) === code);

describe("CORE-408: an unreadable merge-base copy of a changed config is a CONFIG_BASE_UNREADABLE error", () => {
  it("AC-1: a modified and a deleted .pharn/ci.yml with an unreadable base copy, no threshold, mode warn: one error naming the path and fetch-depth: 0, verdict fail, schema-valid", async () => {
    for (const diff of [MODIFIED, DELETED]) {
      const report = await run({ diff, configSource: "unreadable", threshold: null, mode: "warn" });
      // Control: the change touches the config in use, so CONFIG_CHANGED_IN_DIFF already names it, as a warning here.
      expect(
        withCode(report, CHANGED).map((m) => m.level),
        `${diff}: CONFIG_CHANGED_IN_DIFF`,
      ).toEqual(["warn"]);
      const unreadable = withCode(report, CODE);
      expect(unreadable, `${diff}: one ${CODE} message`).toHaveLength(1);
      expect(unreadable[0]?.level, diff).toBe("error");
      expect(unreadable[0]?.text, diff).toContain(".pharn/ci.yml");
      expect(unreadable[0]?.text, diff).toContain("fetch-depth: 0");
      expect(report.verdict, diff).toBe("fail");
    }
  });

  it("AC-2: under every threshold (none, 0, 80) and every mode (off, warn, block) the unreadable base copy is one error and the verdict fail; CONFIG_CHANGED_IN_DIFF keeps its level", async () => {
    for (const threshold of [null, 0, 80]) {
      for (const mode of ["off", "warn", "block"] as const) {
        const label = `threshold ${String(threshold)}, mode ${mode}`;
        const report = await run({ diff: MODIFIED, configSource: "unreadable", threshold, mode });
        // Today's rule for CONFIG_CHANGED_IN_DIFF stays: an error under a threshold or in mode block, a warning otherwise.
        const changedLevel = threshold !== null || mode === "block" ? "error" : "warn";
        expect(
          withCode(report, CHANGED).map((m) => m.level),
          `${label}: CONFIG_CHANGED_IN_DIFF`,
        ).toEqual([changedLevel]);
        expect(
          withCode(report, CODE).map((m) => m.level),
          `${label}: ${CODE}`,
        ).toEqual(["error"]);
        expect(report.verdict, label).toBe("fail");
      }
    }
  });

  it("AC-3: only the unreadable source on a change to the config fires it; merge-base, absent, no source, or a workflow-only change do not", async () => {
    const quiet: [string, Case][] = [
      ["source merge-base", { diff: MODIFIED, configSource: "merge-base", threshold: null, mode: "warn" }],
      ["source absent", { diff: MODIFIED, configSource: "absent", threshold: null, mode: "warn" }],
      ["no source", { diff: MODIFIED, threshold: null, mode: "warn" }],
      ["workflow-only change", { diff: WORKFLOW, configSource: "unreadable", threshold: null, mode: "warn" }],
    ];
    for (const [label, c] of quiet) {
      const report = await run(c);
      expect(withCode(report, CODE), `${label}: no ${CODE}`).toEqual([]);
    }
    const fired = await run({ diff: MODIFIED, configSource: "unreadable", threshold: null, mode: "warn" });
    expect(
      withCode(fired, CODE).map((m) => m.level),
      `source unreadable: one ${CODE} error`,
    ).toEqual(["error"]);
  });
});
