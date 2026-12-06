import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FIXTURES } from "./helpers.js";

// ti17-assert-forms, AC-12. Reads docs/LIMITS.md as text; nothing the build adds is loaded. White space is folded to
// single spaces so a phrase wrapped over two lines still matches; code phrases are matched exactly. The nested example
// and the `assert E is E` form are built from parts, so this file holds no self-comparison as written.

const ROOT = new URL("../", `file://${FIXTURES}`);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");
const fold = (text: string) => text.replace(/\s+/g, " ");
const ASSERT = ["ass", "ert"].join("");
const ASSERT_EQUAL = ["assert", "Equal"].join("");
const NESTED = `self.${ASSERT_EQUAL}(a, self.${ASSERT_EQUAL}(c, c))`;
const OLD_OUT_OF_SCOPE = ["`node:assert`", "chai", "`assertIs`", "`assertEquals`"].join(", ");

/** From the `### What TI17 misses` heading to the next `### ` or `## ` heading. */
function ti17Misses(text: string): string {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l.startsWith("### What TI17 misses"));
  expect(at, "a `### What TI17 misses` heading").toBeGreaterThanOrEqual(0);
  let end = at + 1;
  while (end < lines.length && !(lines[end] as string).startsWith("### ") && !(lines[end] as string).startsWith("## "))
    end++;
  return lines.slice(at, end).join("\n");
}

const READ_SPELLINGS = [
  `${ASSERT}.strictEqual`,
  `${ASSERT}.deepStrictEqual`,
  `${ASSERT}.equal`,
  `${ASSERT}.deepEqual`,
  ".to.equal",
  ".to.eql",
  ".to.deep.equal",
  "assertIs",
  "assertEquals",
  `${ASSERT} E is E`,
];

const NEGATED = ["notStrictEqual", "notDeepStrictEqual", "notEqual", ".to.not.equal", ".not.to.equal", "assertIsNot"];

describe("docs/LIMITS.md says which self-comparison spellings TI17 reads and which it misses", () => {
  it("AC-12: What TI17 misses names the ten spellings read, drops the out-of-scope list, keeps .resolves and .rejects, names the negated spellings as not reported and names the nested second-argument miss", () => {
    const section = fold(ti17Misses(read("docs/LIMITS.md")));

    expect(
      READ_SPELLINGS.filter((s) => !section.includes(s)),
      "spellings read: not named",
    ).toEqual([]);
    expect(section, "the old out-of-scope list is gone").not.toContain(OLD_OUT_OF_SCOPE);
    expect(section, ".resolves is still named").toContain(".resolves");
    expect(section, ".rejects is still named").toContain(".rejects");
    expect(
      NEGATED.filter((s) => !section.includes(s)),
      "negated spellings: not named",
    ).toEqual([]);
    expect(section, "the nested example").toContain(NESTED);
    expect(section, "the nested miss is the second argument").toContain("second argument");
  });
});
