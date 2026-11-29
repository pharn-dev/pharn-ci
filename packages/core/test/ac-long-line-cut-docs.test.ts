import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// CORE-406. The docs are read inside the test body: the build rewrites the passages after this test is written. Prose
// wraps across lines, so each passage is matched with its whitespace folded to single spaces.

const ROOT = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");
const fold = (text: string) => text.replace(/\s+/g, " ").trim();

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

/** docs/LIMITS.md: the `### What TI14 misses` section, up to the next heading. */
function ti14Misses(): string {
  const all = read("docs/LIMITS.md").split("\n");
  const start = all.findIndex((line) => /^### What TI14 misses\b/.test(line));
  expect(start, "docs/LIMITS.md has `### What TI14 misses`").toBeGreaterThanOrEqual(0);
  const after = all.slice(start + 1);
  const end = after.findIndex((line) => /^#{1,6} /.test(line));
  return fold((end === -1 ? after : after.slice(0, end)).join("\n"));
}

/** docs/output.md: the table row that starts with | `TEST_INTEGRITY_TEXT_TRUNCATED` |. */
function outputRow(): string {
  const rows = read("docs/output.md")
    .split("\n")
    .filter((line) => line.startsWith("| `TEST_INTEGRITY_TEXT_TRUNCATED` |"));
  expect(rows, "docs/output.md has one TEST_INTEGRITY_TEXT_TRUNCATED row").toHaveLength(1);
  return fold(rows[0] as string);
}

describe("CORE-406: the docs say a file cut at a long line is named, and how TI14 finds an added exclusion", () => {
  it("AC-9: LIMITS.md section 8, What TI14 misses and the output.md row state the long-line cut and the comparison of the two copies", () => {
    const diff = limitsDiffItem();
    for (const phrase of [
      "400 characters",
      "a space, a tab or a carriage return",
      "`TEST_INTEGRITY_TEXT_TRUNCATED`",
      "minified or generated line",
      "error in mode `block`",
      "accept label",
    ]) {
      expect(diff, `LIMITS.md section 8 \`The diff.\`: ${phrase}`).toContain(phrase);
    }

    const ti14 = ti14Misses();
    for (const phrase of [
      "compares the `coverage.exclude` lists of the config's copy at the merge base and the copy the change leaves",
      "whatever the length of the line",
    ]) {
      expect(ti14, `LIMITS.md What TI14 misses: ${phrase}`).toContain(phrase);
    }

    const row = outputRow();
    for (const phrase of ["more than 5000 changed lines", "a changed line longer than 400 characters"]) {
      expect(row, `output.md TEST_INTEGRITY_TEXT_TRUNCATED row: ${phrase}`).toContain(phrase);
    }
  });
});
