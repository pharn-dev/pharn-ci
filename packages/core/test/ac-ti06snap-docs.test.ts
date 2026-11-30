import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// CORE-619 (TI06 snapshot laundering): docs/LIMITS.md no longer lists a value replaced by a snapshot matcher as an
// open follow-up, and its "What TI06 misses" section names the Python syrupy form TI06 still does not report.

const ROOT = new URL("../../../", import.meta.url);
const HEADING = "### What TI06 misses";

/** The lines from the `### What TI06 misses` heading up to (not including) the next heading of level 1 to 3. */
function ti06MissesSection(text: string): string {
  const lines = text.split("\n");
  const start = lines.findIndex((l) => l.trim() === HEADING);
  expect(start, `docs/LIMITS.md has the heading ${HEADING}`).toBeGreaterThanOrEqual(0);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^#{1,3}\s/.test(l));
  return (end === -1 ? rest : rest.slice(0, end)).join("\n");
}

describe("docs/LIMITS.md: the snapshot replacement is TI06's, and syrupy is a named miss", () => {
  it("AC-7: docs/LIMITS.md no longer contains 'follow-up CORE-619', and its What TI06 misses section names the pytest syrupy form assert x == snapshot", () => {
    const text = readFileSync(new URL("docs/LIMITS.md", ROOT), "utf8");
    expect(text).not.toContain("follow-up CORE-619");
    const section = ti06MissesSection(text);
    expect(section).toContain("assert x == snapshot");
    expect(section).toMatch(/syrupy/i);
  });
});
