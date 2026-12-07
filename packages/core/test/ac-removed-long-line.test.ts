import { describe, expect, it } from "vitest";
import type { Message, Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import type { TextCheckInput } from "./text-coverage.js";

// CORE-603. check() is loaded inside each test body: these tests are written before the build counts only added lines
// for the 400-character line cut, so nothing the build changes may run while the file loads. threshold is null, so
// diff coverage adds no error of its own and the verdict follows from the cut message alone. No .gitattributes text is
// passed.
//
// Every long line is built at run time with repeat(): no source line of this file is long.

const CODE = "TEST_INTEGRITY_TEXT_TRUNCATED";
const PATH = "packages/core/src/report.ts";

/** A 594-character message line, non-whitespace up to its end. */
const REMOVED = `      "${"m".repeat(585)}",`;
/** The three short lines that replace it. */
const REPLACEMENT = [`      "${"m".repeat(200)}" +`, `      "${"m".repeat(200)}" +`, `      "${"m".repeat(185)}",`];
/**
 * An added line of 600 characters with ink past character 400 and a token there (F7: a long added line of a source file
 * marks it only when its tail holds a token): a V8 ignore-next block comment of 20 characters, built from parts, at index
 * 580, past the 400 characters TI13 reads.
 */
const LONG = `${"a=1;".repeat(145)}${["/* v8 ", "ignore ", "next */"].join("")}`;

/** A diff of PATH whose hunk at line 10 removes `removed` and adds `added`. */
function changed(removed: string[], added: string[]): string {
  const head = [`diff --git a/${PATH} b/${PATH}`, "index 1111111..2222222 100644", `--- a/${PATH}`, `+++ b/${PATH}`];
  const range = `@@ -10,${removed.length} +${removed.length === 0 ? 11 : 10},${added.length} @@`;
  return `${[...head, range, ...removed.map((l) => `-${l}`), ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

async function run(diff: string): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const input: TextCheckInput = {
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: null,
    repoFiles: [PATH, "src/app.ts", "src/x.ts"],
    testIntegrityMode: { input: "block" },
    diff: { text: diff },
  };
  const report = check(input);
  expectValidReport(report);
  return report;
}

const truncated = (report: Report): Message[] => report.messages.filter((m) => m.code === CODE);

// The first check() of a run loads the TypeScript parser, which can take longer than vitest's default 5 seconds.
describe("CORE-603: a long line only on the removed side does not cut the file", { timeout: 60_000 }, () => {
  it("AC-7: removing a 594-character line gives no cut message; adding a 600-character line gives an error and a fail", async () => {
    // The Given: the removed line is 594 characters with non-whitespace past character 400; its replacements are short.
    expect(REMOVED).toHaveLength(594);
    expect(REMOVED.slice(400).trim().length).toBeGreaterThan(0);
    expect(REPLACEMENT.every((l) => l.length < 400)).toBe(true);
    expect(LONG).toHaveLength(600);

    const split = await run(changed([REMOVED], REPLACEMENT));
    expect(truncated(split), `no ${CODE} when the long line is only removed`).toEqual([]);
    expect(split.verdict, "verdict when the long line is only removed").not.toBe("fail");

    const grown = await run(changed([], [LONG]));
    const errors = truncated(grown).filter((m) => m.level === "error" && m.text.includes(`\`${PATH}\``));
    expect(errors.length, `an error ${CODE} names ${PATH}`).toBeGreaterThan(0);
    expect(grown.verdict, "verdict when a long line is added").toBe("fail");
  });
});
