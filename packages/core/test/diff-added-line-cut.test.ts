import { describe, expect, it } from "vitest";
import { parseUnifiedDiff } from "../src/diff/unified.js";

// CORE-603: textAddedLineCut is textLineCut for the added side alone, decided apart from it. Long lines are built at run
// time, so no source line of this file is long.

const LONG = "a=1;".repeat(150);
const keepText = () => true;

/** A modify diff of `path` with one hunk of the given lines, each `+text` or `-text`. */
function hunk(path: string, lines: string[]): string {
  const added = lines.filter((l) => l.startsWith("+")).length;
  const removed = lines.length - added;
  const head = [`diff --git a/${path} b/${path}`, "index 1111111..2222222 100644", `--- a/${path}`, `+++ b/${path}`];
  return `${[...head, `@@ -10,${removed} +10,${added} @@`, ...lines].join("\n")}\n`;
}

const parse = (text: string) => parseUnifiedDiff(text, { keepText })[0];

describe("DiffFile.textAddedLineCut", () => {
  it("a file whose only long line is removed sets textLineCut and not textAddedLineCut", () => {
    const file = parse(hunk("src/a.ts", [`-${LONG}`, "+short"]));
    expect(file?.textLineCut).toBe(true);
    expect(file?.textAddedLineCut).toBeUndefined();
  });

  it("a long removed line followed by a long added line in one file sets both flags", () => {
    const file = parse(hunk("src/a.ts", [`-${LONG}`, `+${LONG}`]));
    expect(file?.textLineCut).toBe(true);
    expect(file?.textAddedLineCut).toBe(true);
  });

  it("a long added line followed by a long removed line sets both flags", () => {
    const file = parse(hunk("src/a.ts", [`+${LONG}`, `-${LONG}`]));
    expect(file?.textLineCut).toBe(true);
    expect(file?.textAddedLineCut).toBe(true);
  });

  it("a long added line later in the file is seen after a long removed line in an earlier hunk", () => {
    const first = hunk("src/a.ts", [`-${LONG}`, "+short"]);
    const second = ["@@ -50,1 +50,1 @@", "-old", `+${LONG}`].join("\n");
    const file = parse(`${first}${second}\n`);
    expect(file?.textAddedLineCut).toBe(true);
  });

  it("a deleted file, which has removed lines only, keeps textLineCut", () => {
    const text = [
      "diff --git a/src/a.test.ts b/src/a.test.ts",
      "deleted file mode 100644",
      "index 1111111..0000000",
      "--- a/src/a.test.ts",
      "+++ /dev/null",
      "@@ -1,1 +0,0 @@",
      `-${LONG}`,
    ].join("\n");
    const file = parse(`${text}\n`);
    expect(file?.textLineCut).toBe(true);
    expect(file?.textAddedLineCut).toBeUndefined();
  });

  it("an added line padded past 400 characters only with spaces, tabs or carriage returns sets no flag", () => {
    for (const pad of [" ", "\t", "\r"]) {
      const file = parse(hunk("src/a.ts", [`+x=1;${pad.repeat(500)}`]));
      expect(file?.textAddedLineCut, JSON.stringify(pad)).toBeUndefined();
      expect(file?.textLineCut, JSON.stringify(pad)).toBeUndefined();
    }
  });

  it("an added line of exactly 400 characters sets no flag and one past it with a character sets it", () => {
    expect(parse(hunk("src/a.ts", [`+${"a".repeat(400)}`]))?.textAddedLineCut).toBeUndefined();
    expect(parse(hunk("src/a.ts", [`+${"a".repeat(401)}`]))?.textAddedLineCut).toBe(true);
  });
});
