import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// CORE-591 (N6.3): the docs say what TI10 still misses or still blocks after the pipe-after-the-run exception and the
// quote reading. The docs are read inside the test bodies. A JSON escape is never written here as one: the phrase for
// it is assembled from parts.

const ROOT = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");
const collapse = (text: string) => text.replace(/\s+/g, " ").trim();

/** The lines of docs/LIMITS.md from the line after `### What TI10 misses` up to the next heading of level 1 to 3. */
function ti10MissesLines(): string[] {
  const lines = read("docs/LIMITS.md").split("\n");
  const start = lines.findIndex((line) => line.startsWith("### What TI10 misses"));
  expect(start, "the heading ### What TI10 misses").toBeGreaterThanOrEqual(0);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^#{1,3} /.test(line));
  return end === -1 ? rest : rest.slice(0, end);
}

/** The top-level bullets of a block of lines, each with its white space collapsed. */
function bullets(lines: readonly string[]): string[] {
  const out: string[] = [];
  let current: string[] | null = null;
  for (const line of lines) {
    if (line.startsWith("- ")) {
      if (current !== null) out.push(collapse(current.join(" ")));
      current = [line];
    } else if (current !== null) {
      current.push(line);
    }
  }
  if (current !== null) out.push(collapse(current.join(" ")));
  return out;
}

describe("CORE-591: docs/LIMITS.md, What TI10 misses", () => {
  it("AC-8: names the excused pipe, the honest pipes that still block, the values read without quotes and the quote gaps", () => {
    const lines = ti10MissesLines();
    const section = collapse(lines.join(" "));
    const has = (phrase: string, why: string) =>
      expect.soft(section.toLowerCase(), why).toContain(phrase.toLowerCase());

    // What it no longer says.
    expect.soft(section, "the renamed fixture").not.toContain("block-pipe-after-and-upload");
    expect.soft(section, "the No quote model bullet").not.toContain("**No quote model");
    expect.soft(section, "the Two false blocks bullet").not.toContain("**Two false blocks");
    const sentences = section.split(/(?<=\.) /);
    expect
      .soft(
        sentences.filter((sentence) => /(?:\bpipe|`\|`)s? anywhere\b/i.test(sentence)),
        "a sentence saying a single | anywhere in a test script counts",
      )
      .toEqual([]);

    // The excused pipe.
    has("a pipeline right after `&&` that follows a command that runs tests", "the excused pipeline");
    has("no command that runs tests and no `xargs`", "what the excused pipeline holds");
    has("counts as a test run by its words alone", "a test run is judged by its words");

    // The honest pipes that still block.
    has("a pipe after `;`", "a pipe after ;");
    has("a second upload pipeline", "a second upload pipeline");
    has("a pipe into `xargs`", "a pipe into xargs");
    has("a `>|` redirection", "a >| redirection");
    has("an upload in a value that holds round brackets or a shell control word", "brackets and control words");
    has("an edit of a script whose earlier pipe was excused into a pipe that is not", "the base and head price");

    // The values read without the quote reading.
    has("do not balance", "quotes that do not balance");
    has("a backslash outside quotes", "a backslash outside quotes");
    has(["a backslash followed by `", "u", "`"].join(""), "a backslash followed by the letter u");
    has("a `$` before a `'`", "a $ before a '");
    has("command substitution", "a command substitution");
    has("`$(`", "a command substitution with $(");
    has("backtick", "a command substitution with a backtick");
    has("`${`", "a parameter expansion");
    has("here-document", "a here-document");
    has("comment", "a comment");

    // What the quote reading leaves unread, and the shells.
    has("sh -c", "a command string handed to a shell");
    has("quotes are read as `sh` reads them", "the quote reading is sh's");
    has("`cmd.exe`", "cmd.exe");
    has("windows", "npm on Windows");
    has("`'` is not a quote", "' is not a quote under cmd.exe");

    // The coverage wrapper's own flag stays a false block.
    const wrapper = bullets(lines).filter((bullet) => bullet.includes("block-coverage-wrapper-exclude"));
    expect.soft(wrapper, "a bullet naming block-coverage-wrapper-exclude").toHaveLength(1);
    expect.soft(wrapper[0]?.toLowerCase() ?? "", "the same bullet calls it a false block").toContain("false block");
  });
});

describe("CORE-591: docs/checks/test-integrity.md and CHANGELOG.md", () => {
  it("AC-9: the TI10 row and one Unreleased line of the changelog say what is no longer counted", () => {
    const row = read("docs/checks/test-integrity.md")
      .split("\n")
      .find((line) => line.startsWith("| TI10 |"));
    expect(row, "the TI10 row of the signal table").toBeDefined();
    expect.soft(row ?? "", "the row names &&").toContain("&&");
    expect.soft(row ?? "", "the row names quotes").toContain("quotes");
    expect.soft(row ?? "", "the row says they are not counted").toContain("not counted");

    const lines = read("CHANGELOG.md").split("\n");
    const start = lines.findIndex((line) => line.startsWith("## [Unreleased]"));
    expect(start, "the Unreleased heading").toBeGreaterThanOrEqual(0);
    const rest = lines.slice(start + 1);
    const end = rest.findIndex((line) => line.startsWith("## ["));
    const unreleased = end === -1 ? rest : rest.slice(0, end);

    const items: Array<{ heading: string; text: string }> = [];
    let heading = "";
    for (const line of unreleased) {
      if (line.startsWith("### ")) {
        heading = line.slice("### ".length).trim();
      } else if (line.startsWith("- ")) {
        items.push({ heading, text: line });
      } else if (/^\s+\S/.test(line) && items.length > 0) {
        const last = items[items.length - 1];
        if (last !== undefined) last.text = `${last.text} ${line}`;
      }
    }
    const matches = items
      .map((item) => ({ heading: item.heading, text: collapse(item.text) }))
      .filter(
        (item) =>
          item.text.includes("CORE-591") &&
          item.text.includes("TI10") &&
          item.text.includes("upload piped after the run") &&
          item.text.includes("pipe inside quotes"),
      );
    expect(matches.length, "one Unreleased item names CORE-591 and TI10 and says both forms").toBeGreaterThan(0);
    for (const match of matches) {
      expect.soft(["Added", "Changed", "Fixed", "Security"], "the item's ### heading").toContain(match.heading);
    }
  });
});
