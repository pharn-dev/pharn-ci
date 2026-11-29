import { describe, expect, it } from "vitest";
import type { DiffFile } from "../src/diff/unified.js";
import type { Message, Report } from "../src/report.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import type { TextCheckInput } from "./text-coverage.js";

// CORE-407. check() and acceptTestIntegrity() are loaded inside each test body: these tests are written before the
// build makes every cut file an error in mode block, so nothing the build changes may run while the file loads. The
// diffs past the 5000-changed-line cut are built here (a fixture that large would slow the fixture-wide diff tests).
// threshold is null, so diff coverage adds no error of its own and the verdict follows from the cut message alone.

const CODE = "TEST_INTEGRITY_TEXT_TRUNCATED";
const CUT = 5001;
const ACCEPT = { label: "pharn/accepted", by: "Reviewer-1" };

const lines = (n: number, text: (i: number) => string) => Array.from({ length: n }, (_, i) => text(i + 1));

/** A diff that modifies `path` by adding `added` lines after its line 10. */
function modified(path: string, added: string[]): string {
  const head = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...head, `@@ -10,0 +11,${added.length} @@`, ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

/** A diff that adds the new file `path` with `added` lines. */
function added(path: string, added: string[]): string {
  const head = [`diff --git a/${path} b/${path}`, "new file mode 100644", "index 0000000..3333333", "--- /dev/null"];
  return `${[...head, `+++ b/${path}`, `@@ -0,0 +1,${added.length} @@`, ...added.map((l) => `+${l}`)].join("\n")}\n`;
}

/** The five files of AC-1, each with a line shape that file would hold. */
const AC1_FILES: [string, (i: number) => string][] = [
  [".github/workflows/ci.yml", (i) => `# step ${i}`],
  ["src/app.ts", (i) => `export const v${i} = ${i};`],
  ["package.json", (i) => `    "k${i}": "v",`],
  ["pyproject.toml", (i) => `# option ${i}`],
  [".pharn/ci.yml", (i) => `# ${i}`],
];

async function run(input: Pick<TextCheckInput, "diff">, paths: string[]): Promise<Report> {
  const { check } = await import("./text-coverage.js");
  const report = check({
    version: "0.1.0",
    coverage: { text: fixture("test-files-deleted/coverage.info"), format: "lcov" },
    repoRoot: "/home/runner/work/demo/demo",
    threshold: null,
    repoFiles: [...new Set([...paths, "src/app.ts", "src/x.ts"])],
    testIntegrityMode: { input: "block" },
    ...input,
  });
  expectValidReport(report);
  return report;
}

const cutReport = (path: string, line: (i: number) => string) =>
  run({ diff: { text: modified(path, lines(CUT, line)) } }, [path]);

const truncated = (report: Report): Message[] => report.messages.filter((m) => m.code === CODE);

describe("CORE-407: TEST_INTEGRITY_TEXT_TRUNCATED is an error in mode block for every file it names", () => {
  it.each(AC1_FILES)(
    "AC-1: a modified %s cut past 5000 changed lines gives one error naming it, and the verdict is fail",
    async (path, line) => {
      const report = await cutReport(path, line);
      const messages = truncated(report);
      expect(messages, `one ${CODE} for ${path}`).toHaveLength(1);
      expect(messages[0]?.level, `${CODE} level for ${path}`).toBe("error");
      expect(messages[0]?.text).toContain(`\`${path}\``);
      expect(report.verdict, `verdict for ${path}`).toBe("fail");
    },
  );

  it("AC-2: an added test file src/cutnew.test.ts cut past 5000 added lines gives an error naming it, and the verdict is fail", async () => {
    const path = "src/cutnew.test.ts";
    const diff = added(
      path,
      lines(CUT, (i) => `// line ${i}`),
    );
    const report = await run({ diff: { text: diff } }, [path]);
    const messages = truncated(report);
    expect(messages).toHaveLength(1);
    expect(messages[0]?.level).toBe("error");
    expect(messages[0]?.text).toContain(`\`${path}\``);
    expect(report.verdict).toBe("fail");
  });

  it("AC-3: the accept label lowers the cut-workflow error to warn, the verdict to warn, and testIntegrity.accepted names the label and the reviewer", async () => {
    const { acceptTestIntegrity } = await import("../src/acceptLabel.js");
    const path = ".github/workflows/ci.yml";
    const report = await cutReport(path, (i) => `# step ${i}`);
    // The AC's Given: the block report's message is an error and its verdict is fail.
    const before = truncated(report);
    expect(before, "one message before acceptance").toHaveLength(1);
    expect(before[0]?.level, "level before acceptance").toBe("error");
    expect(report.verdict, "verdict before acceptance").toBe("fail");

    const accepted = acceptTestIntegrity(structuredClone(report), ACCEPT);
    expectValidReport(accepted);
    const after = truncated(accepted);
    expect(after, "the message stays after acceptance").toHaveLength(1);
    expect(after[0]?.level).toBe("warn");
    expect(after[0]?.text).toBe(before[0]?.text);
    expect(accepted.verdict).toBe("warn");
    expect(accepted.testIntegrity.accepted).toEqual({ label: "pharn/accepted", by: "Reviewer-1" });
  });

  it("AC-4: a parsed diff with a cut binary src/blob.ts and a cut src/app.ts gives one error naming src/app.ts and not src/blob.ts", async () => {
    const appLines = lines(CUT, (i) => `export const v${i} = ${i};`);
    const parsed: DiffFile[] = [
      {
        path: "src/blob.ts",
        oldPath: "src/blob.ts",
        status: "modified",
        addedLines: [],
        binary: true,
        textTruncated: true,
      },
      {
        path: "src/app.ts",
        oldPath: "src/app.ts",
        status: "modified",
        addedLines: appLines.map((_, i) => 11 + i),
        hunks: [
          {
            oldStart: 10,
            newStart: 11,
            added: appLines.slice(0, 5000).map((text, i) => ({ line: 11 + i, text })),
            removed: [],
          },
        ],
        textTruncated: true,
      },
    ];
    const report = await run({ diff: { parsed } }, ["src/blob.ts", "src/app.ts"]);
    const messages = truncated(report);
    expect(messages).toHaveLength(1);
    expect(messages[0]?.level).toBe("error");
    expect(messages[0]?.text).toContain("`src/app.ts`");
    expect(messages[0]?.text).not.toContain("src/blob.ts");
  });
});
