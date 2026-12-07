import { describe, expect, it } from "vitest";
import type { Message, Report } from "../src/report.js";
import { FIXTURES, fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import { type TextCheckInput as CheckInput, check } from "./text-coverage.js";

// CORE-603 through check(): what the merge base's .gitattributes exempts from the test-integrity signals and the cut,
// and what it leaves to the rest of the check. Reports are validated against the schema. Long lines are built at run
// time, so no source line of this file is long.

const CUT = "TEST_INTEGRITY_TEXT_TRUNCATED";
const SKIPPED = "TEST_INTEGRITY_VENDORED_SKIPPED";
const UNAVAILABLE = "TEST_INTEGRITY_INDEX_UNAVAILABLE";
const EXERCISE = "TESTS_NOT_EXERCISING_CHANGES";
const VENDOR = "vendor/** linguist-vendored\n";
/**
 * An added line of 600 characters whose tail holds a token (F7: a long added line of a source file marks it only then): a
 * V8 ignore-next block comment of 20 characters, built from parts, at index 580, past what TI13 reads.
 */
const LONG = `${"a=1;".repeat(145)}${["/* v8 ", "ignore ", "next */"].join("")}`;

function run(over: Partial<CheckInput> & Pick<CheckInput, "diff">): Report {
  const report = check({
    version: "0.1.0",
    coverage: { missingFile: "coverage/lcov.info" },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: null,
    repoFiles: ["src/a.ts"],
    testIntegrityMode: { input: "block" },
    ...over,
  });
  expectValidReport(report);
  return report;
}

const coded = (report: Report, code: string): Message[] => report.messages.filter((m) => m.code === code);

/** A modify diff of `path`: one hunk of the given `-`/`+` lines. */
function modify(path: string, lines: string[]): string {
  const added = lines.filter((l) => l.startsWith("+")).length;
  const head = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...head, `@@ -10,${lines.length - added} +10,${added} @@`, ...lines].join("\n")}\n`;
}

describe("CORE-603: check() and the vendored exemption", { timeout: 60_000 }, () => {
  it("a removed 594-character line then an added 600-character line in one file still fails block", () => {
    const removed = `${"b=2;".repeat(148)}b=2`;
    expect(removed).toHaveLength(595);
    expect(LONG).toHaveLength(600);
    const report = run({ diff: { text: modify("src/a.ts", [`-${removed}`, `+${LONG}`]) } });
    const [message] = coded(report, CUT);
    expect(message?.level).toBe("error");
    expect(message?.text).toContain("`src/a.ts`");
    expect(report.verdict).toBe("fail");
  });

  it("a long removed line alone no longer names the file", () => {
    const report = run({ diff: { text: modify("src/a.ts", [`-${"b=2;".repeat(150)}`, "+short"]) } });
    expect(coded(report, CUT)).toEqual([]);
  });

  it("a binary vendored test file raises no per-file index error and is named by the info message", () => {
    const diff = { text: fixture("vendored-marker/binary-test.diff.txt") };
    const repoFiles = ["vendor/x.test.ts"];
    const exempt = run({ diff, repoFiles, baseGitattributes: VENDOR });
    expect(coded(exempt, UNAVAILABLE)).toEqual([]);
    expect(coded(exempt, SKIPPED)[0]?.text).toContain("`vendor/x.test.ts`");
    const control = run({ diff, repoFiles });
    expect(coded(control, UNAVAILABLE).some((m) => m.level === "error" && m.text.includes("vendor/x.test.ts"))).toBe(
      true,
    );
    expect(coded(control, SKIPPED)).toEqual([]);
  });

  it("names all seven changed vendored source files in one message, with no cap", () => {
    const paths = Array.from({ length: 7 }, (_, i) => `vendor/f${i}.js`);
    const diff = paths.map((p) => modify(p, ["+var a = 1;"])).join("");
    const report = run({ diff: { text: diff }, repoFiles: paths, baseGitattributes: VENDOR });
    const messages = coded(report, SKIPPED);
    expect(messages).toHaveLength(1);
    expect(messages[0]?.level).toBe("info");
    for (const path of paths) expect(messages[0]?.text).toContain(`\`${path}\``);
    expect(messages[0]?.text).not.toContain("more");
    expect(messages[0]?.text).toContain(".gitattributes");
    expect(messages[0]?.text).toContain("linguist-vendored");
  });

  it("names a vendored jest.config.json and .mocharc.yml, and no signal has either path", () => {
    const files = ["vendor/jest.config.json", "vendor/.mocharc.yml"];
    const diff = files.map((p) => modify(p, ["-a: 1", "+a: 2"])).join("");
    const side = (text: string) => ({ files: files.map((path) => ({ path, text })), dropped: [] });
    const input = {
      diff: { text: diff },
      repoFiles: files,
      testSources: { base: side("a: 1\n"), head: side("a: 2\n") },
    };
    const report = run({ ...input, baseGitattributes: VENDOR });
    const [message] = coded(report, SKIPPED);
    for (const path of files) {
      expect(message?.text).toContain(`\`${path}\``);
      expect(report.testIntegrity.signals.filter((s) => s.path === path)).toEqual([]);
    }
    expect(coded(run(input), SKIPPED), "control: without the text nothing is skipped").toEqual([]);
  });

  it("a changed vendored test file still counts as evidence for the tests-exercise check", () => {
    const root = `${FIXTURES}exercise/pass-added-test/`;
    const input = {
      diff: { text: fixture("exercise/pass-added-test/change.diff") },
      repoFiles: fixture("exercise/pass-added-test/files.txt").trim().split("\n"),
      testSources: {
        base: { files: [], dropped: [] },
        head: {
          files: [{ path: "src/cart.test.ts", text: fixture("exercise/pass-added-test/head/src/cart.test.ts.txt") }],
          dropped: [],
        },
      },
    };
    expect(root).toContain("pass-added-test");
    const plain = run(input);
    expect(coded(plain, EXERCISE)).toEqual([]);
    const exempt = run({ ...input, baseGitattributes: "src/cart.test.ts linguist-vendored\n" });
    expect(coded(exempt, EXERCISE)).toEqual([]);
    expect("exercise" in exempt.testIntegrity).toBe("exercise" in plain.testIntegrity);
    expect(coded(exempt, SKIPPED)[0]?.text).toContain("`src/cart.test.ts`");
  });

  it("gives no info message in mode off and keeps the long-line error out of the vendored file in mode block", () => {
    const diff = { text: modify("vendor/a.js", [`+${LONG}`]) };
    const off = run({
      diff,
      repoFiles: ["vendor/a.js"],
      baseGitattributes: VENDOR,
      testIntegrityMode: { input: "off" },
    });
    expect(coded(off, SKIPPED)).toEqual([]);
    const block = run({ diff, repoFiles: ["vendor/a.js"], baseGitattributes: VENDOR });
    expect(coded(block, CUT)).toEqual([]);
    expect(coded(block, SKIPPED)).toHaveLength(1);
    expect(block.verdict).not.toBe("fail");
  });

  it("diff coverage still reads the vendored file", () => {
    const report = run({
      diff: { text: modify("vendor/a.js", ["+var a = 1;"]) },
      repoFiles: ["vendor/a.js"],
      coverage: { text: "SF:vendor/a.js\nDA:10,0\nend_of_record\n", format: "lcov" },
      baseGitattributes: VENDOR,
    });
    expect(report.diffCoverage?.coverableLines).toBe(1);
  });
});
