import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { expectValidReport } from "./schema.js";

// ti11-total-path-filter, AC-13. check() is loaded inside the test body: the tests are written before TI11 judges a
// pull request path filter, so nothing the build adds may run while this file loads. No test sources are given, so no
// copy of the workflow is read in full and TI11 judges the added lines alone: an added total glob at any position under
// any key blocks. The hunks carry the parent key as a context line where it is not added. The workflow they edit is
// (the flow-list case has a `branches: [` list under line 4):
//
//   1 name: CI            5 jobs:                         9       - uses: actions/upload-artifact@v4
//   2 on:                 6   unit:                      10         with:
//   3   push:             7     runs-on: ubuntu-latest   11           name: out
//   4   pull_request:     8     steps:                   12       - run: pnpm test

const REPO_ROOT = "/home/runner/work/demo/demo";
const CI = ".github/workflows/ci.yml";
const PASSING_LCOV = "SF:src/cart.ts\nDA:1,1\nend_of_record\n";
const UNREAD = "could not be read in full";

/** One hunk at base line `start` (no earlier change, so the same line in HEAD); `lines` carry their ' ', '-' or '+'. */
function hunk(start: number, lines: readonly string[]): string[] {
  const old = lines.filter((l) => !l.startsWith("+")).length;
  const now = lines.filter((l) => !l.startsWith("-")).length;
  return [`@@ -${old === 0 ? start - 1 : start},${old} +${now === 0 ? start - 1 : start},${now} @@`, ...lines];
}

function modified(path: string, hunkLines: readonly string[]): string {
  const header = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...header, ...hunkLines].join("\n")}\n`;
}

async function run(diff: string): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: PASSING_LCOV, format: "lcov" },
    diff: { text: diff },
    repoRoot: REPO_ROOT,
    threshold: 80,
    repoFiles: [CI, "src/cart.ts"],
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

const CASES: Array<[string, string[]]> = [
  ["branches: ['**'] under pull_request", hunk(4, ["   pull_request:", "+    branches: ['**']"])],
  ["tags: ['**'] under push", hunk(3, ["   push:", "+    tags: ['**']"])],
  [
    "a block list item '**' under an added branches key",
    hunk(4, ["   pull_request:", "+    branches:", "+      - '**'"]),
  ],
  [
    "a line '**', inside a multi-line flow list",
    hunk(4, ["   pull_request:", "     branches: [", "+      '**',", "       'main'", "     ]"]),
  ],
  [
    "pull_request: { paths-ignore: ['**'] }",
    hunk(4, ["-  pull_request:", "+  pull_request: { paths-ignore: ['**'] }"]),
  ],
  [
    "on: { pull_request: { paths: ['src/**', '**/*'] } }",
    hunk(2, ["-on:", "-  push:", "-  pull_request:", "+on: { pull_request: { paths: ['src/**', '**/*'] } }"]),
  ],
  ["path: '**' under with:", hunk(10, ["         with:", "+          path: '**'"])],
  ["run: echo a,**", hunk(12, ["       - run: pnpm test", "+      - run: echo a,**"])],
];

describe("TI11: an added total glob on a workflow that could not be read in full", () => {
  it("AC-13: with no test sources, each added total glob, under any key and in a block list, a multi-line flow list or a flow mapping, gives one block TI11 that says it could not be read in full", async () => {
    for (const [label, lines] of CASES) {
      const report = await run(modified(CI, lines));
      const signals = report.testIntegrity.signals.filter((s) => String(s.id) === "TI11");
      expect(signals, `${label}: one TI11`).toHaveLength(1);
      expect(signals[0], label).toMatchObject({ severity: "block", path: CI });
      expect(signals[0]?.detail, `${label}: unread`).toContain(UNREAD);
    }
  });
});
