import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// CORE-407. The docs are read inside each test body: the build rewrites the passages after these tests are written.
// Prose wraps across lines, so each passage is matched with its whitespace folded to single spaces.

const ROOT = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");
const fold = (text: string) => text.replace(/\s+/g, " ").trim();

const ANCHOR = "error in mode `block` for every file it names";

/** docs/LIMITS.md: the `- **The diff.**` list item under `## 8. Size limits`, up to the next `- **` item or heading. */
function limitsDiffItem(): string {
  const all = read("docs/LIMITS.md").split("\n");
  const section = all.findIndex((line) => /^## 8\. Size limits\b/.test(line));
  expect(section, "docs/LIMITS.md has `## 8. Size limits`").toBeGreaterThanOrEqual(0);
  const rest = all.slice(section + 1);
  const sectionEnd = rest.findIndex((line) => /^## /.test(line));
  const body = sectionEnd === -1 ? rest : rest.slice(0, sectionEnd);
  const start = body.findIndex((line) => line.startsWith("- **The diff.**"));
  expect(start, "section 8 has a `- **The diff.**` item").toBeGreaterThanOrEqual(0);
  const after = body.slice(start + 1);
  const end = after.findIndex((line) => line.startsWith("- **") || /^#{1,6} /.test(line));
  return fold([body[start] as string, ...(end === -1 ? after : after.slice(0, end))].join("\n"));
}

/** docs/output.md: the table row that starts with | `TEST_INTEGRITY_TEXT_TRUNCATED` |. */
function outputRow(): string {
  const rows = read("docs/output.md")
    .split("\n")
    .filter((line) => line.startsWith("| `TEST_INTEGRITY_TEXT_TRUNCATED` |"));
  expect(rows, "docs/output.md has one TEST_INTEGRITY_TEXT_TRUNCATED row").toHaveLength(1);
  return fold(rows[0] as string);
}

/** docs/checks/test-integrity.md: the blank-line-delimited paragraph(s) that hold "5000 changed lines". */
function testIntegrityParagraph(): string {
  const paragraphs = read("docs/checks/test-integrity.md")
    .split(/\n[ \t]*\n/)
    .map(fold)
    .filter((p) => p.includes("5000 changed lines"));
  expect(paragraphs.length, "test-integrity.md has a paragraph about 5000 changed lines").toBeGreaterThan(0);
  return paragraphs.join(" ");
}

describe("CORE-407: the docs say a cut file is an error in mode block for every file the message names", () => {
  it("AC-5: LIMITS.md section 8, the output.md row and the test-integrity.md paragraph each state the new level, name the accept label and mode warn as ways past a cut generated file, and name no exclude or .gitattributes", () => {
    const passages: [string, string][] = [
      ["docs/LIMITS.md section 8 `The diff.`", limitsDiffItem()],
      ["docs/output.md TEST_INTEGRITY_TEXT_TRUNCATED row", outputRow()],
      ["docs/checks/test-integrity.md 5000-changed-lines paragraph", testIntegrityParagraph()],
    ];
    for (const [name, passage] of passages) {
      expect(passage, `${name}: the new level`).toContain(ANCHOR);
      expect(passage, `${name}: a cut generated file`).toContain("generated file");
      expect(passage, `${name}: the accept label`).toContain("accept label");
      expect(passage, `${name}: mode warn`).toContain("mode `warn`");
      expect(passage, `${name}: no exclude`).not.toMatch(/exclud/i);
      expect(passage, `${name}: no .gitattributes`).not.toContain(".gitattributes");
    }
  });

  it("AC-6: test-integrity.md no longer says an added JS/TS test file stays a warning without qualification", () => {
    const paragraph = testIntegrityParagraph();
    // The old sentence, which put every added JS/TS test file at a warning.
    expect(paragraph).not.toContain("An added JS/TS test file and a file already out of reach on both sides");
    // An added JS/TS test file that cannot be read stays a warning.
    expect(paragraph).toMatch(/added JS\/TS test file that cannot be read\b[^.]*\bwarning/i);
    // An added test file cut past 5000 changed lines is an error in mode block.
    expect(paragraph).toMatch(/added (?:[\w/]+ )*test file cut past 5000 changed lines[^.]*\berror in mode `block`/i);
  });
});
