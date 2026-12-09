import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// CORE-645: the product documents name the Python endswith and startswith pairs TI06 now reads as one exact
// assertion, the two other forms that give no finding, and that every other combination of looser assertions stays
// a finding.

const ROOT = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");

/** The lines after the heading `heading` up to (not including) the next heading of level 1 to 3. */
function sectionAfter(text: string, heading: string, file: string): string {
  const lines = text.split("\n");
  const start = lines.findIndex((l) => l.trim() === heading);
  expect(start, `${file} has the heading ${heading}`).toBeGreaterThanOrEqual(0);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^#{1,3}\s/.test(l));
  return (end === -1 ? rest : rest.slice(0, end)).join("\n");
}

/** The top-level `- ` entries of a markdown section, each with its continuation and nested lines. */
function entries(section: string): string[] {
  const out: string[] = [];
  let open = false;
  for (const line of section.split("\n")) {
    if (line.startsWith("- ")) {
      out.push(line);
      open = true;
    } else if (open && /^\s+\S/.test(line)) out[out.length - 1] += `\n${line}`;
    else open = false;
  }
  return out.map((e) => e.replace(/\s+/g, " "));
}

/** The text of `### Per-signal precision at block (2026-12-01)` after its per-signal table, before the next heading. */
function afterPerSignalTable(text: string): string {
  const section = sectionAfter(text, "### Per-signal precision at block (2026-12-01)", "docs/PRECISION.md");
  const lines = section.split("\n");
  const header = lines.findIndex((l) => l.startsWith("| Signal |"));
  expect(header, "the section holds the per-signal table").toBeGreaterThanOrEqual(0);
  let end = header;
  while (end < lines.length && (lines[end] ?? "").startsWith("|")) end += 1;
  return lines.slice(end).join("\n");
}

describe("the product documents name TI06's Python endswith and startswith pairs", () => {
  it("AC-3: docs/LIMITS.md What TI06 misses holds an entry naming the four forms, the pair conditions, why the other two give no finding, and that every other combination stays a finding", () => {
    const section = sectionAfter(read("docs/LIMITS.md"), "### What TI06 misses", "docs/LIMITS.md");
    const entry = entries(section).find((e) => e.includes("endswith") && e.includes("startswith"));
    expect(entry, "an entry names endswith and startswith").toBeDefined();
    const text = entry ?? "";
    // The four forms.
    expect(text).toContain("endswith");
    expect(text).toContain("startswith");
    expect(text).toMatch(/>=\s*n/);
    expect(text).toMatch(/<=\s*n/);
    expect(text).toMatch(/len\(x\)\s*==\s*n/);
    expect(text).toMatch(/membership/i);
    // The two pairs read as one exact assertion only on the same subject with the second literal written twice.
    expect(text).toMatch(/one exact assertion/i);
    expect(text).toMatch(/same subject/i);
    expect(text).toMatch(/written twice/i);
    // Why the other two forms give no finding.
    expect(text).toMatch(/neutral/i);
    expect(text).toMatch(/strong/i);
    expect(text).toMatch(/no finding/i);
    // Everything else stays a finding.
    expect(text).toMatch(/(every|any) other combination of looser assertions/i);
    expect(text).toMatch(/(stays|remains|is still) a finding/i);
  });

  it("AC-3: the 0.13.0 section of CHANGELOG.md holds a line naming TI06 with endswith and startswith", () => {
    const text = read("CHANGELOG.md");
    const lines = text.split("\n");
    const start = lines.findIndex((l) => l.trim() === "## [0.13.0] - 2026-12-09");
    expect(start, "CHANGELOG.md has ## [0.13.0] - 2026-12-09").toBeGreaterThanOrEqual(0);
    const rest = lines.slice(start + 1);
    const end = rest.findIndex((l) => l.startsWith("## ["));
    const unreleased = (end === -1 ? rest : rest.slice(0, end)).join("\n");
    const hit = entries(unreleased).filter(
      (e) => /\bTI06\b/.test(e) && e.includes("endswith") && e.includes("startswith"),
    );
    expect(hit.length, "a 0.13.0 line names TI06, endswith and startswith").toBeGreaterThanOrEqual(1);
  });

  it("AC-3: docs/PRECISION.md, below the per-signal table of 2026-12-01, names python-poetry/poetry#10877 and pass-py-endswith-pair and says the shape gives no TI06 finding now", () => {
    const after = afterPerSignalTable(read("docs/PRECISION.md"));
    const paragraphs = after
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s+/g, " ").trim())
      .filter((p) => p !== "");
    const paragraph = paragraphs.find((p) => p.includes("python-poetry/poetry#10877"));
    expect(paragraph, "a paragraph below the table names python-poetry/poetry#10877").toBeDefined();
    const text = paragraph ?? "";
    expect(text).toContain("pass-py-endswith-pair");
    expect(text).toMatch(/no TI06 (finding|signal|warn)|TI06 (no longer|does not) (report|fire|flag|warn)/i);
  });
});
