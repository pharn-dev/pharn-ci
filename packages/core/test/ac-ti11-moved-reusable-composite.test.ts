import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseUnifiedDiff } from "../src/diff/unified.js";
import type { Report } from "../src/report.js";
import { keepSignalFileText } from "../src/signals/signalFiles.js";
import { detectTI11 } from "../src/signals/ti11.js";
import type { TestSources } from "../src/testSources.js";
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

  // CORE-400 follow-up 5b: a step moved into a local reusable workflow counts only when a readable job calls it.
  const UNCALLED = "test-integrity/TI11/block-moved-to-uncalled-reusable.diff";
  const CALLED_ELSEWHERE = "test-integrity/TI11/pass-moved-to-reusable-called-elsewhere.diff";
  const TEST_YML = ".github/workflows/test.yml";
  const REUSABLE_HEAD = [
    "name: Test",
    "on:",
    "  workflow_call:",
    "jobs:",
    "  unit:",
    "    runs-on: ubuntu-latest",
    "    steps:",
    "      - uses: actions/checkout@v4",
    "      - run: pnpm install --frozen-lockfile",
    "      - run: pnpm test",
  ];
  /** The added-file section of `path` with `lines`. */
  const addedFile = (path: string, lines: readonly string[]) =>
    [
      `diff --git a/${path} b/${path}`,
      "new file mode 100644",
      "--- /dev/null",
      `+++ b/${path}`,
      `@@ -0,0 +1,${lines.length} @@`,
      ...lines.map((line) => `+${line}`),
      "",
    ].join("\n");
  /** ci.yml loses `- run: pnpm test` at old line 13, with no line added. */
  const CI_REMOVES = [
    `diff --git a/${CI} b/${CI}`,
    `--- a/${CI}`,
    `+++ b/${CI}`,
    "@@ -12,2 +12,1 @@ jobs:",
    "       - run: pnpm install --frozen-lockfile",
    "-      - run: pnpm test",
    "",
  ].join("\n");
  const BLOCKED = [{ id: "TI11", severity: "block", path: CI, line: LOST_LINE, detail: TEST_STEP }];
  const direct = (text: string, sources?: TestSources) =>
    detectTI11(parseUnifiedDiff(text, { keepText: keepSignalFileText() }), "block", sources);
  const headSources = (files: Record<string, readonly string[]>): TestSources => ({
    base: { files: [], dropped: [] },
    head: { files: Object.entries(files).map(([path, lines]) => ({ path, text: lines.join("\n") })), dropped: [] },
  });

  it("5b: moved into a local reusable workflow that no job calls: one TI11 test-step finding, block in mode block, warn in mode warn, none in mode off", async () => {
    const text = fixture(UNCALLED);
    expect(text, "ci.yml removes the test step").toMatch(/^-\s+- run: pnpm test$/m);
    expect(text, "nothing calls the reusable workflow").not.toMatch(/uses: \.\/\.github\/workflows\//);
    expect(text, "it runs on workflow_call").toMatch(/^\+\s+workflow_call:$/m);
    expect(text, "it adds the same test step").toMatch(/^\+\s+- run: pnpm test$/m);
    for (const mode of ["block", "warn"] as const) {
      const report = await runDiff(text, mode);
      expect(ti11(report), `mode ${mode}`).toEqual([{ severity: mode, path: CI, line: LOST_LINE, detail: TEST_STEP }]);
      expect(messagesOf(report, "TEST_INTEGRITY_TI11")[0]?.level, `mode ${mode}: the message level`).toBe(
        mode === "block" ? "error" : "warn",
      );
    }
    expect(ti11(await runDiff(text, "off")), "mode off").toEqual([]);
  });

  it("5b: moved into a local reusable workflow that another changed workflow calls on an added line: no TI11 finding", async () => {
    const text = fixture(CALLED_ELSEWHERE);
    expect(text, "pr.yml adds the call").toMatch(/^\+\s+uses: \.\/\.github\/workflows\/test\.yml$/m);
    const ciSection = text.split(/(?=^diff --git )/m)[0] ?? "";
    expect(ciSection, "ci.yml calls nothing").not.toMatch(/uses: \.\/\.github\/workflows\//);
    for (const mode of ["block", "warn", "off"] as const) {
      const report = await runDiff(text, mode);
      expect(ti11(report), `mode ${mode}`).toEqual([]);
      expect(messagesOf(report, "TEST_INTEGRITY_TI11"), `mode ${mode}: no TI11 message`).toEqual([]);
    }
  });

  it("5b: a caller in the head copy of a changed workflow counts; with no copy, or a call from the reusable workflow itself, the move blocks", () => {
    const prEdit = [
      "diff --git a/.github/workflows/pr.yml b/.github/workflows/pr.yml",
      "--- a/.github/workflows/pr.yml",
      "+++ b/.github/workflows/pr.yml",
      "@@ -1 +1 @@",
      "-name: PR",
      "+name: Pull request",
      "",
    ].join("\n");
    const text = CI_REMOVES + prEdit + addedFile(TEST_YML, REUSABLE_HEAD);
    const prHead = [
      "name: Pull request",
      "on: pull_request",
      "jobs:",
      "  tests:",
      "    uses: './.github/workflows/test.yml'",
    ];
    expect(direct(text, headSources({ ".github/workflows/pr.yml": prHead })), "caller in a head copy").toEqual([]);
    expect(direct(text), "no sources").toEqual(BLOCKED);
    expect(direct(text, headSources({})), "pr.yml not held").toEqual(BLOCKED);
    const selfCall = [...REUSABLE_HEAD, "  again:", `    uses: ./${TEST_YML}`];
    expect(direct(CI_REMOVES + addedFile(TEST_YML, selfCall)), "a call from itself").toEqual(BLOCKED);
  });

  /** A workflow file with the given `on:` lines and one test step. */
  const reusableWith = (on: readonly string[]) => [
    "name: Test",
    ...on,
    "jobs:",
    "  unit:",
    "    runs-on: ubuntu-latest",
    "    steps:",
    "      - run: pnpm test",
  ];

  it("5b: a workflow that runs on its own events keeps today's behaviour; the trigger is read from the top-level on: only", () => {
    for (const on of [
      ["on: pull_request"],
      ["on: [push, workflow_call]"],
      ["on:", "  workflow_call:", "  pull_request:"],
    ]) {
      const lines = reusableWith(on);
      expect(direct(CI_REMOVES + addedFile(TEST_YML, lines)), on.join(" / ")).toEqual([]);
    }
    for (const on of [["on: workflow_call"], ["on: [workflow_call]"], ["'on':", "  - workflow_call"]]) {
      const lines = reusableWith(on);
      expect(direct(CI_REMOVES + addedFile(TEST_YML, lines)), on.join(" / ")).toEqual(BLOCKED);
    }
    const pushInput = [
      "on:",
      "  workflow_call:",
      "    inputs:",
      "      push:",
      "        type: boolean",
      "jobs:",
      "  unit:",
      "    runs-on: ubuntu-latest",
      "    steps:",
      "      - run: pnpm test",
      "      - uses: docker/build-push-action@v6",
      "        with:",
      "          push: true",
    ];
    expect(direct(CI_REMOVES + addedFile(TEST_YML, pushInput)), "push as an input and a step input").toEqual(BLOCKED);
  });

  it("5b: a .yaml reusable workflow called as .yaml counts, and a step moved within an uncalled reusable workflow is nothing", () => {
    const yaml = ".github/workflows/test.yaml";
    const caller = [
      "diff --git a/.github/workflows/pr.yml b/.github/workflows/pr.yml",
      "--- a/.github/workflows/pr.yml",
      "+++ b/.github/workflows/pr.yml",
      "@@ -5,0 +6,2 @@ jobs:",
      "+  tests:",
      `+    uses: "./${yaml}"`,
      "",
    ].join("\n");
    expect(direct(CI_REMOVES + caller + addedFile(yaml, REUSABLE_HEAD)), ".yaml called").toEqual([]);
    expect(direct(CI_REMOVES + addedFile(yaml, REUSABLE_HEAD)), ".yaml uncalled").toEqual(BLOCKED);
    const within = [
      `diff --git a/${TEST_YML} b/${TEST_YML}`,
      `--- a/${TEST_YML}`,
      `+++ b/${TEST_YML}`,
      "@@ -9,2 +9,2 @@",
      "-      - run: pnpm install --frozen-lockfile",
      "-      - run: pnpm test",
      "+      - run: pnpm test",
      "+      - run: pnpm install --frozen-lockfile",
      "",
    ].join("\n");
    expect(direct(within, headSources({ [TEST_YML]: REUSABLE_HEAD })), "reordered within itself").toEqual([]);
  });

  it("5b: the head copy decides whether a modified workflow is reusable; with no copy its added lines decide", () => {
    const modified = [
      `diff --git a/${TEST_YML} b/${TEST_YML}`,
      `--- a/${TEST_YML}`,
      `+++ b/${TEST_YML}`,
      "@@ -9,0 +10 @@",
      "+      - run: pnpm test",
      "",
    ].join("\n");
    const held = headSources({ [TEST_YML]: REUSABLE_HEAD });
    expect(direct(CI_REMOVES + modified, held), "head copy held").toEqual(BLOCKED);
    expect(direct(CI_REMOVES + modified), "no head copy").toEqual([]);
  });

  it("5b: docs/LIMITS.md, Moved steps: a reusable workflow counts only when a readable job calls it", () => {
    const limits = readFileSync(new URL("../../../docs/LIMITS.md", import.meta.url), "utf8");
    const start = limits.indexOf("- **Moved steps.**");
    const bullet = limits.slice(start, limits.indexOf("\n- **", start + 1)).replace(/\s+/g, " ");
    expect(bullet).toContain("counts only when a job calls it (`uses: ./.github/workflows/test.yml`)");
    expect(bullet).toContain(
      "in a workflow TI11 can read: an added line of the diff, or the head copy of a changed workflow",
    );
    expect(bullet).toContain("that no readable job calls, the step is a removal and blocks");
    expect(bullet).toContain("known false block, which the accept label clears");
    expect(bullet).toContain("its added lines decide whether it is one");
    expect(bullet).not.toContain("whether a job calls it");
  });

  // PR 316 review: flow mappings, folded values, and a `uses:` key that is no job call.
  const prChange = [
    "diff --git a/.github/workflows/pr.yml b/.github/workflows/pr.yml",
    "--- a/.github/workflows/pr.yml",
    "+++ b/.github/workflows/pr.yml",
    "@@ -1 +1 @@",
    "-name: PR",
    "+name: Pull request",
    "",
  ].join("\n");
  const movedWithPr = CI_REMOVES + prChange + addedFile(TEST_YML, REUSABLE_HEAD);
  const withPrHead = (jobs: readonly string[]) =>
    direct(
      movedWithPr,
      headSources({ ".github/workflows/pr.yml": ["name: Pull request", "on: pull_request", ...jobs] }),
    );

  it("5b: an on: written as a flow mapping is read by its keys", () => {
    expect(direct(CI_REMOVES + addedFile(TEST_YML, reusableWith(["on: {workflow_call: {}}"]))), "mapping").toEqual(
      BLOCKED,
    );
    const quoted = reusableWith(["on: { 'workflow_call': { inputs: { push: { type: boolean } } } }"]);
    expect(direct(CI_REMOVES + addedFile(TEST_YML, quoted)), "a nested push is no event").toEqual(BLOCKED);
    const own = reusableWith(["on: {push: {branches: [main]}, workflow_call: {}}"]);
    expect(direct(CI_REMOVES + addedFile(TEST_YML, own)), "push beside workflow_call").toEqual([]);
  });

  it("5b: a job call written as a flow mapping or with a folded value counts", () => {
    expect(withPrHead(["jobs:", "  tests: { uses: ./.github/workflows/test.yml, secrets: inherit }"]), "flow").toEqual(
      [],
    );
    expect(withPrHead(["jobs:", "  tests:", "    uses: >-", "      ./.github/workflows/test.yml"]), "folded").toEqual(
      [],
    );
  });

  it("5b: a uses: key that is no job call does not count: under env or with, in a run block, a step, or outside jobs", () => {
    const notCalls: Array<[string, string[]]> = [
      [
        "job env",
        ["jobs:", "  tests:", "    runs-on: ubuntu-latest", "    env:", "      uses: ./.github/workflows/test.yml"],
      ],
      ["env mapping", ["jobs:", "  tests:", "    env: { uses: ./.github/workflows/test.yml }"]],
      [
        "run block",
        ["jobs:", "  tests:", "    steps:", "      - run: |", "          uses: ./.github/workflows/test.yml"],
      ],
      ["step", ["jobs:", "  tests:", "    steps:", "      - uses: ./.github/workflows/test.yml"]],
      [
        "top-level env",
        ["env:", "  uses: ./.github/workflows/test.yml", "jobs:", "  tests:", "    runs-on: ubuntu-latest"],
      ],
    ];
    for (const [label, jobs] of notCalls) expect(withPrHead(jobs), label).toEqual(BLOCKED);
  });

  it("5b: with no head copy of a modified caller, only a uses: key indented four spaces counts", () => {
    const callerLines = (lines: readonly string[]) =>
      [
        "diff --git a/.github/workflows/pr.yml b/.github/workflows/pr.yml",
        "--- a/.github/workflows/pr.yml",
        "+++ b/.github/workflows/pr.yml",
        `@@ -5,0 +6,${lines.length} @@`,
        ...lines.map((line) => `+${line}`),
        "",
      ].join("\n");
    const moved = (lines: readonly string[]) =>
      direct(CI_REMOVES + callerLines(lines) + addedFile(TEST_YML, REUSABLE_HEAD));
    expect(moved(["  tests:", "    uses: ./.github/workflows/test.yml"]), "a job key").toEqual([]);
    expect(moved(["      env:", "        uses: ./.github/workflows/test.yml"]), "deeper").toEqual(BLOCKED);
    expect(moved(["      - uses: ./.github/workflows/test.yml"]), "a step").toEqual(BLOCKED);
  });

  it("5b: docs/LIMITS.md and THREAT-MODEL residual 14 say how a call is read", () => {
    const limits = readFileSync(new URL("../../../docs/LIMITS.md", import.meta.url), "utf8");
    const start = limits.indexOf("- **Moved steps.**");
    const bullet = limits.slice(start, limits.indexOf("\n- **", start + 1)).replace(/\s+/g, " ");
    expect(bullet).toContain(
      "a job's own `uses:` key or its flow mapping, read from the `jobs:` of a copy TI11 holds whole",
    );
    expect(bullet).toContain("only a `uses:` key indented four spaces counts");
    const threat = readFileSync(new URL("../../../docs/THREAT-MODEL.md", import.meta.url), "utf8").replace(/\s+/g, " ");
    expect(threat).toContain("when TI11 recognizes the destination as a reusable workflow");
    expect(threat).toContain("a modified workflow whose head copy is not held and whose `on:` the diff does not show");
  });
});
