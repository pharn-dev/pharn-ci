import { describe, expect, it } from "vitest";
import type { Message, Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// text-truncated-tail-scan-3 (F7, CORE-400 follow-up), AC-3: a marker that starts before character 400 and ends after
// it marks its file, while a plain call at the same place marks nothing. check() is loaded inside the test body, so
// nothing the build changes runs while this file loads. threshold is null, so diff coverage adds no error of its own.
//
// This repository's own CI runs test integrity in mode block over this file, so every marker a signal detects is built
// here from parts, and every long line is built at run time with repeat(): no source line of this file is long.

const CODE = "TEST_INTEGRITY_TEXT_TRUNCATED";
const PATH = "src/focus.test.ts";
const PAD = " ".repeat(397);
const CONTROL = 'log("runs", () => {});';
const FOCUS = ["it", ".on", "ly(", '"runs", () => {});'].join("");

/** A diff that modifies `path` by adding `added` lines after its line 10. */
function modified(path: string, added: string[]): string {
  const head = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...head, `@@ -10,0 +11,${added.length} @@`, ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

async function run(diff: string): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: null,
    repoFiles: [PATH, "src/app.ts", "src/x.ts"],
    testIntegrityMode: { input: "block" },
    diff: { text: diff },
  });
  expectValidReport(report);
  return report;
}

const truncated = (report: Report): Message[] => report.messages.filter((m) => m.code === CODE);

// The first check() of a run loads the TypeScript parser, which can take longer than vitest's default 5 seconds.
describe("F7: a marker across character 400 marks its file", { timeout: 60_000 }, () => {
  it("AC-3: a focus call that starts at character 398 and crosses 400 gives one error; a plain call there gives none", async () => {
    const plain = `${PAD}${CONTROL}`;
    expect(plain.length).toBeGreaterThan(400);
    const control = await run(modified(PATH, [plain]));
    expect(truncated(control), `no ${CODE} for the plain call`).toEqual([]);

    const line = `${PAD}${FOCUS}`;
    expect(line.indexOf(FOCUS), "the marker starts at index 397").toBe(397);
    expect(line.length).toBeGreaterThan(400);
    const report = await run(modified(PATH, [line]));
    const messages = truncated(report);
    expect(messages, `one ${CODE}`).toHaveLength(1);
    expect(messages[0]?.level).toBe("error");
    expect(messages[0]?.text).toContain(`\`${PATH}\``);
    expect(report.verdict).toBe("fail");
  });
});
