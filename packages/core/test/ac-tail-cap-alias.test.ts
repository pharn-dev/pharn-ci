import { describe, expect, it } from "vitest";
import type { Message, Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// text-truncated-tail-scan-3 (F7, CORE-400 follow-up), AC-4: a name the file's own alias map binds to a skip counts as
// a token, so a call through it padded past character 400 marks the file, while a plain call there marks nothing.
// The file's text at the merge base and at HEAD is passed as test sources, as ac-ti03const-base-side.test.ts does.
// check() is loaded inside the test body, so nothing the build changes runs while this file loads. threshold is null.
//
// This repository's own CI runs test integrity in mode block over this file, so every marker a signal detects is built
// here from parts, every test text is an array of quoted strings, and every long line is built at run time with
// repeat(): no source line of this file is long, and this file declares no real alias of a runner spelling.

const CODE = "TEST_INTEGRITY_TEXT_TRUNCATED";
const PATH = "src/alias.test.ts";
const PAD = " ".repeat(420);
const ALIAS = ["const maybe = ", "it", ".sk", "ip;"].join("");
const CONTROL = 'log("runs", () => {});';
const THROUGH_ALIAS = 'maybe("runs", () => {});';
const BASE = [ALIAS, 'describe("alias", () => {', '  it("a", () => {});', "});"];

const textOf = (lines: readonly string[]): string => `${lines.join("\n")}\n`;

/** A `--unified=0` git diff of one modified file: one hunk over the lines between the common prefix and suffix. */
function fileDiff(path: string, base: readonly string[], head: readonly string[]): string {
  let pre = 0;
  while (pre < base.length && pre < head.length && base[pre] === head[pre]) pre++;
  let suf = 0;
  while (
    suf < base.length - pre &&
    suf < head.length - pre &&
    base[base.length - 1 - suf] === head[head.length - 1 - suf]
  ) {
    suf++;
  }
  const removed = base.slice(pre, base.length - suf);
  const added = head.slice(pre, head.length - suf);
  const range = (count: number) => (count === 0 ? `${pre},0` : count === 1 ? `${pre + 1}` : `${pre + 1},${count}`);
  const lines = [
    `diff --git a/${path} b/${path}`,
    "index 1111111..2222222 100644",
    `--- a/${path}`,
    `+++ b/${path}`,
    `@@ -${range(removed.length)} +${range(added.length)} @@`,
    ...removed.map((line) => `-${line}`),
    ...added.map((line) => `+${line}`),
  ];
  return `${lines.join("\n")}\n`;
}

/** check() over the diff that adds `line` at the end of the file, with both sides of the file as test sources. */
async function run(line: string): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const head = [...BASE, line];
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    diff: { text: fileDiff(PATH, BASE, head) },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: null,
    repoFiles: [PATH, "src/cart.ts"],
    testSources: {
      base: { files: [{ path: PATH, text: textOf(BASE) }], dropped: [] },
      head: { files: [{ path: PATH, text: textOf(head) }], dropped: [] },
    },
    testIntegrityMode: { input: "block" },
  });
  expectValidReport(report);
  return report;
}

const truncated = (report: Report): Message[] => report.messages.filter((m) => m.code === CODE);

// The first check() of a run loads the TypeScript parser, which can take longer than vitest's default 5 seconds.
describe("F7: a call through the file's skip alias, padded past character 400, marks the file", {
  timeout: 60_000,
}, () => {
  it("AC-4: under const maybe bound to the it-skip spelling, a padded maybe(...) gives one error; a padded log(...) gives none", async () => {
    const control = await run(`${PAD}${CONTROL}`);
    expect(truncated(control), `no ${CODE} for the plain call`).toEqual([]);

    const report = await run(`${PAD}${THROUGH_ALIAS}`);
    const messages = truncated(report);
    expect(messages, `one ${CODE}`).toHaveLength(1);
    expect(messages[0]?.level).toBe("error");
    expect(messages[0]?.text).toContain(`\`${PATH}\``);
    expect(report.verdict).toBe("fail");
  });
});
