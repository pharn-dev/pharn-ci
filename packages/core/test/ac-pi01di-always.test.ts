import { describe, expect, it } from "vitest";

// CORE-592 (pi01-invisible-chars-2), AC-1, AC-2, AC-3, AC-15 and AC-16: the code points PI01 flags wherever they stand
// (U+034F, U+2028, U+2029, U+3164, U+FFA0, the deprecated format characters U+206A to U+206F and the reserved
// default-ignorable code points), and the default-ignorable code points it never flags. scanInvisible is loaded inside
// each test body. Every character is built from its code point (`cp`), so this file holds none.

const cp = (...codes: number[]) => String.fromCodePoint(...codes);
const plain = { bomAllowed: false, locale: false };
const inLocale = { bomAllowed: false, locale: true };

async function load() {
  const { scanInvisible } = await import("../src/injection/unicode.js");
  return scanInvisible;
}

/** The five code points flagged wherever they stand, with the name each finding gives. */
const ALWAYS: [number, string][] = [
  [0x034f, "combining grapheme joiner U+034F"],
  [0x2028, "line separator U+2028"],
  [0x2029, "paragraph separator U+2029"],
  [0x3164, "Hangul filler U+3164"],
  [0xffa0, "halfwidth Hangul filler U+FFA0"],
];

describe("CORE-592: PI01 flags U+034F, U+2028, U+2029, the Hangul fillers and the reserved code points", () => {
  it("AC-1: a, one of U+034F U+2028 U+2029 U+3164 U+FFA0, b gives count 1 and that code point's name, with locale false and true", async () => {
    const scanInvisible = await load();
    const seen: unknown[] = [];
    const wanted: unknown[] = [];
    for (const [code, name] of ALWAYS) {
      const line = `a${cp(code)}b`;
      seen.push({ name, locale: false, result: scanInvisible(line, plain) });
      wanted.push({ name, locale: false, result: { first: name, count: 1 } });
      seen.push({ name, locale: true, result: scanInvisible(line, inLocale) });
      wanted.push({ name, locale: true, result: { first: name, count: 1 } });
    }
    expect(seen).toEqual(wanted);
  });

  it("AC-2: each of the five code points at the line start, at the line end and between U+D55C and U+AE00 gives count 1 and its name", async () => {
    const scanInvisible = await load();
    const seen: unknown[] = [];
    const wanted: unknown[] = [];
    for (const [code, name] of ALWAYS) {
      const lines: [string, string][] = [
        ["start", `${cp(code)}a`],
        ["end", `a${cp(code)}`],
        ["between Hangul syllables", cp(0xd55c, code, 0xae00)],
      ];
      for (const [where, line] of lines) {
        seen.push({ name, where, result: scanInvisible(line, plain) });
        wanted.push({ name, where, result: { first: name, count: 1 } });
      }
    }
    expect(seen).toEqual(wanted);
  });

  it("AC-3: a, twelve U+3164 in a row, b gives first Hangul filler U+3164 and count 12", async () => {
    const scanInvisible = await load();
    const line = `a${cp(0x3164).repeat(12)}b`;
    expect(scanInvisible(line, plain)).toEqual({ first: "Hangul filler U+3164", count: 12 });
  });

  it("AC-15: a and b around each reserved or deprecated default-ignorable code point give count 1 and its name", async () => {
    const scanInvisible = await load();
    const cases: [number, string][] = [
      [0x2065, "reserved default-ignorable code point U+2065"],
      [0x206a, "inhibit symmetric swapping U+206A"],
      [0x206b, "activate symmetric swapping U+206B"],
      [0x206c, "inhibit Arabic form shaping U+206C"],
      [0x206d, "activate Arabic form shaping U+206D"],
      [0x206e, "national digit shapes U+206E"],
      [0x206f, "nominal digit shapes U+206F"],
      [0xfff0, "reserved default-ignorable code point U+FFF0"],
      [0xfff8, "reserved default-ignorable code point U+FFF8"],
      [0xe0080, "reserved default-ignorable code point U+E0080"],
      [0xe00ff, "reserved default-ignorable code point U+E00FF"],
      [0xe01f0, "reserved default-ignorable code point U+E01F0"],
      [0xe0fff, "reserved default-ignorable code point U+E0FFF"],
    ];
    expect(cases).toHaveLength(13);
    const seen = cases.map(([code, name]) => ({ name, result: scanInvisible(`a${cp(code)}b`, plain) }));
    const wanted = cases.map(([, name]) => ({ name, result: { first: name, count: 1 } }));
    expect(seen).toEqual(wanted);
  });

  it("AC-16: U+FFF9 U+FFFB U+E1000 U+17B4 U+180B U+180F U+1BCA0 U+1D173 pass, so only the U+2065 after them is flagged", async () => {
    const scanInvisible = await load();
    const line = `a${cp(0xfff9, 0xfffb, 0xe1000, 0x17b4, 0x180b, 0x180f, 0x1bca0, 0x1d173)}b${cp(0x2065)}`;
    expect(scanInvisible(line, plain)).toEqual({ first: "reserved default-ignorable code point U+2065", count: 1 });
  });
});
