import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { measureGrowth } from "./growth.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// CORE-405 (N1.1). check() is loaded inside the test body: the AC test is written before TI09 reads .coveragerc, so
// nothing that depends on it may run while the file loads. The hostile input is generated here, never written to
// fixtures/: a .coveragerc whose [run] source lists N distinct directories, one per line, and whose head drops the
// last one. Each run must report one TI09 saying source narrowed, and the run at 4N entries must take less than 8 times
// the run at N (after a warm-up run of each, measured with measureGrowth from growth.ts on this thread's CPU time):
// linear work gives a ratio near 4, quadratic near 16. There is no wall-clock budget.

const REPO_ROOT = "/home/runner/work/demo/demo";
const PATH = ".coveragerc";
const CAP = 524288;
const N = 2500;

const entry = (i: number) => `    src/d${String(i).padStart(6, "0")}`;

/** The base and head texts at `count` entries, and a `--unified=0` diff that removes the last entry's line. */
function generate(count: number) {
  const entries = Array.from({ length: count }, (_, i) => entry(i));
  const base = `[run]\nsource =\n${entries.join("\n")}\n`;
  const head = `[run]\nsource =\n${entries.slice(0, -1).join("\n")}\n`;
  const removedLine = count + 2;
  const diff = [
    `diff --git a/${PATH} b/${PATH}`,
    "index 1111111..2222222 100644",
    `--- a/${PATH}`,
    `+++ b/${PATH}`,
    `@@ -${removedLine} +${removedLine - 1},0 @@`,
    `-${entries[count - 1]}`,
    "",
  ].join("\n");
  return {
    base,
    head,
    data: {
      version: "0.1.0",
      coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" as const },
      diff: { text: diff },
      repoRoot: REPO_ROOT,
      threshold: null,
      repoFiles: [PATH, "src/cart.ts"],
      testIntegrityMode: { input: "block" as const },
      testSources: {
        base: { files: [{ path: PATH, text: base }], dropped: [] },
        head: { files: [{ path: PATH, text: head }], dropped: [] },
      },
    },
  };
}

describe("TI09: a narrowed coverage.py source list stays linear", () => {
  it("AC-13: dropping the last of N and of 4N source entries in .coveragerc each gives one TI09 saying source narrowed, and the 4N run takes less than 8 times the N run", async () => {
    const { check } = await import("./text-coverage.js");
    const small = generate(N);
    const large = generate(4 * N);
    for (const run of [small, large]) {
      expect(run.base.length, "the base text is under the 524288-character cap").toBeLessThan(CAP);
      expect(run.head.length, "the head text is under the 524288-character cap").toBeLessThan(CAP);
    }

    const narrowed = (report: Report) =>
      report.testIntegrity.signals.filter((s) => String(s.id) === "TI09" && s.detail.includes("source narrowed"));
    for (const [label, run] of [
      ["N", small],
      ["4N", large],
    ] as const) {
      const warm = check(run.data);
      expectValidReport(warm);
      const signals = warm.testIntegrity.signals.filter((s) => String(s.id) === "TI09");
      expect(signals, `${label} entries: exactly one TI09 signal`).toHaveLength(1);
      expect(narrowed(warm), `${label} entries: it says source narrowed`).toHaveLength(1);
    }

    const growth = await measureGrowth(
      () => check(small.data),
      () => check(large.data),
    );
    expect(growth.ratio, `4N vs N: ${growth.detail}`).toBeLessThan(8);
  }, 300_000);
});
