import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// CORE-400 F4 (AC-3). docs/LIMITS.md's "What TI03 misses" section, read as text. The entry "Python aliases from
// top-level imports only" no longer says that a side with no text uses the other side's index entry; it says that a
// base side with no text gives the removed lines no aliases, so only literal spellings are read there, and that a head
// side with no text reads its added lines with the base side's aliases because a pull request controls the size of its
// own head file. The entry "A base the Python index did not give" says that a base side the sources dropped also gives
// the line reading no aliases for the removed lines, so an aliased skip the change only moves or respells counts as
// added. Each statement is looked for inside one sentence of its entry, with the words it must hold; the wording
// around them is free.

const LIMITS = fileURLToPath(new URL("../../../docs/LIMITS.md", import.meta.url));
const HEADING = "### What TI03 misses";

/** The section from its heading to the next heading of level 2 or 3. */
function section(): string {
  const text = readFileSync(LIMITS, "utf8").replace(/\r\n/g, "\n");
  const start = text.indexOf(`\n${HEADING}\n`);
  if (start === -1) throw new Error(`docs/LIMITS.md has no "${HEADING}" heading`);
  const rest = text.slice(start + 1 + HEADING.length);
  const end = rest.search(/\n#{2,3} /);
  return end === -1 ? rest : rest.slice(0, end);
}

/** The section's bullets, whitespace folded, backticks and emphasis markers dropped (case kept). */
function bullets(body: string): string[] {
  return body
    .split(/\n- /)
    .map((b) => b.replace(/[`*]/g, "").replace(/\s+/g, " ").trim())
    .filter((b) => b !== "");
}

/**
 * The one bullet that is the entry `name` (case folded): the bullet that starts with it, or, when no bullet starts with
 * it, the bullet that holds it; fails when none or more than one does.
 */
function entry(list: string[], name: string): string {
  const key = name.toLowerCase();
  const starting = list.filter((b) => b.toLowerCase().startsWith(key));
  const found = starting.length > 0 ? starting : list.filter((b) => b.toLowerCase().includes(key));
  expect(found.length, `exactly one bullet of the section is the entry "${name}"`).toBe(1);
  return found[0] as string;
}

/** The entry's sentences, lower case. A sentence ends at `.` or `;` followed by a space and a capital letter. */
function sentences(bullet: string): string[] {
  return bullet
    .split(/(?<=[.;:])\s+(?=[A-Z])/)
    .map((s) => s.toLowerCase())
    .filter((s) => s !== "");
}

const BASE_NO_TEXT = /\bbase( side)? (with no text|without text|that has no text|has no text|with no text at all)/;
const HEAD_NO_TEXT = /\bhead( side)? (with no text|without text|that has no text|has no text|with no text at all)/;
const NO_ALIASES = /\bno alias(es)?\b|\bwithout (any )?alias(es)?\b/;

describe("CORE-400 F4: docs/LIMITS.md states that removed lines are read with the merge-base aliases only", () => {
  it("AC-3: the What TI03 misses section states the base-side rule, the kept head-side rule and its reason in the Python aliases entry, and the dropped base in the entry on a base the Python index did not give", () => {
    const list = bullets(section());
    expect(list.length, "the section has bullets").toBeGreaterThan(3);

    // The entry "Python aliases from top-level imports only".
    const aliases = entry(list, "Python aliases from top-level imports only");
    const aliasText = aliases.toLowerCase();
    expect(aliasText, "it no longer says that a side with no text uses the other side's index entry").not.toMatch(
      /\bside with no text[^.;]*\buses the other side'?s\b/,
    );
    expect(aliasText, "it no longer says that a side uses the other side's index entry").not.toContain(
      "uses the other side's index entry",
    );
    const aliasSentences = sentences(aliases);
    const baseRule = aliasSentences.filter(
      (s) =>
        BASE_NO_TEXT.test(s) && /\bremoved lines?\b/.test(s) && NO_ALIASES.test(s) && /\bliteral spellings?\b/.test(s),
    );
    expect(
      baseRule.length,
      "a sentence says that a base side with no text gives the removed lines no aliases, so only literal spellings are read there",
    ).toBeGreaterThan(0);
    const headRule = aliasSentences.filter(
      (s) => HEAD_NO_TEXT.test(s) && /\badded lines?\b/.test(s) && /\bbase( side)?'s alias(es)?\b/.test(s),
    );
    expect(
      headRule.length,
      "a sentence says that a head side with no text reads its added lines with the base side's aliases",
    ).toBeGreaterThan(0);
    expect(aliasText, "it gives the reason: a pull request controls the size of its own head file").toMatch(
      /\bpull request controls the size of its own head file\b/,
    );

    // The entry "A base the Python index did not give".
    const notGiven = entry(list, "A base the Python index did not give");
    const droppedRule = sentences(notGiven).filter(
      (s) =>
        /\b(the (test )?sources dropped|dropped by the (test )?sources|the (test )?sources drop)\b/.test(s) &&
        /\bno aliases for the removed lines\b/.test(s),
    );
    expect(
      droppedRule.length,
      "a sentence says that a base side the sources dropped also gives the line reading no aliases for the removed lines",
    ).toBeGreaterThan(0);
    expect(
      droppedRule.some((s) => /\bmoves or respells\b/.test(s) && /\bcounts as added\b/.test(s)),
      "the same sentence says that an aliased skip the change only moves or respells counts as added",
    ).toBe(true);
  });
});
