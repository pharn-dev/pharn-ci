import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// CORE-620 (TI03 reads a same-file top-level `const` alias), AC-10: docs/LIMITS.md says what the alias reading covers
// and names its misses, in the "Forms at the start of a line" bullet of "What TI03 misses".

const LIMITS = new URL("../../../docs/LIMITS.md", import.meta.url);

/** The bullet that starts `- **Forms at the start of a line.**` in the `### What TI03 misses` section. */
function formsBullet(text: string): string {
  const lines = text.split("\n");
  const start = lines.indexOf("### What TI03 misses");
  expect(start, "LIMITS.md has the What TI03 misses heading").toBeGreaterThan(-1);
  const after = lines.slice(start + 1);
  const end = after.findIndex((line) => line.startsWith("###"));
  const section = end === -1 ? after : after.slice(0, end);

  const at = section.findIndex((line) => line.startsWith("- **Forms at the start of a line.**"));
  expect(at, "the section has the Forms at the start of a line bullet").toBeGreaterThan(-1);
  const rest = section.slice(at + 1);
  const next = rest.findIndex((line) => line.startsWith("- **"));
  return [section[at], ...(next === -1 ? rest : rest.slice(0, next))].join("\n");
}

const REQUIRED = [
  "bound exactly once",
  "top-level `const`",
  "test index",
  "same way",
  "any other binding",
  "`let`",
  "`var`",
  "destructur",
  "alias of an alias",
  "another file",
  "bare spelling",
  "cond ? describe : describe.skip",
  "unavailable",
  "refused",
  "TI04 reads call lines only",
];

describe("CORE-620: LIMITS.md describes the const alias reading and its misses", () => {
  it("AC-10: the Forms at the start of a line bullet of What TI03 misses no longer calls the alias a CORE-620 follow-up and names the rule and every miss", () => {
    const bullet = formsBullet(readFileSync(LIMITS, "utf8"));
    expect(bullet).not.toContain("CORE-620");
    const lower = bullet.toLowerCase();
    for (const phrase of REQUIRED) {
      expect(lower.includes(phrase.toLowerCase()), `the bullet says "${phrase}"`).toBe(true);
    }
  });
});
