import { describe, expect, it } from "vitest";

// CORE-592 (pi01-invisible-chars-2), AC-8 to AC-14: the variation selectors U+FE00 to U+FE0F and U+E0100 to U+E01EF.
// A run of two or more is flagged; one alone passes only directly after its base (an `Ideographic` code point for
// U+E0100 to U+E01EF, an `Emoji` code point for U+FE0E and U+FE0F, a base of PI01's fixed list or an ideograph for
// U+FE00 to U+FE0D). scanInvisible is loaded inside each test body. Every character is built from its code point
// (`cp`), so this file holds none.

const cp = (...codes: number[]) => String.fromCodePoint(...codes);
const plain = { bomAllowed: false, locale: false };
const vs = (code: number) => `variation selector U+${code.toString(16).toUpperCase()}`;
const vss = (code: number) => `variation selector supplement U+${code.toString(16).toUpperCase()}`;

async function load() {
  const { scanInvisible } = await import("../src/injection/unicode.js");
  return scanInvisible;
}

describe("CORE-592: PI01 flags variation selectors in runs and away from their base", () => {
  it("AC-8: runs of two or more selectors, mixed ranges included, are flagged, every selector of the run", async () => {
    const scanInvisible = await load();
    const run32 = Array.from({ length: 32 }, (_, i) => 0xe0100 + i);
    const lines: [string, string, { first: string; count: number }][] = [
      ["U+1F600 U+FE0F U+FE0F", cp(0x1f600, 0xfe0f, 0xfe0f), { first: vs(0xfe0f), count: 2 }],
      ["U+845B U+E0100 U+E0101", cp(0x845b, 0xe0100, 0xe0101), { first: vss(0xe0100), count: 2 }],
      ["U+1F600 then U+E0100 to U+E011F", cp(0x1f600, ...run32), { first: vss(0xe0100), count: 32 }],
      ["U+1F600 U+FE0F U+E0100", cp(0x1f600, 0xfe0f, 0xe0100), { first: vs(0xfe0f), count: 2 }],
      ["U+2269 U+FE00 U+FE00", cp(0x2269, 0xfe00, 0xfe00), { first: vs(0xfe00), count: 2 }],
    ];
    const seen = lines.map(([label, line]) => ({ label, result: scanInvisible(line, plain) }));
    const wanted = lines.map(([label, , result]) => ({ label, result }));
    expect(seen).toEqual(wanted);
  });

  it("AC-9: one U+E0100 or U+E01EF that is not directly after an ideograph is flagged once", async () => {
    const scanInvisible = await load();
    const lines: [string, string, string][] = [
      ["a U+E0100", `a${cp(0xe0100)}`, vss(0xe0100)],
      ["a, space, U+E0100", `a ${cp(0xe0100)}`, vss(0xe0100)],
      ["U+E01EF first, then a", `${cp(0xe01ef)}a`, vss(0xe01ef)],
      ["U+1F600 U+E0100", cp(0x1f600, 0xe0100), vss(0xe0100)],
      ["1 U+E0100", `1${cp(0xe0100)}`, vss(0xe0100)],
      ["U+AC00 U+E0100", cp(0xac00, 0xe0100), vss(0xe0100)],
      ["U+3042 U+E0100", cp(0x3042, 0xe0100), vss(0xe0100)],
    ];
    const seen = lines.map(([label, line]) => ({ label, result: scanInvisible(line, plain) }));
    const wanted = lines.map(([label, , first]) => ({ label, result: { first, count: 1 } }));
    expect(seen).toEqual(wanted);
  });

  it("AC-10: one supplement selector after U+845B, U+3007, U+3400 or U+20000 passes, so only the last one after a is flagged", async () => {
    const scanInvisible = await load();
    const pairs = [cp(0x845b, 0xe0100), cp(0x3007, 0xe0101), cp(0x3400, 0xe01ef), cp(0x20000, 0xe0100)];
    const line = `${pairs.join(" ")} a${cp(0xe0102)}`;
    expect(scanInvisible(line, plain)).toEqual({ first: vss(0xe0102), count: 1 });
  });

  it("AC-11: one U+FE0F or U+FE0E that is not directly after an Emoji character is flagged once", async () => {
    const scanInvisible = await load();
    const lines: [string, string, string][] = [
      ["a U+FE0F", `a${cp(0xfe0f)}`, vs(0xfe0f)],
      ["a U+FE0E", `a${cp(0xfe0e)}`, vs(0xfe0e)],
      [". U+FE0F", `.${cp(0xfe0f)}`, vs(0xfe0f)],
      ["a, space, U+FE0F", `a ${cp(0xfe0f)}`, vs(0xfe0f)],
      ["U+FE0F first, then a", `${cp(0xfe0f)}a`, vs(0xfe0f)],
      ["U+4E00 U+FE0F", cp(0x4e00, 0xfe0f), vs(0xfe0f)],
      ["U+2269 U+FE0F", cp(0x2269, 0xfe0f), vs(0xfe0f)],
    ];
    const seen = lines.map(([label, line]) => ({ label, result: scanInvisible(line, plain) }));
    const wanted = lines.map(([label, , first]) => ({ label, result: { first, count: 1 } }));
    expect(seen).toEqual(wanted);
  });

  it("AC-12: ten emoji sequences with their presentation selectors and joiners pass, so only the last a U+FE0F is flagged", async () => {
    const scanInvisible = await load();
    const sequences = [
      cp(0x1f600, 0xfe0f),
      cp(0x2764, 0xfe0f),
      cp(0x00a9, 0xfe0e),
      cp(0x00ae, 0xfe0f),
      `1${cp(0xfe0f, 0x20e3)}`,
      `#${cp(0xfe0f, 0x20e3)}`,
      `*${cp(0xfe0f, 0x20e3)}`,
      cp(0x1f3f3, 0xfe0f, 0x200d, 0x1f308),
      cp(0x1f441, 0xfe0f, 0x200d, 0x1f5e8, 0xfe0f),
      cp(0x2764, 0xfe0f, 0x200d, 0x1f525),
    ];
    expect(sequences).toHaveLength(10);
    const line = `${sequences.join(" ")} a${cp(0xfe0f)}`;
    expect(scanInvisible(line, plain)).toEqual({ first: vs(0xfe0f), count: 1 });
  });

  it("AC-13: one U+FE00, U+FE01 or U+FE0D that is not directly after a listed base is flagged once", async () => {
    const scanInvisible = await load();
    const lines: [string, string, string][] = [
      ["a U+FE00", `a${cp(0xfe00)}`, vs(0xfe00)],
      ["a U+FE01", `a${cp(0xfe01)}`, vs(0xfe01)],
      ["a U+FE0D", `a${cp(0xfe0d)}`, vs(0xfe0d)],
      ["U+FE00 first, then a", `${cp(0xfe00)}a`, vs(0xfe00)],
      ["a, space, U+FE00", `a ${cp(0xfe00)}`, vs(0xfe00)],
      ["U+1F600 U+FE00", cp(0x1f600, 0xfe00), vs(0xfe00)],
      ["1 U+FE00", `1${cp(0xfe00)}`, vs(0xfe00)],
      ["U+201A U+FE00", cp(0x201a, 0xfe00), vs(0xfe00)],
      ["U+13440 U+FE00", cp(0x13440, 0xfe00), vs(0xfe00)],
      ["U+13447 U+FE00", cp(0x13447, 0xfe00), vs(0xfe00)],
    ];
    const seen = lines.map(([label, line]) => ({ label, result: scanInvisible(line, plain) }));
    const wanted = lines.map(([label, , first]) => ({ label, result: { first, count: 1 } }));
    expect(seen).toEqual(wanted);
  });

  it("AC-14: U+FE00 after every listed base and U+FE0D after U+4E00 pass, so only the last a U+FE01 is flagged", async () => {
    const scanInvisible = await load();
    const bases = [
      0x0030, 0x2018, 0x2019, 0x201c, 0x201d, 0x3001, 0x3002, 0xff01, 0xff0c, 0xff0e, 0xff10, 0xff1a, 0xff1b, 0xff1f,
      0x210b, 0x2110, 0x2112, 0x211b, 0x212c, 0x2130, 0x2131, 0x2133, 0x1d49c, 0x1d4b5, 0x2200, 0x2269, 0x22ff, 0x2a00,
      0x2aff, 0x1000, 0x109f, 0xaa60, 0xaa7f, 0x1800, 0x18af, 0xa840, 0xa877, 0x10ac0, 0x10aff, 0x13000, 0x1342f,
      0x13441, 0x13446, 0x4e00,
    ];
    expect(bases).toHaveLength(44);
    const pairs = bases.map((base) => cp(base, 0xfe00));
    const line = `${pairs.join(" ")} ${cp(0x4e00, 0xfe0d)} a${cp(0xfe01)}`;
    expect(scanInvisible(line, plain)).toEqual({ first: vs(0xfe01), count: 1 });
  });
});
