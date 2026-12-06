import { describe, expect, it } from "vitest";
import { parseUnifiedDiff } from "../src/diff/unified.js";
import { PM_FLAGS, PM_PLAIN_FLAGS, PM_VALUE_FLAG_EQUALS, PM_VALUE_FLAGS } from "../src/signals/packageManagerFlags.js";
import { narrowsByPositionals, testFilesOf } from "../src/signals/scriptPositionals.js";
import { keepSignalFileText } from "../src/signals/signalFiles.js";
import { detectTI11 } from "../src/signals/ti11.js";

// CORE-400 follow-up 2: TI11's test-command keys and TI10's positional reader read one package-manager flag list
// (packageManagerFlags.ts). The regex forms are built from the list and equal, character for character, the literals
// they replaced, so no behaviour changes. Every flag of the list is read by both: TI11 keys a test script run after it
// (a removed run blocks, the same run respelled through another package manager keeps it), and the reader finds a
// positional test file after it. A flag that is not on the list is read by neither.

const CI = ".github/workflows/ci.yml";
const TEST_STEP = "A step that runs tests was removed from a workflow.";
const TESTS = testFilesOf(["package.json", "src/one.test.ts", "src/two.test.ts"]);

/** A workflow diff that removes the `removed` run lines and adds the `added` ones. */
function workflow(removed: readonly string[], added: readonly string[]) {
  const lines = [
    `diff --git a/${CI} b/${CI}`,
    `--- a/${CI}`,
    `+++ b/${CI}`,
    `@@ -9,${removed.length} +${added.length === 0 ? "8,0" : `9,${added.length}`} @@`,
    ...removed.map((command) => `-        run: ${command}`),
    ...added.map((command) => `+        run: ${command}`),
    "",
  ];
  return parseUnifiedDiff(lines.join("\n"), { keepText: keepSignalFileText() });
}

/** Each flag of the list in its spellings before a script word: alone, or with a value (next word and `=`). */
function spellings(): string[] {
  return [...[...PM_PLAIN_FLAGS], ...[...PM_VALUE_FLAGS].flatMap((flag) => [`${flag} core`, `${flag}=core`])];
}

describe("CORE-400 follow-up 2: one package-manager flag list for TI11 and the positional reader", () => {
  it("the regex forms equal the literals they replaced, and every flag is plain text the alternation needs not escape", () => {
    expect(PM_FLAGS).toBe(
      String.raw`(?:\s+(?:-r|--recursive|-w|--workspace-root|-ws|--workspaces|--if-present|(?:--filter|-F|-C|--dir|--prefix|--workspace|--cwd)(?:=|\s+)\S+))*`,
    );
    expect(PM_VALUE_FLAG_EQUALS.source).toBe(String.raw`^(?:--filter|-F|-C|--dir|--prefix|--workspace|--cwd)=\S+$`);
    expect(PM_VALUE_FLAG_EQUALS.flags).toBe("");
    for (const flag of [...PM_PLAIN_FLAGS, ...PM_VALUE_FLAGS]) expect(flag).toMatch(/^-{1,2}[A-Za-z][A-Za-z-]*$/);
  });

  it("TI11 reads every flag of the list: a removed `npm <flag> test` blocks, the same run through yarn keeps it", () => {
    for (const flags of spellings()) {
      const before = `npm ${flags} test`;
      const lost = detectTI11(workflow([before], []), "block");
      expect(lost, `${before} removed`).toEqual([
        { id: "TI11", severity: "block", path: CI, line: 9, detail: TEST_STEP },
      ]);
      expect(detectTI11(workflow([before], [`yarn ${flags} run test`]), "block"), `${before} respelled`).toEqual([]);
    }
  });

  it("the positional reader reads every flag of the list: `npm <flag> test src/one.test.ts` narrows the run", () => {
    for (const flags of spellings()) {
      expect(narrowsByPositionals(`npm ${flags} test src/one.test.ts`, TESTS), flags).toBe(true);
    }
  });

  it("a flag not on the list is read by neither", () => {
    expect(detectTI11(workflow(["npm --unlisted test"], []), "block")).toEqual([]);
    expect(narrowsByPositionals("npm --unlisted test src/one.test.ts", TESTS)).toBe(false);
  });
});
