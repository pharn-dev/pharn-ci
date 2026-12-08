import { describe, expect, it } from "vitest";
import type { DiffFile } from "../src/diff/unified.js";
import { detectTI10 } from "../src/signals/ti10.js";
import { MAX_CONFIG_CHARS } from "../src/testConfig/value.js";
import { measureGrowth, threadCpuMs } from "./growth.js";

// CORE-591: the quote pre-pass and the scan with the pipe exception stay linear. Each head value has balanced quotes, no
// switch of the quote model, no round bracket and no control word outside quotes, so the quote reading is on and the
// pipelines after the run are excused: the one TI10 each call gives is the ignored-status sentence of the closing
// `|| true`, never the pipe sentence (a silent fall back to the old reading would add it). Each input stays under the
// 524,288-character cap; the growth is this thread's CPU time with measureGrowth, never a fixed wall-clock budget.

const PATH = "package.json";
const CEILING_MS = 15_000;
const BS = String.fromCharCode(92);
const BASE = '{\n  "scripts": {\n    "test": "vitest run"\n  }\n}\n';
const IGNORED_STATUS = "A test script now ignores the exit status of a command, so it passes even when the tests fail.";
const PIPE =
  "A test script now pipes a command's output or runs a command in the background, so its exit status is no longer the test run's.";

const DIFF: DiffFile = { path: PATH, oldPath: PATH, status: "modified", addedLines: [3] };

/** A package.json whose `test` script holds `value`, on line 3. */
const headText = (value: string) => `{\n  "scripts": {\n    "test": ${JSON.stringify(value)}\n  }\n}\n`;

/** Chains of excused pipelines with quoted operators. */
const CHAIN_CHUNK = ["vitest run && cat a | b 'x | y' \"p ", BS, '" q" && '].join("");

/** A value of about `bytes` characters made of `prefix`, then `chunk` repeated, then `suffix`. */
function repeated(bytes: number, prefix: string, chunk: string, suffix: string): string {
  return (
    prefix + chunk.repeat(Math.max(1, Math.floor((bytes - prefix.length - suffix.length) / chunk.length))) + suffix
  );
}

const SHAPES: ReadonlyArray<{ name: string; make: (bytes: number) => string }> = [
  {
    name: "a long chain of excused pipelines",
    make: (bytes) => repeated(bytes, "", CHAIN_CHUNK, "vitest run || true"),
  },
  {
    name: "one long pipeline after the run",
    make: (bytes) => repeated(bytes, "vitest run && cat a", " | b", " || true"),
  },
];

function run(text: string) {
  return detectTI10([DIFF], {
    repoFiles: [PATH, "src/a.test.ts"],
    mode: "block",
    sources: {
      base: { files: [{ path: PATH, text: BASE }], dropped: [] },
      head: { files: [{ path: PATH, text }], dropped: [] },
    },
  });
}

describe("TI10: the quote reading and the excused pipe grow less than eightfold from 100 KiB to 400 KiB", () => {
  for (const shape of SHAPES) {
    it(`${shape.name}: one ignored-status TI10, no pipe sentence, and a 4 times larger input takes less than 8 times as long`, async () => {
      const small = headText(shape.make(100 * 1024));
      const large = headText(shape.make(400 * 1024));
      expect(small.length).toBeLessThan(MAX_CONFIG_CHARS);
      expect(large.length).toBeLessThan(MAX_CONFIG_CHARS);
      expect(large.length).toBeGreaterThan(MAX_CONFIG_CHARS * 0.7);

      const all: number[] = [];
      const time = (text: string) => {
        const started = threadCpuMs();
        const signals = run(text);
        all.push(threadCpuMs() - started);
        return signals;
      };
      for (const [label, text] of [
        ["small", small],
        ["large", large],
      ] as const) {
        const signals = time(text);
        expect(signals, `${label}: exactly one TI10`).toHaveLength(1);
        expect(signals[0]?.line, `${label}: the line of the test key`).toBe(3);
        expect(signals[0]?.detail, `${label}: the ignored-status sentence`).toBe(IGNORED_STATUS);
        expect(
          signals.filter((signal) => signal.detail === PIPE),
          `${label}: no pipe sentence`,
        ).toEqual([]);
      }

      const growth = await measureGrowth(
        () => time(small),
        () => time(large),
      );
      expect(growth.ratio, `400 KiB vs 100 KiB: ${growth.detail}`).toBeLessThan(8);
      for (const ms of all) expect(ms, "every call finishes within 15 s of CPU time").toBeLessThan(CEILING_MS);
    }, 300_000);
  }
});
