import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { expectValidReport } from "./schema.js";

// ti11-total-path-filter, AC-10. check() is loaded inside the test body: the tests are written before TI11 judges a
// pull request path filter, so nothing the build adds may run while this file loads. Each workflow holds one shape the
// filter reader cannot follow, both copies are given in full, and the diff adds a total filter or a total glob under
// `pull_request:`. The tab, the lone CR and U+0085, U+2028 and U+2029 are built at run time, never written literally.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CI = ".github/workflows/ci.yml";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const UNREAD = "could not be read in full";
const TAB = String.fromCharCode(0x09);
const CR = String.fromCharCode(0x0d);
const NEL = String.fromCharCode(0x85);
const LS = String.fromCharCode(0x2028);
const PS = String.fromCharCode(0x2029);
const FILTER = "    paths-ignore: ['**']";

type Edit = { at: number; remove?: number; add?: string[] };

/** The HEAD lines and the zero-context hunks of `edits` (in base order; `at` is the 1-based base line) over `base`. */
function apply(base: readonly string[], edits: readonly Edit[]): { head: string[]; hunks: string[] } {
  const head: string[] = [];
  const hunks: string[] = [];
  let next = 1;
  let offset = 0;
  for (const { at, remove = 0, add = [] } of edits) {
    while (next < at) head.push(base[next++ - 1] as string);
    const removed = base.slice(at - 1, at - 1 + remove);
    const start = at + offset;
    const oldPart = remove === 0 ? `${at - 1},0` : `${at},${remove}`;
    const newPart = add.length === 0 ? `${start - 1},0` : `${start},${add.length}`;
    hunks.push(`@@ -${oldPart} +${newPart} @@`, ...removed.map((l) => `-${l}`), ...add.map((l) => `+${l}`));
    head.push(...add);
    next = at + remove;
    offset += add.length - remove;
  }
  while (next <= base.length) head.push(base[next++ - 1] as string);
  return { head, hunks };
}

function modified(path: string, hunks: readonly string[]): string {
  const header = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...header, ...hunks].join("\n")}\n`;
}

const text = (lines: readonly string[]) => `${lines.join("\n")}\n`;

type Parts = { on?: string[]; job?: string[]; steps?: string[]; tail?: string[] };

/** A workflow that runs `pnpm test`, with extra lines under `on:` (before `pull_request:`), the job, its steps, and after. */
function workflow(parts: Parts = {}): string[] {
  return [
    "name: CI",
    "on:",
    ...(parts.on ?? []),
    "  pull_request:",
    "jobs:",
    "  unit:",
    "    runs-on: ubuntu-latest",
    ...(parts.job ?? []),
    "    steps:",
    "      - uses: actions/checkout@v4",
    "      - run: pnpm test",
    ...(parts.steps ?? []),
    ...(parts.tail ?? []),
  ];
}

/** The 1-based line of `pull_request:` in a copy. */
const triggerLine = (lines: readonly string[]) => lines.findIndex((l) => l.trim() === "pull_request:") + 1;

type Shape = { label: string; base: string[]; edit?: (trigger: number) => Edit };

const addFilter = (trigger: number): Edit => ({ at: trigger + 1, add: [FILTER] });

const rootList = (() => {
  const [, ...rest] = workflow();
  return ["- name: CI", ...rest.map((l) => `  ${l}`)];
})();

const SHAPES: Shape[] = [
  { label: "tab indentation", base: workflow({ steps: [`${TAB}      - run: echo tab`] }) },
  { label: "an anchor", base: workflow({ job: ["    env: &defaults", "      FOO: bar"] }) },
  { label: "an alias", base: workflow({ job: ["    env: *defaults"] }) },
  { label: "a merge key", base: workflow({ job: ["    env:", "      <<: { FOO: bar }"] }) },
  { label: "a YAML tag", base: workflow({ job: ["    env:", "      FOO: !!str bar"] }) },
  { label: "a second document", base: workflow({ tail: ["---", "name: second"] }) },
  {
    label: "a root that is not a block mapping",
    base: rootList,
    edit: (trigger) => ({ at: trigger + 1, add: ["      paths-ignore: ['**']"] }),
  },
  { label: "a lone CR", base: workflow({ steps: [`      - run: echo a${CR}echo b`] }) },
  { label: "U+0085", base: workflow({ steps: [`      - run: echo a${NEL}b`] }) },
  { label: "U+2028", base: workflow({ steps: [`      - run: echo a${LS}b`] }) },
  { label: "U+2029", base: workflow({ steps: [`      - run: echo a${PS}b`] }) },
  { label: "a double-quoted key holding an escape", base: workflow({ job: ["    env:", '      "FOO\\tBAR": baz'] }) },
  {
    label: "a flow mapping under on: across lines",
    base: workflow({ on: ["  push: {", "    branches: [main]", "  }"] }),
  },
  {
    label: "a flow list under on: across lines",
    base: workflow({ on: ["  push:", "    branches: [", "      main", "    ]"] }),
  },
  {
    label: "? paths-ignore",
    base: workflow(),
    edit: (trigger) => ({ at: trigger + 1, add: ["    ? paths-ignore", "    : ['**']"] }),
  },
  {
    label: "paths-ignore: ** unquoted",
    base: workflow(),
    edit: (trigger) => ({ at: trigger + 1, add: ["    paths-ignore: **"] }),
  },
  {
    label: "pull_request: { paths-ignore: ['**'] }",
    base: workflow(),
    edit: (trigger) => ({ at: trigger, remove: 1, add: ["  pull_request: { paths-ignore: ['**'] }"] }),
  },
];

async function run(shape: Shape): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const { head, hunks } = apply(shape.base, [(shape.edit ?? addFilter)(triggerLine(shape.base))]);
  const report = check({
    version: "0.1.0",
    coverage: { text: PASSING_LCOV, format: "lcov" },
    diff: { text: modified(CI, hunks) },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [CI, "src/cart.ts"],
    testIntegrityMode: { input: "block" },
    testSources: {
      base: { files: [{ path: CI, text: text(shape.base) }], dropped: [] },
      head: { files: [{ path: CI, text: text(head) }], dropped: [] },
    },
  });
  expectValidReport(report);
  return report;
}

describe("TI11: a workflow the filter reader cannot follow fails closed on the added lines", () => {
  it("AC-10: each shape the reader cannot follow, with a total filter or glob added under pull_request, gives one block TI11 that says the workflow could not be read in full and a message naming it", async () => {
    for (const shape of SHAPES) {
      const report = await run(shape);
      const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");
      expect(signals, `${shape.label}: one TI11`).toHaveLength(1);
      expect(signals[0], shape.label).toMatchObject({ severity: "block", path: CI });
      expect(signals[0]?.detail, `${shape.label}: unread`).toContain(UNREAD);
      const messages = report.messages.filter((m) => String(m.code) === "TEST_INTEGRITY_TI11");
      expect(messages, `${shape.label}: one message`).toHaveLength(1);
      expect(messages[0]?.text, `${shape.label}: the message names the workflow`).toContain(CI);
    }
  });
});
