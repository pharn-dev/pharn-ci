import { describe, expect, it } from "vitest";
import type { Report } from "../src/report.js";
import { measureGrowth } from "./growth.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// text-truncated-tail-scan-3 (F7, CORE-400 follow-up), AC-10: the scan of the part of a long added line past character
// 400 stays linear in the line's length. Each of the 40 lines is a run of near misses of markers, none of them a
// marker, so nothing is marked and the whole line is read. The time is measured with measureGrowth, on this thread's
// CPU clock, with no wall-clock budget. check() is loaded inside the test body, so nothing the build changes runs
// while this file loads. threshold is null.
//
// This repository's own CI runs test integrity in mode block over this file, so every near miss is built here from
// parts, and every long line is built at run time with repeat(): no source line of this file is long.

const CODE = "TEST_INTEGRITY_TEXT_TRUNCATED";
const PATH = "src/big.test.ts";
const LINES = 40;
/** `it.onl process.exi istanbul ignor` and one space: near misses of a focus, an exit call and a coverage hint. */
const FRAGMENT = `${["it", ".onl"].join("")} ${["proc", "ess.exi"].join("")} ${["istan", "bul ignor"].join("")} `;

/** One line of the fragment repeated up to `length` characters. */
const lineOf = (length: number): string => FRAGMENT.repeat(Math.ceil(length / FRAGMENT.length)).slice(0, length);

/** A diff that adds LINES lines of `length` characters to PATH after its line 10. */
function diffOf(length: number): string {
  const line = lineOf(length);
  const head = [`diff --git a/${PATH} b/${PATH}`, "index 1111111..2222222 100644", `--- a/${PATH}`, `+++ b/${PATH}`];
  const added = Array.from({ length: LINES }, () => `+${line}`);
  return `${[...head, `@@ -10,0 +11,${LINES} @@`, ...added].join("\n")}\n`;
}

describe("F7: the tail scan stays linear", () => {
  it("AC-10: 40 lines of near misses at 15,000 and 60,000 characters give no cut message, and the larger run grows less than 8 times", async () => {
    const { check } = await import("./text-coverage.js");
    const inputFor = (length: number) => ({
      version: "0.1.0",
      coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" as const },
      repoRoot: "/home/runner/work/demo/demo",
      threshold: null,
      repoFiles: [PATH, "src/app.ts", "src/x.ts"],
      testIntegrityMode: { input: "block" as const },
      diff: { text: diffOf(length) },
    });
    expect(lineOf(15_000)).toHaveLength(15_000);
    expect(lineOf(60_000)).toHaveLength(60_000);
    const small = inputFor(15_000);
    const large = inputFor(60_000);
    // The warm-up runs, whose results are checked: neither input marks the file.
    for (const input of [small, large]) {
      const report: Report = check(input);
      expectValidReport(report);
      expect(report.messages.filter((m) => m.code === CODE)).toEqual([]);
    }
    const growth = await measureGrowth(
      () => check(small),
      () => check(large),
    );
    expect(growth.ratio, `60,000 vs 15,000 characters: ${growth.detail}`).toBeLessThan(8);
  }, 300_000);
});
