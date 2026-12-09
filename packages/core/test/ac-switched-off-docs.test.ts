import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FIXTURES } from "./helpers.js";

// Reads the documentation as text; nothing the build adds is loaded. Code phrases are matched exactly (case-sensitive),
// prose phrases ignoring case. Each phrase is its own string literal.

const ROOT = new URL("../", `file://${FIXTURES}`);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");

/** The one line that starts with `prefix`. */
function lineStarting(text: string, prefix: string): string {
  const lines = text.split("\n").filter((l) => l.startsWith(prefix));
  expect(lines, `one line starts ${prefix}`).toHaveLength(1);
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

/** A LIMITS section: from its `### What <id> misses` heading to the next `### ` or `## ` heading. */
const limitsSection = (limits: string, id: string) =>
  sectionFrom(limits, `### What ${id} misses`, (l) => l.startsWith("### ") || l.startsWith("## "));

type Phrase = { code: string } | { prose: string };

function missing(text: string, phrases: readonly Phrase[]): string[] {
  const lower = text.toLowerCase();
  return phrases
    .filter((p) => ("code" in p ? !text.includes(p.code) : !lower.includes(p.prose.toLowerCase())))
    .map((p) => ("code" in p ? p.code : p.prose));
}

const TI06_MISSES: Phrase[] = [
  { code: "soft(() => expect(...))" },
  { code: "1 === 2" },
  { code: "false && x" },
  { prose: "a variable or constant holding" },
  { prose: "parenthesized literal" },
  { prose: "ternary" },
  { code: "while (false)" },
  { code: "switch" },
  { code: "if (true)" },
  { prose: "counted, not traced" },
];

const TI03_MISSES: Phrase[] = [
  { code: "({ skip }) => skip()" },
  { prose: "not the callback's first parameter" },
  { code: "self.skipTest()" },
  { prose: "through a helper" },
  { code: "node:test" },
  { code: "os.Exit" },
  { code: "setupFiles" },
  { code: "pytest.raises(SystemExit)" },
  { prose: "mocked" },
  { code: 'if __name__ == "__main__":' },
];

const TI17_MISSES: Phrase[] = [
  { prose: "import rename" },
  { prose: "ignores scope" },
  { prose: "shadowing in Python" },
  { prose: "a file other than the test file" },
];

describe("the docs name the four switched-off forms, their misses and their known false positives", () => {
  it("AC-10: the test-integrity table, LIMITS, THREAT-MODEL residual 15 and the CHANGELOG 0.13.0 section name the new TI06, TI03 and TI17 forms and every out-of-scope miss", () => {
    const table = read("docs/checks/test-integrity.md");
    const ti06Row = lineStarting(table, "| TI06 |");
    const ti03Row = lineStarting(table, "| TI03 |");
    const ti17Row = lineStarting(table, "| TI17 |");
    expect(
      missing(ti06Row, [{ prose: "an assertion moved under a condition that is always false" }]),
      "TI06 row",
    ).toEqual([]);
    expect(
      missing(ti03Row, [
        { code: "ctx.skip()" },
        { code: "this.skip()" },
        { code: "process.exit" },
        { code: "os._exit" },
        { code: "sys.exit" },
      ]),
      "TI03 row",
    ).toEqual([]);
    expect(missing(ti17Row, [{ prose: "a local binding that shadows the runner's name" }]), "TI17 row").toEqual([]);

    const limits = read("docs/LIMITS.md");
    expect(missing(limits, [{ code: "soft(() => expect(...))" }]), "LIMITS").toEqual([]);
    expect(missing(limitsSection(limits, "TI06"), TI06_MISSES), "What TI06 misses").toEqual([]);
    expect(missing(limitsSection(limits, "TI03"), TI03_MISSES), "What TI03 misses").toEqual([]);
    expect(missing(limitsSection(limits, "TI17"), TI17_MISSES), "What TI17 misses").toEqual([]);

    const threat = read("docs/THREAT-MODEL.md");
    const residual15 = sectionFrom(threat, "15. **TI03 and TI04", (l) => l.startsWith("16. "));
    expect(
      missing(residual15, [
        { code: "conftest.py" },
        { code: "vitest.setup" },
        { code: "jest.setup" },
        { code: "setupTests" },
      ]),
      "THREAT-MODEL residual 15",
    ).toEqual([]);

    const changelog = read("CHANGELOG.md");
    const unreleased = sectionFrom(changelog, "## [0.13.0] - 2026-12-09", (l) => l.startsWith("## "));
    expect(
      missing(unreleased, [
        { prose: "always false" },
        { code: "ctx.skip()" },
        { code: "this.skip()" },
        { prose: "shadows" },
        { code: "process.exit" },
      ]),
      "CHANGELOG 0.13.0",
    ).toEqual([]);
  });
});
