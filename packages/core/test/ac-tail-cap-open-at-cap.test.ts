import { describe, expect, it } from "vitest";
import type { Message, Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// text-truncated-tail-scan-3 (F7, CORE-400 follow-up), AC-5: a token in the first 400 characters whose reader is still
// reading at character 400 marks the file: a quoted key still open at the cap, a call whose closing bracket is past
// it, and a comparison whose second operand is past it behind blanks. The control lines hold no token at the same
// places. check() is loaded inside the test body, so nothing the build changes runs while this file loads. threshold
// is null, so diff coverage adds no error of its own.
//
// This repository's own CI runs test integrity in mode block over this file, so every marker a signal detects is built
// here from parts, and every long line is built at run time with repeat(): no source line of this file is long.

const CODE = "TEST_INTEGRITY_TEXT_TRUNCATED";
const GAP = " ".repeat(400);

/** For each file, the control line and the marker line of AC-5. */
const CASES: [string, string, string][] = [
  [
    "src/self.test.ts",
    `${" ".repeat(375)}${'store(m["a-b"]).put(m["a-b"]);'}`,
    `${" ".repeat(373)}${["exp", 'ect(m["a-b"]).to', 'Be(m["a-b"]);'].join("")}`,
  ],
  ["tests/test_helper.py", `    result = helper(${GAP}total)`, `    ${["ass", "ert helper("].join("")}${GAP}total)`],
  ["tests/test_self.py", `    result = total +${GAP}total`, `    ${["ass", "ert total =", "="].join("")}${GAP}total`],
];

/** Where the cap falls in the lines of the first pair: the end of the first 400 characters, and the tail. */
const KEY_SPLIT: Record<string, { head: string; tail: string }> = {
  "src/self.test.ts": { head: 'm["a-', tail: 'b"]);' },
};

/** A diff that modifies `path` by adding `added` lines after its line 10. */
function modified(path: string, added: string[]): string {
  const head = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...head, `@@ -10,0 +11,${added.length} @@`, ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

async function run(diff: string, path: string): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: null,
    repoFiles: [...new Set([path, "src/app.ts", "src/x.ts"])],
    testIntegrityMode: { input: "block" },
    diff: { text: diff },
  });
  expectValidReport(report);
  return report;
}

const truncated = (report: Report): Message[] => report.messages.filter((m) => m.code === CODE);

// The first check() of a run loads the TypeScript parser, which can take longer than vitest's default 5 seconds.
describe("F7: a marker whose reader is still reading at character 400 marks its file", { timeout: 60_000 }, () => {
  it.each(CASES)(
    "AC-5: in %s the control line gives no cut message, and the marker line open at character 400 gives one error",
    async (path, control, marker) => {
      expect(control.length, `${path}: control length`).toBeGreaterThan(400);
      expect(marker.length, `${path}: marker length`).toBeGreaterThan(400);
      // The Given of the first pair: both lines end their first 400 characters inside the second quoted key.
      const split = KEY_SPLIT[path];
      for (const line of split === undefined ? [] : [control, marker]) {
        expect(line.slice(0, 400).endsWith(split?.head ?? ""), `${path}: ${line.slice(380, 400)}`).toBe(true);
        expect(line.slice(400), `${path}: the tail`).toBe(split?.tail);
      }
      const plain = await run(modified(path, [control]), path);
      expect(truncated(plain), `no ${CODE} for the control line in ${path}`).toEqual([]);

      const report = await run(modified(path, [marker]), path);
      const messages = truncated(report);
      expect(messages, `one ${CODE} for ${path}`).toHaveLength(1);
      expect(messages[0]?.level, `${CODE} level for ${path}`).toBe("error");
      expect(messages[0]?.text).toContain(`\`${path}\``);
      expect(report.verdict, `verdict for ${path}`).toBe("fail");
    },
  );
});
