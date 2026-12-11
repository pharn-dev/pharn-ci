import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import type { TestSourceDrop, TestSourceSide, TestSources } from "../src/testSources.js";
import { expectValidReport } from "./schema.js";
import { check } from "./text-coverage.js";

// CORE-426 (ti11-parsed-workflow-2): what the parsed copies keep and what an unknown copy sends back to the diff lines.
// The decoy case tells the two readings apart: a block of text under `env:` that holds the removed command excuses the
// removal in the line reading and not in the parsed one.

const CI = ".github/workflows/ci.yml";
const TESTS = ".github/workflows/tests.yml";
const OTHER = ".github/workflows/other.yml";

const REMOVED_STEP = "A step that runs tests was removed from a workflow.";
const REMOVED_TRIGGER = "The pull_request trigger was removed from a workflow, so it no longer runs on pull requests.";

const PLAIN = [
  "name: CI",
  "on:",
  "  pull_request:",
  "jobs:",
  "  test:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - uses: actions/checkout@v4",
  "      - name: Test",
  "        run: npx vitest run",
  "      - name: Lint",
  "        run: npm run lint",
];
const DECOY = ["env:", "  NOTE: |", "    npx vitest run"];
const ANCHOR = ["    env: &shared", "      A: b"];

interface Edit {
  start: number;
  del: number;
  add?: readonly string[];
}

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

function modified(path: string, base: readonly string[], edits: readonly Edit[]): { head: string[]; diff: string } {
  const { head, hunks } = applyEdits(base, edits);
  const lines = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return { head, diff: `${[...lines, ...hunks].join("\n")}\n` };
}

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

const side = (files: Record<string, string>, dropped: TestSourceDrop[] = []): TestSourceSide => ({
  files: Object.keys(files)
    .sort()
    .map((path) => ({ path, text: files[path] as string })),
  dropped,
});

function run(diff: string, sources: TestSources | undefined, repoFiles: string[] = [CI]): Report {
  const report = check({
    version: "0.1.0",
    coverage: { text: "SF:src/cart.ts\nDA:1,1\nend_of_record\n", format: "lcov" },
    diff: { text: diff },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: 80,
    repoFiles: ["src/cart.ts", ...repoFiles],
    testIntegrityMode: { input: "block" },
    ...(sources === undefined ? {} : { testSources: sources }),
  });
  expectValidReport(report);
  return report;
}

const ti11 = (report: Report) => report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");

describe("CORE-426 TI11 parsed copies: outcomes that stay", () => {
  it("gives nothing for a workflow whose two copies are the same", () => {
    const { head, diff } = modified(CI, PLAIN, [{ start: 1, del: 1, add: ["name: Renamed"] }]);
    const report = run(diff, { base: side({ [CI]: text(PLAIN) }), head: side({ [CI]: text(head) }) });
    expect(ti11(report)).toEqual([]);
  });

  it("keeps a test step moved to another job of the same workflow", () => {
    const base = [...PLAIN, "  lint:", "    runs-on: ubuntu-latest", "    steps:", "      - run: npm run lint"];
    const { head, diff } = modified(CI, base, [
      { start: 9, del: 2 },
      { start: 17, del: 0, add: ["      - name: Test", "        run: npx vitest run"] },
    ]);
    const report = run(diff, { base: side({ [CI]: text(base) }), head: side({ [CI]: text(head) }) });
    expect(ti11(report)).toEqual([]);
  });

  it("keeps a test step moved into another changed workflow and blocks one moved into an uncalled reusable one", () => {
    const removed = modified(CI, PLAIN, [{ start: 9, del: 2 }]);
    const moved = [
      "name: Other",
      "on: push",
      "jobs:",
      "  t:",
      "    runs-on: ubuntu-latest",
      "    steps:",
      "      - run: npx vitest run",
    ];
    const target = (path: string, lines: readonly string[]) => {
      const header = [`diff --git a/${path} b/${path}`, "new file mode 100644", "index 0000000..2222222"];
      const body = [`--- /dev/null`, `+++ b/${path}`, `@@ -0,0 +1,${lines.length} @@`, ...lines.map((l) => `+${l}`)];
      return `${[...header, ...body].join("\n")}\n`;
    };
    const kept = run(
      `${removed.diff}${target(OTHER, moved)}`,
      { base: side({ [CI]: text(PLAIN) }), head: side({ [CI]: text(removed.head), [OTHER]: text(moved) }) },
      [CI, OTHER],
    );
    expect(ti11(kept)).toEqual([]);
    const reusable = ["name: Reusable", "on: workflow_call", ...moved.slice(2)];
    const blocked = run(
      `${removed.diff}${target(TESTS, reusable)}`,
      { base: side({ [CI]: text(PLAIN) }), head: side({ [CI]: text(removed.head), [TESTS]: text(reusable) }) },
      [CI, TESTS],
    );
    expect(ti11(blocked)).toHaveLength(1);
    expect(ti11(blocked)[0]).toMatchObject({ path: CI, line: 10, severity: "block", detail: REMOVED_STEP });
  });

  it("gives one binary-workflow finding whatever the sources hold", () => {
    const diff = [
      `diff --git a/${CI} b/${CI}`,
      "index 1111111..2222222 100644",
      `Binary files a/${CI} and b/${CI} differ`,
      "",
    ].join("\n");
    const report = run(diff, { base: side({ [CI]: text(PLAIN) }), head: side({ [CI]: text(PLAIN) }) });
    const signals = ti11(report);
    expect(signals).toHaveLength(1);
    expect(signals[0]).toMatchObject({ path: CI, line: null, severity: "block" });
  });

  it("gives no finding for a pure rename out of the folder whose merge-base copy is unknown", () => {
    const diff = [
      `diff --git a/${CI} b/docs/old-ci.yml`,
      "similarity index 100%",
      `rename from ${CI}`,
      "rename to docs/old-ci.yml",
      "",
    ].join("\n");
    const unknown = run(diff, { base: side({}), head: side({}) }, ["docs/old-ci.yml"]);
    expect(ti11(unknown)).toEqual([]);
    const known = run(diff, { base: side({ [CI]: text(PLAIN) }), head: side({}) }, ["docs/old-ci.yml"]);
    const signals = [...ti11(known)].sort((a, b) => (a.line ?? 0) - (b.line ?? 0));
    expect(signals).toHaveLength(2);
    expect(signals[0]).toMatchObject({ path: "docs/old-ci.yml", line: 3, detail: REMOVED_TRIGGER });
    expect(signals[1]).toMatchObject({ path: "docs/old-ci.yml", line: 10, detail: REMOVED_STEP });
  });
});

describe("CORE-426 TI11 parsed copies: an unknown copy keeps the diff-line reading", () => {
  // The test step is removed and its command is added again as text under env:. Known copies give the removed step;
  // the diff lines excuse it.
  const change = (base: readonly string[], extra: readonly Edit[] = []) =>
    modified(CI, base, [{ start: 4, del: 0, add: DECOY }, { start: 9, del: 2 }, ...extra]);

  const known = () => {
    const { head, diff } = change(PLAIN);
    return { diff, head, base: side({ [CI]: text(PLAIN) }), headSide: side({ [CI]: text(head) }) };
  };

  it("decides the known copies from the parsed steps: the env: text does not excuse the removal", () => {
    const { diff, base, headSide } = known();
    const signals = ti11(run(diff, { base, head: headSide }));
    expect(signals).toHaveLength(1);
    expect(signals[0]).toMatchObject({ path: CI, line: 10, severity: "block", detail: REMOVED_STEP });
  });

  it("reads the diff lines when there are no sources, a side is unavailable, a path is absent or dropped", () => {
    const { diff, base, headSide } = known();
    const reasons: TestSourceDrop["reason"][] = [
      "too-large",
      "over-file-cap",
      "over-total-cap",
      "binary",
      "missing",
      "unsafe-path",
    ];
    const variants: Array<[string, TestSources | undefined]> = [
      ["no sources", undefined],
      ["base unavailable", { base: { unavailable: "x" }, head: headSide }],
      ["head unavailable", { base, head: { unavailable: "x" } }],
      ["base path absent", { base: side({}), head: headSide }],
      ["head path absent", { base, head: side({}) }],
      ...reasons.flatMap(
        (reason): Array<[string, TestSources]> => [
          [`base dropped ${reason}`, { base: side({}, [{ path: CI, reason }]), head: headSide }],
          [`head dropped ${reason}`, { base, head: side({}, [{ path: CI, reason }]) }],
        ],
      ),
    ];
    for (const [name, sources] of variants) expect(ti11(run(diff, sources)), name).toEqual([]);
  });

  it("reads the diff lines when the reader refuses the copy on one side only", () => {
    const withAnchorAtBase = [...PLAIN, ...ANCHOR];
    const atBase = change(withAnchorAtBase, [{ start: 13, del: 2 }]);
    const baseRefused = run(atBase.diff, {
      base: side({ [CI]: text(withAnchorAtBase) }),
      head: side({ [CI]: text(atBase.head) }),
    });
    expect(ti11(baseRefused), "anchor at the merge base").toEqual([]);
    const atHead = change(PLAIN, [{ start: 13, del: 0, add: ANCHOR }]);
    const headRefused = run(atHead.diff, {
      base: side({ [CI]: text(PLAIN) }),
      head: side({ [CI]: text(atHead.head) }),
    });
    expect(ti11(headRefused), "anchor at HEAD").toEqual([]);
  });
});
