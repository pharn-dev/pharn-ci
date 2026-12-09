import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// CORE-589: the user documentation of the stale accept label. The files are read inside each test body.

const ROOT = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");
/** White space, line breaks included, collapsed to one space, so a sentence wrapped over lines reads as one. */
const flat = (text: string) => text.replace(/\s+/g, " ").trim();

/** The `### ` heading kinds under `## [0.13.0] - 2026-12-09` in CHANGELOG.md at the base commit 3019cf9f. */
const BASE_HEADINGS = ["### Added", "### Changed", "### Fixed", "### Security"];

/** The lines from the first line that starts with `start` up to the line before the next line matching `end`. */
function block(text: string, start: string, end: RegExp): string {
  const lines = text.split("\n");
  const from = lines.findIndex((line) => line.startsWith(start));
  if (from === -1) throw new Error(`no line starts with ${start}`);
  const rest = lines.slice(from + 1);
  const to = rest.findIndex((line) => end.test(line));
  return [lines[from], ...(to === -1 ? rest : rest.slice(0, to))].join("\n");
}

/** A bullet of a Markdown list: from `- **<title>**` to the next bullet, heading or blank line. */
const bullet = (text: string, title: string) => flat(block(text, `- **${title}**`, /^(- |#|\s*$)/));

describe("the documentation of the stale accept label", () => {
  it("AC-12: docs/LIMITS.md says what remains of `Not tied to a commit` and no longer says the label stays after a push", () => {
    const misses = block(read("docs/LIMITS.md"), "### What the accept label misses", /^#{1,3} /);
    const entry = bullet(misses, "Not tied to a commit.");
    expect(entry).not.toMatch(/label stays after a later push/i);
    expect(entry).not.toMatch(/until someone removes the label/i);
    for (const phrase of [
      "a push that lands seconds before",
      "a label carries no commit id",
      "read-only",
      "no run the push started reached the removal",
      "a later run that no push started",
      "knows no push time, only force pushes",
    ]) {
      expect(entry.toLowerCase(), phrase).toContain(phrase);
    }
    expect(entry).toMatch(/fork/i);
    expect(entry).toMatch(/skipped/i);
    expect(entry).toMatch(/cancelled/i);
    expect(entry).toContain("pr-number");
  });

  it("AC-12: docs/action.md's Accept label section says the label stops counting after a push, that the Action removes it, when it is looked at and what the removal needs", () => {
    const section = block(read("docs/action.md"), "## Accept label", /^## /);
    const text = flat(section);
    expect(text).not.toMatch(/a later push keeps the label/i);
    expect(text).toMatch(/stops counting after a push/i);
    expect(text).toMatch(/Action removes/i);
    expect(text).toContain("LIMITS.md");

    // A push run (`synchronize`) in block looks at the label also with no block finding.
    const looked = bullet(section, "When it is looked at.");
    expect(looked).toContain("synchronize");
    expect(looked).toMatch(/no block finding/i);

    // The removal needs pull-requests: write or issues: write.
    const token = bullet(section, "Token.");
    expect(token).toContain("pull-requests: write");
    expect(token).toContain("issues: write");
    expect(token).toMatch(/remov/i);
  });

  it("AC-12: the TEST_INTEGRITY_ACCEPT_IGNORED row of docs/output.md names the stale reason, and CHANGELOG.md has a CORE-589 line under an existing 0.13.0 heading", () => {
    const row = read("docs/output.md")
      .split("\n")
      .find((line) => line.startsWith("| `TEST_INTEGRITY_ACCEPT_IGNORED`"));
    expect(row).toBeTypeOf("string");
    expect(row).toMatch(/commits were pushed after the label was applied/i);

    const unreleased = block(read("CHANGELOG.md"), "## [0.13.0] - 2026-12-09", /^## \[/);
    const headings = unreleased.split("\n").filter((line) => line.startsWith("### "));
    for (const heading of headings) expect(BASE_HEADINGS, heading).toContain(heading);

    // The CORE-589 entry: its bullet, and the `###` heading it sits under.
    const lines = unreleased.split("\n");
    const at = lines.findIndex((line) => line.includes("CORE-589"));
    expect(at, "a line naming CORE-589").toBeGreaterThan(-1);
    let start = at;
    while (start > 0 && !lines[start]?.startsWith("- ")) start--;
    let end = at + 1;
    while (end < lines.length && /^\s+\S/.test(lines[end] ?? "")) end++;
    const entry = flat(lines.slice(start, end).join("\n"));
    expect(entry).toMatch(/remov/i);
    expect(entry).toMatch(/stale/i);
    expect(entry).toMatch(/label/i);
    const heading = lines
      .slice(0, start)
      .reverse()
      .find((line) => line.startsWith("### "));
    expect(BASE_HEADINGS).toContain(heading);
  });
});
