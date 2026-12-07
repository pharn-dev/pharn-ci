import { describe, expect, it } from "vitest";
import type { Message, Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// text-truncated-tail-scan-3 (F7, CORE-400 follow-up), AC-15: a line that holds only blanks past character 400 marks
// nothing at any length, over the scan bound too, while a marker behind more than 64 KiB of blanks marks its file,
// whether its line comes after a clean long line or before it. check() is loaded inside the test body, so nothing the
// build changes runs while this file loads. threshold is null, so diff coverage adds no error of its own.
//
// This repository's own CI runs test integrity in mode block over this file, so every marker a signal detects is built
// here from parts, and every long line is built at run time with repeat(): no source line of this file is long.

const CODE = "TEST_INTEGRITY_TEXT_TRUNCATED";
const PATH = "src/padded.test.ts";
const FOCUS = ["it", ".on", "ly(", '"runs", () => {});'].join("");
const CLEAN = `${" ".repeat(420)}${'log("runs");'}`;
const BLANKS = " ".repeat(70_000);
const BEHIND_BLANKS = `${BLANKS}${FOCUS}`;

/** A diff that modifies `path` by adding `added` lines after its line 10, in one hunk. */
function modified(path: string, added: string[]): string {
  const head = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...head, `@@ -10,0 +11,${added.length} @@`, ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

async function run(added: string[]): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: null,
    repoFiles: [PATH, "src/app.ts", "src/x.ts"],
    testIntegrityMode: { input: "block" },
    diff: { text: modified(PATH, added) },
  });
  expectValidReport(report);
  return report;
}

const truncated = (report: Report): Message[] => report.messages.filter((m) => m.code === CODE);

// The first check() of a run loads the TypeScript parser, which can take longer than vitest's default 5 seconds.
describe("F7: blank padding past the scan bound", { timeout: 60_000 }, () => {
  it("AC-15: a clean line and 70,000 blanks give no cut message; a focus call behind 70,000 blanks, after or before the clean line, gives one error", async () => {
    expect(BEHIND_BLANKS.indexOf(FOCUS), "the focus call starts past the scan bound").toBeGreaterThan(65_536);

    const blank = await run([CLEAN, BLANKS]);
    expect(truncated(blank), `no ${CODE} for a clean line and a line of blanks`).toEqual([]);

    for (const [label, added] of [
      ["the clean line first", [CLEAN, BEHIND_BLANKS]],
      ["the focus line first", [BEHIND_BLANKS, CLEAN]],
    ] as const) {
      const report = await run([...added]);
      const messages = truncated(report);
      expect(messages, `one ${CODE}: ${label}`).toHaveLength(1);
      expect(messages[0]?.level, label).toBe("error");
      expect(messages[0]?.text, label).toContain(`\`${PATH}\``);
      expect(messages[0]?.text, label).toContain("400 characters");
      expect(report.verdict, label).toBe("fail");
    }
  });
});
