import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// CORE-621: docs/LIMITS.md says what TI10 and TI11 now read of positional test files and names what they still miss.

const ROOT = new URL("../../../", import.meta.url);

/** The section of `text` from the heading line `heading` to the next `###` heading, white space collapsed. */
function section(text: string, heading: string): string {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const start = lines.findIndex((line) => line.trim() === heading);
  expect(start, `docs/LIMITS.md has the heading ${heading}`).toBeGreaterThanOrEqual(0);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^#{1,3} /.test(line));
  return (end < 0 ? rest : rest.slice(0, end)).join(" ").replace(/\s+/g, " ");
}

describe("CORE-621: docs/LIMITS.md", () => {
  it("AC-21: no follow-up marker is left; TI10 reads positional test files at base, TI11 warns on an added named-files step, and the misses are named", () => {
    const text = readFileSync(new URL("docs/LIMITS.md", ROOT), "utf8");
    expect(text, "no follow-up CORE-621 marker, wrapped or not").not.toMatch(/follow-up\s+CORE-621/);

    const ti10 = section(text, "### What TI10 misses");
    const ti11 = section(text, "### What TI11 misses");
    const both = `${ti10} ${ti11}`;

    expect(ti10, "TI10: a positional test file or directory").toMatch(/positional test file or directory/i);
    expect(ti10, "TI10: after a listed runner").toMatch(/listed runner/i);
    expect(ti10, "TI10: in a test script present at base").toMatch(/present at base/i);
    expect(ti10, "TI10: read as a path filter").toMatch(/read as a path filter/i);

    expect(ti11, "TI11: an added step that runs only named test files is a warn").toMatch(
      /added step that runs only named test files[\s\S]{0,200}?\bwarn\b|\bwarn\b[\s\S]{0,200}?added step that runs only named test files/i,
    );

    const misses: Array<[string, RegExp]> = [
      ["a new script key", /new script key/i],
      ["a base that already had a filter", /base that already had a filter/i],
      ["a bare-word pattern such as `jest cart`", /`jest cart`/],
      ["a narrow glob such as `src/one*.test.ts`", /`src\/one\*\.test\.ts`/],
      ["a run split into directories that do not cover every test", /director(?:y|ies)[^.]*cover every test/i],
      ["runners outside the list", /runners outside the list/i],
      ["`--spec`", /`--spec`/],
      ["a flag written in quotes", /flag written in quotes/i],
      ["`vitest related`", /`vitest related`/],
      ["`go test` packages", /`go test`/],
      ["`--cov` followed by a test-named path", /`--cov`\s+followed by a test-named path/i],
    ];
    for (const [label, pattern] of misses) expect(both, `the misses name ${label}`).toMatch(pattern);

    expect(ti11, "TI11: directories and globs are not judged").toMatch(/directories and globs/i);
    expect(ti11, "TI11: a full run in an unchanged workflow").toMatch(/full run in an unchanged workflow/i);
  });
});
