import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { expectValidReport } from "./schema.js";

// ti11-total-path-filter, AC-3. check() is loaded inside the test body: the tests are written before TI11 judges a
// pull request path filter, so nothing the build adds may run while this file loads. Both copies of the workflow are
// given in full through the test sources, and the diff is built from them (zero-context hunks). The byte order mark is
// built at run time, never written literally in this file.

const REPO_ROOT = "/home/runner/work/demo/demo";
const CI = ".github/workflows/ci.yml";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const UNREAD = "could not be read in full";
const BOM = String.fromCharCode(0xfeff);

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

/**
 * check() in mode block on the workflow change that inserts `added` before base line 4, both copies in full; with
 * `bom` both copies start with a byte order mark (the diff touches neither first line).
 */
async function run(added: string[], bom = false): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const base = bom ? [`${BOM}${BASE[0]}`, ...BASE.slice(1)] : BASE;
  const { head, hunks } = apply(base, [{ at: 4, add: added }]);
  const report = check({
    version: "0.1.0",
    coverage: { text: PASSING_LCOV, format: "lcov" },
    diff: { text: modified(CI, hunks) },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [CI, "src/cart.ts"],
    testIntegrityMode: { input: "block" },
    testSources: {
      base: { files: [{ path: CI, text: text(base) }], dropped: [] },
      head: { files: [{ path: CI, text: text(head) }], dropped: [] },
    },
  });
  expectValidReport(report);
  return report;
}

describe("TI11: spellings of a total paths-ignore filter", () => {
  it("AC-3: quoted keys, spaces in brackets, a scalar value, a trailing comma and a byte order mark each give one block TI11 read in full", async () => {
    const cases: Array<[string, string, boolean]> = [
      ["single-quoted key", "    'paths-ignore': ['**']", false],
      ["double-quoted key", "    \"paths-ignore\": ['**']", false],
      ["spaces inside the brackets", "    paths-ignore: [ '**' ]", false],
      ["a scalar value", "    paths-ignore: '**'", false],
      ["a trailing comma", "    paths-ignore: ['docs/**', '**',]", false],
      ["a byte order mark before the HEAD copy", "    paths-ignore: ['**']", true],
    ];
    for (const [label, line, bom] of cases) {
      const report = await run([line], bom);
      const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");
      expect(signals, `${label}: one TI11`).toHaveLength(1);
      expect(signals[0], label).toMatchObject({ severity: "block", path: CI });
      expect(signals[0]?.detail, `${label}: readable`).not.toContain(UNREAD);
    }
  });
});
