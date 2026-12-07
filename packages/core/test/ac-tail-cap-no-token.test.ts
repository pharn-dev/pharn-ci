import { describe, expect, it } from "vitest";
import type { Message, Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";

// text-truncated-tail-scan-3 (F7, CORE-400 follow-up), AC-1: an added line longer than 400 characters whose part past
// character 400 holds no token a line-reading signal reacts to marks no file. The six lines are modelled on the corpus
// false blocks: a Tailwind class string in a source file and in a test file, SVG path data, a long regular expression,
// a prose line in a test file and a minified line. check() is loaded inside the test body, so nothing the build changes
// runs while this file loads. threshold is null, so diff coverage adds no error of its own.
//
// This repository's own CI runs test integrity in mode block over this file, so every long line is built at run time
// with repeat() and join(): no source line of this file is long.

const CODE = "TEST_INTEGRITY_TEXT_TRUNCATED";

/** C: the class list made of three parts joined by single spaces, written five times with one space between. */
const CLASS_PARTS = [
  "inline-flex items-center gap-1 rounded-md border px-2 text-xs",
  "disabled:pointer-events-none aria-disabled:opacity-50",
  "data-disabled:opacity-50 data-exiting:animate-out",
];
const C = Array.from({ length: 5 }, () => CLASS_PARTS.join(" ")).join(" ");

const PATH_DATA = "M12 2.5c-5.2 0-9.5 4.3-9.5 9.5s4.3 9.5 9.5 9.5 9.5-4.3 9.5-9.5S17.2 2.5 12 2.5z";
const PATHS = Array.from({ length: 10 }, () => PATH_DATA).join(" ");

const TYPES = Array.from({ length: 60 }, (_, i) => `x-type-${i + 1}`).join("|");
const REGEX = [String.raw`/^\s*(?:text\/[^;\s]+|application\/(?:`, TYPES, String.raw`))(?:[;\s]|$)/i,`].join("");

const SENTENCE = [
  "The test renders the card as described in the docs;",
  "we expect the header to stay and it should not exit early.",
].join(" ");
const PROSE = Array.from({ length: 6 }, () => SENTENCE).join(" ");

/** The six file and line pairs of AC-1. */
const AC1_FILES: [string, string][] = [
  ["src/components/badge.tsx", `  className="${C}"`],
  ["src/transform.test.ts", `    const input = "${C}";`],
  ["src/icons/logo.tsx", `    <path d="${PATHS}" />`],
  ["src/utils/compress.ts", `  ${REGEX}`],
  ["src/render.test.ts", `    const input = "${PROSE}";`],
  ["src/bundle.test.js", "a=1;".repeat(150)],
];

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
describe("F7: a long added line with no token past character 400 marks no file", { timeout: 60_000 }, () => {
  it.each(AC1_FILES)(
    "AC-1: a modified %s with one added line of 600 or more characters and no token gives no cut message, and the verdict is not fail",
    async (path, line) => {
      expect(line.length, `${path}: line length`).toBeGreaterThanOrEqual(600);
      expect(line.slice(400).trim().length, `${path}: non-whitespace past 400`).toBeGreaterThan(0);
      const report = await run(modified(path, [line]), path);
      expect(truncated(report), `no ${CODE} for ${path}`).toEqual([]);
      expect(report.verdict, `verdict for ${path}`).not.toBe("fail");
    },
  );
});
