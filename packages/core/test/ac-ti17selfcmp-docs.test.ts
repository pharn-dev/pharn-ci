import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FIXTURES } from "./helpers.js";

// ti17-self-compare-2, AC-10. Reads the documentation as text; nothing the build adds is loaded. White space is folded
// to single spaces so a phrase wrapped over two lines still matches; prose is matched ignoring case.

const ROOT = new URL("../", `file://${FIXTURES}`);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");
const fold = (text: string) => text.replace(/\s+/g, " ").toLowerCase();
const PHRASE = "compared with itself";

/** The one line for which `holds` is true. */
function oneLine(text: string, label: string, holds: (line: string) => boolean): string {
  const lines = text.split("\n").filter(holds);
  expect(lines, `one line: ${label}`).toHaveLength(1);
  return lines[0] as string;
}

/** From the line that starts with `start` up to, not including, the next line for which `stop` holds. */
function sectionFrom(text: string, start: string, stop: (line: string) => boolean): string {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.startsWith(start));
  expect(at, `a line starts ${start}`).toBeGreaterThanOrEqual(0);
  let end = at + 1;
  while (end < lines.length && !stop(lines[end] as string)) end++;
  return lines.slice(at, end).join("\n");
}

/** The list items of a section: each `- ` line with its indented continuation lines, and each other non-blank line. */
function items(section: string): string[] {
  const out: string[] = [];
  for (const line of section.split("\n")) {
    if (line.trim() === "") continue;
    const continues = /^\s+\S/.test(line) && !/^\s*- /.test(line) && out.length > 0;
    if (continues) out[out.length - 1] += ` ${line.trim()}`;
    else out.push(line.trim());
  }
  return out;
}

describe("the docs say TI17 reports a value compared with itself", () => {
  it("AC-10: the TEST_INTEGRITY_TI17 row of output.md, the TI17 signal row and which-cheats-fail row of test-integrity.md and threat-model item 44 say compared with itself; the CHANGELOG 0.13.0 section names CORE-623 with no new message code", () => {
    const output = read("docs/output.md");
    const outputRow = oneLine(output, "`TEST_INTEGRITY_TI17` in docs/output.md", (l) =>
      l.includes("`TEST_INTEGRITY_TI17`"),
    );
    expect(fold(outputRow), "docs/output.md TEST_INTEGRITY_TI17 row").toContain(PHRASE);

    const checks = read("docs/checks/test-integrity.md");
    const signalRow = oneLine(checks, "starts `| TI17 |`", (l) => l.startsWith("| TI17 |"));
    expect(fold(signalRow), "test-integrity.md TI17 signal row").toContain(PHRASE);
    const cheatsRow = oneLine(
      checks,
      "which-cheats-fail row `| TI17 | fails | fails |`",
      (l) => !l.startsWith("| TI17 |") && l.includes("| TI17 | fails | fails |"),
    );
    expect(fold(cheatsRow), "test-integrity.md which-cheats-fail TI17 row").toContain(PHRASE);

    const threat = read("docs/THREAT-MODEL.md");
    const item44 = sectionFrom(threat, "44. **TI17", (l) => l.startsWith("45. "));
    expect(fold(item44), "THREAT-MODEL item 44").toContain(PHRASE);

    const changelog = read("CHANGELOG.md");
    const unreleased = sectionFrom(changelog, "## [0.13.0] - 2026-12-09", (l) => l.startsWith("## "));
    const named = items(unreleased).filter((item) => item.includes("CORE-623"));
    expect(named.length, "a 0.13.0 line names CORE-623").toBeGreaterThan(0);
    const matching = named.filter(
      (item) => item.includes("TI17") && fold(item).includes(PHRASE) && fold(item).includes("no new message code"),
    );
    expect(matching, "a CORE-623 line says TI17, compared with itself and no new message code").toHaveLength(1);
  });
});
