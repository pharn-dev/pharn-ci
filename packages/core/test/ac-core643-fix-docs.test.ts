import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// CORE-643 review fixes, AC-3: docs/LIMITS.md, "What TI12 misses", says what the review fixes report now and what is
// still missed. The file is read inside the test body. The section is cut into blocks (the intro paragraphs and each
// bullet with its wrapped lines), Markdown code and emphasis marks are dropped and whitespace is collapsed. A claim the
// section must make is looked for in one block; a claim it must no longer make is looked for in one sentence.

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));

/** `text` as plain lower-case words: backticks and asterisks dropped, every run of whitespace one space. */
const plain = (text: string) =>
  text.replace(/[`*]/g, "").replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();

/** The lines from the one starting with `start` up to, not including, the first later line `end` matches. */
function between(text: string, start: string, end: RegExp): string {
  const lines = text.split("\n");
  const first = lines.findIndex((line) => line.startsWith(start));
  if (first < 0) throw new Error(`no line starts with ${start}`);
  const after = lines.slice(first + 1).findIndex((line) => end.test(line));
  return lines.slice(first + 1, after < 0 ? lines.length : first + 1 + after).join("\n");
}

/** The section's paragraphs and bullets, each as plain words. */
function blocksOf(section: string): string[] {
  const blocks: string[][] = [];
  let current: string[] | null = null;
  for (const line of section.split("\n")) {
    if (line.trim() === "") {
      current = null;
    } else if (line.startsWith("- ") || current === null) {
      current = [line];
      blocks.push(current);
    } else {
      current.push(line);
    }
  }
  return blocks.map((block) => plain(block.join(" ")));
}

const sentencesOf = (blocks: readonly string[]) => blocks.flatMap((block) => block.split(/\.\s+/));

/** "reported" said of something, not "not reported". */
const reported = (text: string) => /(?<!\bnot )(?<!\bnever )\breported\b/.test(text);

describe("docs/LIMITS.md: what TI12 reports after the review fixes", () => {
  it("AC-3: What TI12 misses says what the five review fixes report, drops what they replace, and keeps the run-time misses", () => {
    const section = between(readFileSync(join(ROOT, "docs/LIMITS.md"), "utf8"), "### What TI12 misses", /^#{1,3} /);
    const blocks = blocksOf(section);
    const sentences = sentencesOf(blocks);
    const someBlock = (test: (block: string) => boolean) => blocks.some(test);
    const someSentence = (test: (sentence: string) => boolean) => sentences.some(test);
    const all = plain(section);

    // R3: decorator lines.
    expect
      .soft(all.includes("first decorator line"), "a definition's lines start at its first decorator line")
      .toBe(true);
    expect
      .soft(
        someSentence((s) => s.includes("decorator lines") && s.includes("not reported")),
        "no sentence says an edit to only the decorator lines is not reported",
      )
      .toBe(false);

    // R2: a member the class body does not define.
    expect
      .soft(
        someBlock(
          (b) =>
            b.includes("class attribute") &&
            reported(b) &&
            b.includes("outside") &&
            b.includes("method") &&
            b.includes("nested class") &&
            b.includes("added"),
        ),
        "a class attribute is reported when a changed line lies in the class outside its methods and nested classes, or when the file is added",
      )
      .toBe(true);
    expect
      .soft(
        someSentence(
          (s) => s.includes("class attribute") && s.includes("patched through the class") && s.includes("not reported"),
        ),
        "no sentence says a class attribute patched through the class is not reported",
      )
      .toBe(false);
    expect
      .soft(
        someBlock((b) => b.includes("base class") && b.includes("inherit") && reported(b)),
        "a member the class body does not define is reported in a class with a base class, because it may be inherited",
      )
      .toBe(true);
    expect
      .soft(
        someSentence((s) => s.includes("inherit") && /not reported|missed|a miss/.test(s)),
        "no sentence says an inherited member is not reported or missed",
      )
      .toBe(false);

    // R4: names bound again and star imports.
    expect
      .soft(
        someBlock((b) => b.includes("bound again") && reported(b)),
        "a name bound again by another top-level statement is reported",
      )
      .toBe(true);
    expect
      .soft(
        someBlock((b) => b.includes("star import") && /\b(every|any|all)\b/.test(b) && reported(b)),
        "every name looked up in a file with a star import is reported",
      )
      .toBe(true);
    expect
      .soft(
        someSentence((s) => /\b(bound|binds) again\b/.test(s) && s.includes("read through") && s.includes("alone")),
        "no sentence says a name bound again is read through its top-level definition or import alone",
      )
      .toBe(false);

    // R1: a changed file under another source root.
    expect
      .soft(
        someBlock((b) => b.includes("ends with") && b.includes("layout guess") && b.includes("import") && reported(b)),
        "a patch of an imported name is reported when a changed Python file's path ends with the module's path the layout guess does not name",
      )
      .toBe(true);

    // R5: the file a finding names.
    expect
      .soft(
        someSentence((s) => s.includes("finding") && s.includes("module prefix") && s.includes("changed file")),
        "a finding names the changed file the patch target's module prefix names",
      )
      .toBe(true);
    expect
      .soft(
        someSentence((s) => /\bcan name\b[^.]*\b(another file|holds the patched definition)/.test(s)),
        "no sentence says a finding can name the file that holds the patched definition",
      )
      .toBe(false);

    // Kept: names made at run time.
    expect.soft(all.includes("made at run time"), "the entry on names made at run time stays").toBe(true);
  });
});
