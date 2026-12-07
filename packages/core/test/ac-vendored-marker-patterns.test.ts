import { describe, expect, it } from "vitest";
import type { Message, Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import type { TextCheckInput } from "./text-coverage.js";

// CORE-603. check() is loaded inside each test body: these tests are written before the build adds
// CheckInput.baseGitattributes (the root .gitattributes text at the merge base), so nothing the build changes may run
// while the file loads. threshold is null, so diff coverage adds no error of its own.
//
// Every long line is built at run time with repeat(): no source line of this file is long.

const CODE = "TEST_INTEGRITY_TEXT_TRUNCATED";
/**
 * An added line of 600 non-whitespace characters whose tail holds a token (F7: a long added line of a source file marks
 * it only then): a V8 ignore-next block comment of 20 characters, built from parts, at index 580, past what TI13 reads.
 */
const LONG = `${"a=1;".repeat(145)}${["/* v8 ", "ignore ", "next */"].join("")}`;

/** A diff that modifies `path` by adding `added` lines after its line 10. */
function modified(path: string, added: string[]): string {
  const head = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...head, `@@ -10,0 +11,${added.length} @@`, ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

/** The input check() takes, with the merge-base `.gitattributes` text the build adds to CheckInput. */
type VendoredInput = TextCheckInput & { baseGitattributes?: string };

async function run(paths: string[], baseGitattributes: string): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const input: VendoredInput = {
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: null,
    repoFiles: [...new Set([...paths, "src/app.ts", "src/x.ts"])],
    testIntegrityMode: { input: "block" },
    diff: { text: paths.map((path) => modified(path, [LONG])).join("") },
    baseGitattributes,
  };
  const report = check(input);
  expectValidReport(report);
  return report;
}

/** The text of every TEST_INTEGRITY_TEXT_TRUNCATED message, joined. */
const cutText = (report: Report): string =>
  report.messages
    .filter((m: Message) => m.code === CODE)
    .map((m) => m.text)
    .join("\n");

/** The text of every TEST_INTEGRITY_TEXT_TRUNCATED error, joined. */
const cutErrorText = (report: Report): string =>
  report.messages
    .filter((m: Message) => m.code === CODE && m.level === "error")
    .map((m) => m.text)
    .join("\n");

/** Each path as the cut message names it: a code span, so `a.js` never matches inside `src/a.js`. */
const span = (path: string) => `\`${path}\``;

// The first check() of a run loads the TypeScript parser, which can take longer than vitest's default 5 seconds.
describe("CORE-603: which .gitattributes lines mark a file linguist-vendored", { timeout: 60_000 }, () => {
  it("AC-4: the five pattern forms set the marker; =false, unset, unspecified, a class pattern and linguist-generated do not", async () => {
    const attributes = [
      "src/a.js linguist-vendored",
      "lib/** linguist-vendored=true",
      "**/c.js linguist-vendored",
      "*.min.js linguist-vendored",
      "e.js linguist-vendored=false",
      "f.js -linguist-vendored",
      "g.js !linguist-vendored",
      "[gh].js linguist-vendored",
      "i.js linguist-generated=true",
    ].join("\n");
    const vendored = ["src/a.js", "lib/b.js", "x/y/c.js", "d.min.js"];
    const notVendored = ["e.js", "f.js", "g.js", "h.js", "i.js"];
    const report = await run([...vendored, ...notVendored], `${attributes}\n`);
    const text = cutErrorText(report);
    for (const path of vendored) expect(text, `${CODE} does not name ${path}`).not.toContain(span(path));
    for (const path of notVendored) expect(text, `${CODE} names ${path}`).toContain(span(path));
  });

  it("AC-8: lib/** exempts lib/b.js alone; a following uninterpretable line that unsets the marker leaves it cut", async () => {
    const exempt = await run(["lib/b.js"], "lib/** linguist-vendored\n");
    expect(cutText(exempt), "lib/** alone").not.toContain("lib/b.js");

    const poisoned = await run(["lib/b.js"], "lib/** linguist-vendored\nlib/[x].js -linguist-vendored\n");
    expect(cutErrorText(poisoned), "lib/** then lib/[x].js -linguist-vendored").toContain(span("lib/b.js"));
  });
});
