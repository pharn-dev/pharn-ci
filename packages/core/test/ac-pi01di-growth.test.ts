import { describe, expect, it } from "vitest";
import { measureGrowth, threadCpuMs } from "./growth.js";
import { addedFileDiff, parseForInjection } from "./injection-fixture.js";

// CORE-592 (pi01-invisible-chars-2), AC-18: PI01's new rules read a code point's direct neighbours only, so the scan
// stays linear in the line. Two hostile shapes, each one added line of 100,000 and of 400,000 characters (string
// length), measured on this thread's CPU time with measureGrowth (growth.ts) after a checked warm-up run of each size:
// 400,000 characters must take under 8 times as long as 100,000. No wall-clock budget. The scan is loaded inside the
// test body; every character is built from its code point (`cp`), so this file holds none.

const SMALL = 100_000;
const LARGE = 400_000;
const cp = (...codes: number[]) => String.fromCodePoint(...codes);
const repeat = (unit: string, size: number) => unit.repeat(Math.ceil(size / unit.length)).slice(0, size);

// `a` U+FE0F U+E0100: a run of two selectors of both ranges after each Latin letter (4 code units, so both sizes cut
// on a unit boundary).
const SELECTOR_RUNS = `a${cp(0xfe0f, 0xe0100)}`;
// Leading consonants, vowels and fillers: U+1100 U+1160 and U+115F U+1161 are jamo sequences; U+3164, the U+115F
// before the space and the U+1160 after it stand outside one (10 code units).
const HANGUL_MIX = `${cp(0x1100, 0x1160, 0x115f, 0x1161, 0x3164, 0x115f, 0x20, 0x1160)}ab`;

const SHAPES: [string, string, string][] = [
  ["variation selector runs between Latin letters", "docs/vs.txt", SELECTOR_RUNS],
  ["Hangul jamo and filler mix", "docs/hangul.txt", HANGUL_MIX],
];

describe("CORE-592: PI01's new rules keep the prompt-injection scan linear", { timeout: 300_000 }, () => {
  it("AC-18: each shape gives exactly one PI01 signal at 100,000 and 400,000 characters, and 400,000 take under 8 times as long as 100,000", async () => {
    const { detectInjection } = await import("../src/injection/scan.js");
    const { injectionSettingsOf } = await import("../src/injection/policy.js");
    const settings = injectionSettingsOf(undefined);
    for (const [label, path, unit] of SHAPES) {
      const small = parseForInjection(addedFileDiff(path, [repeat(unit, SMALL)]));
      const large = parseForInjection(addedFileDiff(path, [repeat(unit, LARGE)]));
      for (const [size, diff] of [
        [SMALL, small],
        [LARGE, large],
      ] as const) {
        expect(
          detectInjection(diff, settings).signals.map((s) => s.id),
          `${label}, ${size} characters: one PI01`,
        ).toEqual(["PI01"]);
      }
      let slowest = 0;
      const timed = (diff: typeof small) => () => {
        const start = threadCpuMs();
        detectInjection(diff, settings);
        slowest = Math.max(slowest, threadCpuMs() - start);
      };
      const growth = await measureGrowth(timed(small), timed(large));
      expect(slowest, `${label}: the slowest call finishes within 15 s of CPU time`).toBeLessThan(15_000);
      expect(growth.ratio, `${label}: ${growth.detail}`).toBeLessThan(8);
    }
  });
});
