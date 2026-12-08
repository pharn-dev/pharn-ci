import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// CORE-592 (pi01-invisible-chars-2), AC-19 to AC-21: the documentation of PI01's wider character list, read as text.
// Each part is read with its whitespace folded to single spaces, so a line wrap never splits a phrase looked for.

const read = (path: string) =>
  readFileSync(fileURLToPath(new URL(`../../../${path}`, import.meta.url)), "utf8").replace(/\r\n/g, "\n");
const fold = (text: string) => text.replace(/\s+/g, " ").trim();

/** docs/LIMITS.md's "Not every invisible character" bullet of the prompt-injection section, to the next `- **` bullet. */
function limitsEntry(): string {
  const text = read("docs/LIMITS.md");
  const heading = "\n## Prompt-injection scan\n";
  const sectionStart = text.indexOf(heading);
  if (sectionStart === -1) throw new Error("docs/LIMITS.md has no prompt-injection section");
  const rest = text.slice(sectionStart + heading.length);
  const sectionEnd = rest.search(/\n## /);
  const section = sectionEnd === -1 ? rest : rest.slice(0, sectionEnd);
  const marker = "**Not every invisible character.**";
  const start = section.indexOf(marker);
  if (start === -1) throw new Error("the prompt-injection section has no Not every invisible character entry");
  const after = section.slice(start + marker.length);
  const end = after.search(/\n- \*\*/);
  return fold(marker + (end === -1 ? after : after.slice(0, end)));
}

/** The CHANGELOG bullets of the Unreleased section, each with the `###` heading it stands under. */
function unreleasedBullets(): { heading: string; text: string }[] {
  const text = read("CHANGELOG.md");
  const start = text.indexOf("\n## [Unreleased]");
  if (start === -1) throw new Error("CHANGELOG.md has no Unreleased section");
  const rest = text.slice(start + 1);
  const next = rest.indexOf("\n## [");
  const section = next === -1 ? rest : rest.slice(0, next);
  const bullets: { heading: string; text: string }[] = [];
  let heading = "";
  let current: string[] | null = null;
  const close = () => {
    if (current !== null) bullets.push({ heading, text: fold(current.join(" ")) });
    current = null;
  };
  for (const line of section.split("\n").slice(1)) {
    if (line.startsWith("### ")) {
      close();
      heading = line.slice(4).trim();
    } else if (line.startsWith("- ")) {
      close();
      current = [line.slice(2)];
    } else if (line.trim() === "" || line.startsWith("#")) {
      close();
    } else if (current !== null) {
      current.push(line);
    }
  }
  close();
  return bullets;
}

describe("CORE-592: the docs describe PI01's default-ignorable code points", () => {
  it("AC-19: the LIMITS entry no longer says the Hangul fillers, U+034F, U+2028 and U+2029 are missed, and names what still passes, each with its reason", () => {
    const entry = limitsEntry();
    expect(entry, "the old not-on-the-list sentence is gone").not.toContain("not on PI01's list");
    const wanted = [
      "U+17B4 and U+17B5",
      "Khmer",
      "U+180B to U+180D and U+180F",
      "Mongolian",
      "U+1BCA0 to U+1BCA3",
      "shorthand",
      "U+1D173 to U+1D17A",
      "music",
      "U+115F directly before a medial vowel jamo",
      "U+1160 directly after a leading consonant jamo",
      "U+115F U+1160",
      "U+FE0E",
      "U+FE0F",
      "`Emoji`",
      "`#`",
      "`*`",
      "U+FE00 to U+FE0D",
      "U+E0100 to U+E01EF",
      "ideograph",
    ];
    const missing = wanted.filter((phrase) => !entry.includes(phrase));
    expect(missing, "phrases the entry must hold").toEqual([]);
  });

  it("AC-20: the PI01 row of docs/checks/prompt-injection.md names the variation selectors, Hangul fillers, U+034F, U+2028, U+2029 and the reserved and deprecated code points, with the shapes that pass", () => {
    const rows = read("docs/checks/prompt-injection.md")
      .split("\n")
      .filter((line) => line.startsWith("| PI01 |"));
    expect(rows, "one PI01 row").toHaveLength(1);
    const row = rows[0] ?? "";
    const wanted = [
      "variation selectors",
      "U+FE00 to U+FE0F",
      "U+E0100 to U+E01EF",
      "Hangul fillers",
      "U+3164",
      "U+FFA0",
      "U+115F",
      "U+1160",
      "combining grapheme joiner U+034F",
      "U+2028",
      "U+2029",
      "reserved default-ignorable",
      "deprecated",
      "medial vowel jamo",
      "leading consonant jamo",
      "emoji",
      "ideograph",
    ];
    const missing = wanted.filter((phrase) => !row.includes(phrase));
    expect(missing, "phrases the PI01 row must hold").toEqual([]);
  });

  it("AC-21: one Unreleased bullet under an existing heading names PI01 and CORE-592, the newly read characters, and that a pull request that passed before can now be blocked", () => {
    const bullets = unreleasedBullets();
    const existing = ["Added", "Changed", "Fixed", "Security"];
    const headings = [...new Set(bullets.map((b) => b.heading))];
    expect(
      headings.filter((h) => !existing.includes(h)),
      "no new heading kind in Unreleased",
    ).toEqual([]);
    const entries = bullets.filter((b) => b.text.includes("CORE-592"));
    expect(entries, "one bullet names CORE-592").toHaveLength(1);
    const entry = entries[0] ?? { heading: "", text: "" };
    expect(existing, "the bullet stands under an existing heading").toContain(entry.heading);
    const wanted = ["PI01", "variation selectors", "Hangul fillers", "line separators", "passed before", "blocked"];
    const missing = wanted.filter((phrase) => !entry.text.includes(phrase));
    expect(missing, "phrases the bullet must hold").toEqual([]);
  });
});
