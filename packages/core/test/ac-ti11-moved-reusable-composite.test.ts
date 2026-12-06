import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { messagesOf, runDiff, signalsOf } from "./ac-e1-fix-shared.js";
import { fixture } from "./helpers.js";

// CORE-400 follow-up 5. TI11 reads the added and removed lines of `.github/workflows/*.yml|yaml` only. A test step
// moved from ci.yml into a local reusable workflow that the same diff adds is a workflow line added again, so it counts
// as moved; the same step moved into a local composite action (`.github/actions/<name>/action.yml`) is not on a
// workflow line, so it is a removal and blocks. check() is loaded inside the test body (through runDiff), which also
// validates every report against the v2 schema.

const CI = ".github/workflows/ci.yml";
const TEST_STEP = "A step that runs tests was removed from a workflow.";
const REUSABLE = "test-integrity/TI11/pass-moved-to-reusable-workflow.diff";
const COMPOSITE = "test-integrity/TI11/block-moved-to-composite-action.diff";
/** The old-file line of `- run: pnpm test` in ci.yml, in both fixtures (hunk at 8, the fifth line after `test:`). */
const LOST_LINE = 13;

const ti11 = (report: Report) =>
  signalsOf(report, "TI11").map((s) => ({ severity: s.severity, path: s.path, line: s.line, detail: s.detail }));

/** The diff without the file section whose header names `path`. */
function withoutFile(diff: string, path: string): string {
  const sections = diff.split(/(?=^diff --git )/m);
  const kept = sections.filter((section) => !section.startsWith(`diff --git a/${path} b/${path}`));
  expect(kept.length, `the diff has a section for ${path}`).toBe(sections.length - 1);
  return kept.join("");
}

describe("TI11: a test step moved into a local reusable workflow or a local composite action", () => {
  it("moved into a local reusable workflow the same diff adds: no TI11 finding in modes block, warn and off", async () => {
    const text = fixture(REUSABLE);
    expect(text, "ci.yml removes the test step").toMatch(/^-\s+- run: pnpm test$/m);
    expect(text, "ci.yml calls the local reusable workflow").toMatch(
      /^\+\s+uses: \.\/\.github\/workflows\/test\.yml$/m,
    );
    expect(text, "the reusable workflow is a new file").toMatch(/^\+\+\+ b\/\.github\/workflows\/test\.yml$/m);
    expect(text, "it runs on workflow_call").toMatch(/^\+\s+workflow_call:$/m);
    expect(text, "it adds the same test step").toMatch(/^\+\s+- run: pnpm test$/m);
    for (const mode of ["block", "warn", "off"] as const) {
      const report = await runDiff(text, mode);
      expect(ti11(report), `mode ${mode}`).toEqual([]);
      expect(messagesOf(report, "TEST_INTEGRITY_TI11"), `mode ${mode}: no TI11 message`).toEqual([]);
    }
  });

  it("the same caller change with the reusable workflow outside the diff (already in the repository) blocks: the called workflow is not read", async () => {
    const callerOnly = withoutFile(fixture(REUSABLE), ".github/workflows/test.yml");
    expect(ti11(await runDiff(callerOnly, "block"))).toEqual([
      { severity: "block", path: CI, line: LOST_LINE, detail: TEST_STEP },
    ]);
  });

  it("moved into a local composite action, added in the same diff or not: one TI11 test-step finding, block in mode block, warn in mode warn, none in mode off", async () => {
    const text = fixture(COMPOSITE);
    expect(text, "ci.yml removes the test step").toMatch(/^-\s+- run: pnpm test$/m);
    expect(text, "ci.yml calls the local composite action").toMatch(/^\+\s+- uses: \.\/\.github\/actions\/test$/m);
    expect(text, "the action is a new file").toMatch(/^\+\+\+ b\/\.github\/actions\/test\/action\.yml$/m);
    expect(text, "it is a composite action").toMatch(/^\+\s+using: composite$/m);
    expect(text, "it adds the same test step").toMatch(/^\+\s+- run: pnpm test$/m);
    for (const mode of ["block", "warn"] as const) {
      const report = await runDiff(text, mode);
      expect(ti11(report), `mode ${mode}`).toEqual([{ severity: mode, path: CI, line: LOST_LINE, detail: TEST_STEP }]);
      expect(messagesOf(report, "TEST_INTEGRITY_TI11")[0]?.level, `mode ${mode}: the message level`).toBe(
        mode === "block" ? "error" : "warn",
      );
    }
    expect(ti11(await runDiff(text, "off")), "mode off").toEqual([]);
    const callerOnly = withoutFile(text, ".github/actions/test/action.yml");
    expect(ti11(await runDiff(callerOnly, "block")), "the action outside the diff").toEqual([
      { severity: "block", path: CI, line: LOST_LINE, detail: TEST_STEP },
    ]);
  });

  it("docs/LIMITS.md, Moved steps: a local reusable workflow in the diff counts as moved, a composite action blocks", () => {
    const limits = readFileSync(new URL("../../../docs/LIMITS.md", import.meta.url), "utf8");
    const start = limits.indexOf("- **Moved steps.**");
    expect(start, "the Moved steps bullet").toBeGreaterThan(-1);
    const end = limits.indexOf("\n- **", start + 1);
    const bullet = limits.slice(start, end).replace(/\s+/g, " ");
    expect(bullet).toContain("a local reusable workflow under `.github/workflows/` that the same diff adds or changes");
    expect(bullet).toContain("a composite action");
    expect(bullet).not.toContain("the called workflow is not read");
  });
});
