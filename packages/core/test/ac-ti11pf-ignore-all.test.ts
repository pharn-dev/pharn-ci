import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { expectValidReport } from "./schema.js";

// ti11-total-path-filter, AC-1. check() is loaded inside the test body: the tests are written before TI11 judges a
// pull request path filter, so nothing the build adds may run while this file loads. Both copies of the workflow are
// given in full through the test sources, and the diff is built from them (zero-context hunks).

const REPO_ROOT = "/home/runner/work/demo/demo";
const CI = ".github/workflows/ci.yml";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const UNREAD = "could not be read in full";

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

const BASE = [
  "name: CI",
  "on:",
  "  pull_request:",
  "jobs:",
  "  unit-xyz:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - uses: actions/checkout@v4",
  "      - run: pnpm test",
];

/** check() in mode block on the workflow change that inserts `added` before base line 4, both copies in full. */
async function run(added: string[]): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const { head, hunks } = apply(BASE, [{ at: 4, add: added }]);
  const report = check({
    version: "0.1.0",
    coverage: { text: PASSING_LCOV, format: "lcov" },
    diff: { text: modified(CI, hunks) },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [CI, "src/cart.ts"],
    testIntegrityMode: { input: "block" },
    testSources: {
      base: { files: [{ path: CI, text: text(BASE) }], dropped: [] },
      head: { files: [{ path: CI, text: text(head) }], dropped: [] },
    },
  });
  expectValidReport(report);
  return report;
}

describe("TI11: a pull request path filter that ignores every path", () => {
  it("AC-1: paths-ignore ['**'], [\"**/*\"] and a '**/**' item added under pull_request each give one block TI11 at the key line, an error message and a failed verdict", async () => {
    const cases: Array<[string, string[]]> = [
      ["paths-ignore: ['**']", ["    paths-ignore: ['**']"]],
      ['paths-ignore: ["**/*"]', ['    paths-ignore: ["**/*"]']],
      ["paths-ignore: with a '**/**' item", ["    paths-ignore:", "      - '**/**'"]],
    ];
    for (const [label, added] of cases) {
      const report = await run(added);
      const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");
      expect(signals, `${label}: one TI11`).toHaveLength(1);
      const signal = signals[0];
      expect(signal, label).toMatchObject({ severity: "block", path: CI, line: 4 });
      const detail = signal?.detail ?? "";
      expect(detail.length, `${label}: detail length`).toBeLessThanOrEqual(300);
      expect(detail, `${label}: readable`).not.toContain(UNREAD);
      expect(detail, `${label}: no job name`).not.toContain("unit-xyz");
      expect(detail, `${label}: no command`).not.toContain("pnpm test");
      const messages = report.messages.filter((m) => String(m.code) === "TEST_INTEGRITY_TI11");
      expect(messages, `${label}: one message`).toHaveLength(1);
      expect(messages[0]?.level, `${label}: message level`).toBe("error");
      expect(report.verdict, `${label}: verdict`).toBe("fail");
    }
  });
});
