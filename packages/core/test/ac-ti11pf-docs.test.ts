import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// ti11-total-path-filter, AC-19. The documents are read inside the test body.

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const read = (path: string) => readFileSync(`${ROOT}${path}`, "utf8").split("\n");

/** The one line of `lines` that `match` selects. */
function oneLine(lines: readonly string[], label: string, match: (line: string) => boolean): string {
  const found = lines.filter(match);
  if (found.length !== 1) throw new Error(`${label}: ${found.length} lines, expected 1`);
  return found[0] as string;
}

/** The lines from the first line starting `from` up to (without) the next line starting `to`. */
function span(lines: readonly string[], label: string, from: string, to: string): string[] {
  const start = lines.findIndex((l) => l.startsWith(from));
  if (start === -1) throw new Error(`${label}: no line starting ${from}`);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => l.startsWith(to));
  return [lines[start] as string, ...(end === -1 ? rest : rest.slice(0, end))];
}

/** The list items of `lines`: a line starting `- ` with the indented lines under it, trimmed and joined with spaces. */
function items(lines: readonly string[]): string[] {
  const out: string[][] = [];
  let current: string[] | null = null;
  for (const line of lines) {
    if (line.startsWith("- ")) {
      current = [line];
      out.push(current);
    } else if (current !== null && /^\s+\S/.test(line)) {
      current.push(line);
    } else if (line.trim() !== "") {
      current = null;
    }
  }
  return out.map((b) => b.map((l) => l.trim()).join(" "));
}

const joined = (lines: readonly string[]) => lines.map((l) => l.trim()).join(" ");

describe("the documents name the TI11 path filter rule", () => {
  it("AC-19: the output code row and the signal table row say matches every path, threat-model C7 and residual 14 say could not be read in full, and the Unreleased changelog names CORE-622", () => {
    const output = oneLine(read("docs/output.md"), "docs/output.md TI11 row", (l) =>
      l.includes("`TEST_INTEGRITY_TI11`"),
    );
    expect(output, "docs/output.md TI11 row").toContain("matches every path");
    expect(output, "docs/output.md TI11 row keeps its pinned text").toContain(
      "a removed test command or `pull_request` trigger (`error` in mode `block`",
    );

    const signalRow = oneLine(read("docs/checks/test-integrity.md"), "test-integrity.md TI11 row", (l) =>
      l.startsWith("| TI11 |"),
    );
    expect(signalRow, "docs/checks/test-integrity.md TI11 row").toContain("matches every path");

    const threat = read("docs/THREAT-MODEL.md");
    const c7 = oneLine(threat, "THREAT-MODEL C7 row", (l) => l.startsWith("| C7 "));
    expect(c7, "THREAT-MODEL row C7").toContain("could not be read in full");
    const residual14 = joined(span(threat, "THREAT-MODEL residual 14", "14. ", "15. "));
    expect(residual14, "THREAT-MODEL residual 14").toContain("could not be read in full");

    const unreleased = span(read("CHANGELOG.md"), "CHANGELOG Unreleased", "## [Unreleased]", "## ");
    const entries = items(unreleased.slice(1)).filter(
      (e) => e.includes("CORE-622") && e.includes("TI11") && e.includes("no new message code"),
    );
    expect(entries.length, "an Unreleased entry naming CORE-622, TI11 and no new message code").toBeGreaterThan(0);
  });
});
