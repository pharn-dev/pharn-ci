import { describe, expect, it } from "vitest";
import type { Message, Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import type { TextCheckInput } from "./text-coverage.js";

// CORE-603. check() is loaded inside each test body: these tests are written before the build adds
// CheckInput.baseGitattributes (the root .gitattributes text at the merge base), so nothing the build changes may run
// while the file loads. threshold is null, so diff coverage adds no error of its own and the verdict follows from the
// test-integrity messages alone.
//
// This repository's own CI runs test integrity in mode block over this file, so every marker a signal detects is built
// here from parts, and every long line is built at run time with repeat(): no source line of this file is long.

const CODE = "TEST_INTEGRITY_TEXT_TRUNCATED";
const DIST = "packages/action/dist/index.js";
const DIST_ATTRIBUTES_FULL = "packages/action/dist/** linguist-generated=false linguist-vendored=true\n";
const DIST_ATTRIBUTES = "packages/action/dist/** linguist-vendored=true\n";
/**
 * An added line of 600 non-whitespace characters whose tail holds a token (F7: a long added line of a source file marks
 * it only then): a V8 ignore-next block comment of 20 characters, built from parts, at index 580, past what TI13 reads.
 */
const LONG = `${"a=1;".repeat(145)}${["/* v8 ", "ignore ", "next */"].join("")}`;
/** A coverage-ignore comment, built from parts. */
const C8_NEXT = ["/* c8 ", "ignore ", "next */"].join("");

const lines = (n: number, text: (i: number) => string) => Array.from({ length: n }, (_, i) => text(i + 1));

/** A diff that modifies `path` by adding `added` lines after its line 10. */
function modified(path: string, added: string[]): string {
  const head = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...head, `@@ -10,0 +11,${added.length} @@`, ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

/** A diff that renames `from` to `to` and adds `added` lines after line 10. */
function renamed(from: string, to: string, added: string[]): string {
  const head = [`diff --git a/${from} b/${to}`, "similarity index 90%", `rename from ${from}`, `rename to ${to}`];
  const body = ["index 1111111..2222222 100644", `--- a/${from}`, `+++ b/${to}`, `@@ -10,0 +11,${added.length} @@`];
  return `${[...head, ...body, ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

/** The input check() takes, with the merge-base `.gitattributes` text the build adds to CheckInput. */
type VendoredInput = TextCheckInput & { baseGitattributes?: string };

async function run(diff: string, paths: string[], baseGitattributes: string | undefined): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const input: VendoredInput = {
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: null,
    repoFiles: [...new Set([...paths, "src/app.ts", "src/x.ts"])],
    testIntegrityMode: { input: "block" },
    diff: { text: diff },
    ...(baseGitattributes === undefined ? {} : { baseGitattributes }),
  };
  const report = check(input);
  expectValidReport(report);
  return report;
}

const truncated = (report: Report): Message[] => report.messages.filter((m) => m.code === CODE);
const naming = (messages: Message[], path: string): Message[] => messages.filter((m) => m.text.includes(path));

// The first check() of a run loads the TypeScript parser, which can take longer than vitest's default 5 seconds.
describe("CORE-603: a file the merge base marks linguist-vendored is exempt", { timeout: 60_000 }, () => {
  it("AC-1: a vendored dist with a 600-character added line gives no cut message, one info message naming it, and no fail", async () => {
    expect(LONG).toHaveLength(600);
    const report = await run(modified(DIST, [LONG]), [DIST], DIST_ATTRIBUTES_FULL);
    expect(naming(truncated(report), DIST), `no ${CODE} names ${DIST}`).toEqual([]);
    const info = report.messages.filter(
      (m) =>
        m.level === "info" &&
        m.text.includes(DIST) &&
        m.text.includes(".gitattributes") &&
        m.text.includes("linguist-vendored"),
    );
    expect(info.length, "an info message names the file, .gitattributes and linguist-vendored").toBeGreaterThan(0);
    expect(report.verdict).not.toBe("fail");
  });

  it("AC-2: a vendored dist with more than 5000 short added lines gives no cut message naming it, and no fail", async () => {
    const added = lines(5001, (i) => `var v${i} = ${i};`);
    expect(added.every((l) => l.length < 400)).toBe(true);
    const report = await run(modified(DIST, added), [DIST], DIST_ATTRIBUTES_FULL);
    expect(naming(truncated(report), DIST), `no ${CODE} names ${DIST}`).toEqual([]);
    expect(report.verdict).not.toBe("fail");
  });

  it("AC-5: a coverage-ignore comment added to the vendored dist gives no test-integrity finding on its path", async () => {
    const report = await run(modified(DIST, [C8_NEXT]), [DIST], DIST_ATTRIBUTES);
    const onDist = report.testIntegrity.signals.filter((s) => s.path === DIST);
    expect(onDist, `no signal names ${DIST}`).toEqual([]);
  });

  it("AC-6: the dist is exempt with the merge-base .gitattributes, and cut, with an error and a fail, without it", async () => {
    const diff = modified(DIST, [LONG]);
    const exempt = await run(diff, [DIST], DIST_ATTRIBUTES);
    expect(truncated(exempt), `no ${CODE} with the marker`).toEqual([]);
    expect(exempt.verdict, "verdict with the marker").not.toBe("fail");

    const cut = await run(diff, [DIST], undefined);
    const errors = naming(truncated(cut), DIST).filter((m) => m.level === "error");
    expect(errors.length, `an error ${CODE} names ${DIST} without the marker`).toBeGreaterThan(0);
    const info = cut.messages.filter((m) => m.level === "info" && m.text.includes(DIST));
    expect(info, "no info message names the dist without the marker").toEqual([]);
    expect(cut.verdict, "verdict without the marker").toBe("fail");
  });

  it("AC-9: a file renamed into the vendored dist is still cut, while the vendored dist itself is not named", async () => {
    const moved = "packages/action/dist/util.js";
    const diff = [modified(DIST, [LONG]), renamed("src/util.js", moved, [LONG])].join("");
    const report = await run(diff, [DIST, moved], DIST_ATTRIBUTES);
    const errors = truncated(report).filter((m) => m.level === "error");
    expect(naming(errors, moved).length, `the ${CODE} error names ${moved}`).toBeGreaterThan(0);
    expect(naming(errors, DIST), `the ${CODE} error does not name ${DIST}`).toEqual([]);
  });
});
