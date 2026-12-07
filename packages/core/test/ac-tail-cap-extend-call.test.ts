import { describe, expect, it } from "vitest";
import type { Message, Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// text-truncated-tail-scan-3 (F7, CORE-400 follow-up), AC-6: a matcher name inside an `expect.extend(` object has no
// fixed spelling, so a JS/TS test file whose kept added text holds that call keeps the rule of CORE-406 for every long
// added line, before the call or after it, while the same lines in a plain object mark nothing. check() is loaded
// inside the test body, so nothing the build changes runs while this file loads. threshold is null.
//
// This repository's own CI runs test integrity in mode block over this file, so every marker a signal detects is built
// here from parts (the matcher-definition call and its pass values among them), and every long line is built at run
// time with repeat() and join(): no source line of this file is long.

const CODE = "TEST_INTEGRITY_TEXT_TRUNCATED";
const PATH = "src/matchers.test.ts";
const PAD = " ".repeat(420);
const EXTEND = ["exp", "ect.ext", "end({"].join("");
const PASS_TRUE = ["pa", "ss: tr", "ue"].join("");
const PASS_FALSE = ["pa", "ss: fal", "se"].join("");

/** C of AC-1: the class list made of three parts joined by single spaces, written five times with one space between. */
const CLASS_PARTS = [
  "inline-flex items-center gap-1 rounded-md border px-2 text-xs",
  "disabled:pointer-events-none aria-disabled:opacity-50",
  "data-disabled:opacity-50 data-exiting:animate-out",
];
const C = Array.from({ length: 5 }, () => CLASS_PARTS.join(" ")).join(" ");

/** The three middle lines the first two diffs share: a padded matcher name, its body and the closing brace. */
const BODY = [`${PAD}toBeFine(received) {`, `    return { ${PASS_TRUE}, message: () => "fine" };`, "  },"];

const EXTENDED = [EXTEND, ...BODY, "});"];
const PLAIN = ["const table = {", ...BODY, "};"];
const LONG_FIRST = [
  `    const input = "${C}";`,
  EXTEND,
  `  toBeFine: () => ({ ${PASS_FALSE}, message: () => "no" }),`,
  "});",
];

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
describe("F7: a JS/TS test file whose added lines hold the matcher-definition call keeps the CORE-406 rule", {
  timeout: 60_000,
}, () => {
  it("AC-6: a padded matcher name in the call's object and a long line before the call each give one error; a plain object gives none", async () => {
    expect(EXTENDED).toHaveLength(5);
    expect(PLAIN).toHaveLength(5);
    expect(LONG_FIRST).toHaveLength(4);
    expect((LONG_FIRST[0] ?? "").length).toBeGreaterThan(400);

    for (const [label, added] of [
      ["the padded matcher name inside the call", EXTENDED],
      ["the long line before the call", LONG_FIRST],
    ] as const) {
      const report = await run([...added]);
      const messages = truncated(report);
      expect(messages, `one ${CODE}: ${label}`).toHaveLength(1);
      expect(messages[0]?.level, label).toBe("error");
      expect(messages[0]?.text, label).toContain(`\`${PATH}\``);
      expect(messages[0]?.text, label).toContain("400 characters");
      expect(report.verdict, label).toBe("fail");
    }

    const plain = await run(PLAIN);
    expect(truncated(plain), `no ${CODE} for the plain object`).toEqual([]);
  });
});
