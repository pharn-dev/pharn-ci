import { describe, expect, it } from "vitest";
import type { DiffFile } from "../src/diff/unified.js";
import type { StaleInstructionSources } from "../src/index.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import { type TextCheckInput as CheckInput, check } from "./text-coverage.js";

// CORE-627 gate review, nit 4: `npm run x --if-present` exits 0 when there is no `x` script, so it names no missing
// script, in an instruction file or in a command hook of an agent settings file. Only npm is exempted, and only when
// the flag comes before any `--` (after `--` npm passes it to the script); pnpm passes a flag after the script name to
// the script, so `pnpm run x --if-present` still fails without the script and is still reported. A flag before the
// script name already stopped the check. Every report is validated against schema/report.v2.json.

const SETTINGS = ".claude/settings.json";
const AGENTS = "AGENTS.md";
const REPO_FILES = [SETTINGS, AGENTS, "Makefile", "package.json", "src/index.ts"];

const modified = (path: string): DiffFile => ({ path, oldPath: path, status: "modified", addedLines: [1] });
const touched = { parsed: [modified("src/index.ts"), modified(SETTINGS), modified(AGENTS)] };

function input(sources: StaleInstructionSources): CheckInput {
  return {
    version: "0.7.0",
    coverage: { text: "SF:src/index.ts\nDA:1,1\nend_of_record\n", format: "lcov" },
    diff: touched,
    threshold: null,
    repoFiles: REPO_FILES,
    staleInstructionSources: sources,
  };
}

function sources(files: { settings?: string; agents?: string }): StaleInstructionSources {
  return {
    instructions: { files: files.agents === undefined ? [] : [{ path: AGENTS, text: files.agents }], dropped: [] },
    settings: { files: files.settings === undefined ? [] : [{ path: SETTINGS, text: files.settings }], dropped: [] },
    packageJson: { head: fixture("stale-hooks/package.json.txt") },
    makefile: { head: fixture("stale-hooks/Makefile.txt") },
  };
}

const listed = (report: ReturnType<typeof check>) =>
  (report.setupHealth?.stale ?? []).map((f) => `${f.id} ${f.kind} ${f.path}:${f.line} ${f.token}`);

const hook = (command: string) =>
  JSON.stringify({ hooks: { PostToolUse: [{ hooks: [{ type: "command", command }] }] } }, null, 2);

describe("npm run x --if-present names no missing script (CORE-627)", () => {
  it("must trigger: a hook running `npm run tsc` with no tsc script gives SI01", () => {
    const report = check(input(sources({ settings: hook("npm run tsc") })));
    expectValidReport(report);
    expect(listed(report)).toEqual([`SI01 command ${SETTINGS}:8 npm run tsc`]);
  });

  it("must not trigger: a hook running `npm run tsc --if-present` with no tsc script gives nothing", () => {
    const report = check(input(sources({ settings: hook("npm run tsc --if-present") })));
    expectValidReport(report);
    expect(report.setupHealth?.stale ?? []).toEqual([]);
    expect(report.messages.filter((m) => m.code.startsWith("SETUP_STALE_"))).toEqual([]);
  });

  it("in hooks: every --if-present form before `--` is skipped; after `--`, `=false` and pnpm are still reported", () => {
    const report = check(input(sources({ settings: fixture("stale-hooks/settings-npm-if-present.json.txt") })));
    expectValidReport(report);
    expect(listed(report)).toEqual([
      `SI01 command ${SETTINGS}:11 npm run tsc`,
      `SI01 command ${SETTINGS}:12 npm run tsc`,
      `SI01 command ${SETTINGS}:13 pnpm run typecheck`,
    ]);
  });

  it("in instruction files: `npm run tsc --if-present` gives nothing and `npm run tsc -- --if-present` gives SI01", () => {
    const report = check(input(sources({ agents: fixture("stale-hooks/agents-npm-if-present.md.txt") })));
    expectValidReport(report);
    expect(listed(report)).toEqual([`SI01 command ${AGENTS}:7 npm run tsc`]);
  });
});
