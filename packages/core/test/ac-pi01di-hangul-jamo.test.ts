import { describe, expect, it } from "vitest";

// CORE-592 (pi01-invisible-chars-2), AC-4 to AC-7: the conjoining Hangul fillers. U+115F passes only directly before
// a medial vowel jamo (U+1160 to U+11A7, U+D7B0 to U+D7C6), U+1160 only directly after a leading consonant jamo
// (U+1100 to U+115F, U+A960 to U+A97C); anywhere else each is flagged. scanInvisible is loaded inside each test body.
// Every character is built from its code point (`cp`), so this file holds none.

const cp = (...codes: number[]) => String.fromCodePoint(...codes);
const plain = { bomAllowed: false, locale: false };
const CHOSEONG = "Hangul choseong filler U+115F";
const JUNGSEONG = "Hangul jungseong filler U+1160";

async function load() {
  const { scanInvisible } = await import("../src/injection/unicode.js");
  return scanInvisible;
}

describe("CORE-592: PI01 flags the conjoining Hangul fillers outside a conjoining jamo sequence", () => {
  it("AC-4: U+115F alone, last after a, before a, U+1100, U+11A8, U+D7CB or U+AC00 gives first Hangul choseong filler U+115F and count 1", async () => {
    const scanInvisible = await load();
    const lines: [string, string][] = [
      ["the only character", cp(0x115f)],
      ["last after a", `a${cp(0x115f)}`],
      ["before a", `${cp(0x115f)}a`],
      ["before U+1100", cp(0x115f, 0x1100)],
      ["before U+11A8", cp(0x115f, 0x11a8)],
      ["before U+D7CB", cp(0x115f, 0xd7cb)],
      ["before U+AC00", cp(0x115f, 0xac00)],
    ];
    const seen = lines.map(([where, line]) => ({ where, result: scanInvisible(line, plain) }));
    const wanted = lines.map(([where]) => ({ where, result: { first: CHOSEONG, count: 1 } }));
    expect(seen).toEqual(wanted);
  });

  it("AC-5: U+115F before U+1160, U+1161, U+11A7, U+D7B0 and U+D7C6 passes, so only the last lone U+115F is flagged", async () => {
    const scanInvisible = await load();
    const pairs = [0x1160, 0x1161, 0x11a7, 0xd7b0, 0xd7c6].map((vowel) => cp(0x115f, vowel));
    const line = `${pairs.join(" ")} ${cp(0x115f)}`;
    expect(scanInvisible(line, plain)).toEqual({ first: CHOSEONG, count: 1 });
  });

  it("AC-6: U+1160 first, after a, after a space, after U+1161, U+11A8, U+AC00 or U+A97D gives first Hangul jungseong filler U+1160 and count 1", async () => {
    const scanInvisible = await load();
    const lines: [string, string][] = [
      ["first, before a", `${cp(0x1160)}a`],
      ["after a", `a${cp(0x1160)}`],
      ["after a and a space", `a ${cp(0x1160)}`],
      ["after U+1161", cp(0x1161, 0x1160)],
      ["after U+11A8", cp(0x11a8, 0x1160)],
      ["after U+AC00", cp(0xac00, 0x1160)],
      ["after U+A97D", cp(0xa97d, 0x1160)],
    ];
    const seen = lines.map(([where, line]) => ({ where, result: scanInvisible(line, plain) }));
    const wanted = lines.map(([where]) => ({ where, result: { first: JUNGSEONG, count: 1 } }));
    expect(seen).toEqual(wanted);
  });

  it("AC-7: U+1160 after U+1100, U+115E, U+115F, U+A960 and U+A97C passes, so only the last U+1160 after a is flagged", async () => {
    const scanInvisible = await load();
    const pairs = [0x1100, 0x115e, 0x115f, 0xa960, 0xa97c].map((lead) => cp(lead, 0x1160));
    const line = `${pairs.join(" ")} a${cp(0x1160)}`;
    expect(scanInvisible(line, plain)).toEqual({ first: JUNGSEONG, count: 1 });
  });
});
