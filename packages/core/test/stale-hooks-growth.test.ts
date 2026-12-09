import { describe, expect, it } from "vitest";
import { hookShellWords, MAX_HOOK_COMMAND_CHARS, scanHookCommands } from "../src/setup/staleHooks.js";
import { measureGrowth, threadCpuMs } from "./growth.js";

// CORE-627: the hook-command reader takes time linear in the settings file on shapes that would make a backtracking
// pattern or a nested loop quadratic. Growth is measured on this thread's CPU time with measureGrowth (growth.ts), after
// a warm-up call: 200,000 characters must take under 8 times as long as 50,000 (near 4 is linear, near 16 quadratic),
// and the slowest call must finish within 15 s. One command is capped at MAX_HOOK_COMMAND_CHARS, so the long shapes
// are many hooks, not one long command.

const SMALL = 50_000;
const LARGE = 200_000;

async function linear(label: string, make: (size: number) => string, read: (text: string) => unknown) {
  const small = make(SMALL);
  const large = make(LARGE);
  read(small);
  read(large);
  let slowest = 0;
  const timed = (text: string) => () => {
    const start = threadCpuMs();
    read(text);
    slowest = Math.max(slowest, threadCpuMs() - start);
  };
  const growth = await measureGrowth(timed(small), timed(large));
  expect(slowest, `${label}: the slowest call finishes within 15 s of CPU time`).toBeLessThan(15_000);
  expect(growth.ratio, `${label}: ${growth.detail}`).toBeLessThan(8);
}

/** A settings file of `size` characters or a little more: handlers made by `handler`, one PostToolUse group. */
function settingsOf(size: number, handler: (i: number) => string): string {
  const parts: string[] = [];
  let length = 0;
  for (let i = 0; length < size; i++) {
    const part = handler(i);
    parts.push(part);
    length += part.length + 1;
  }
  return `{"hooks":{"PostToolUse":[{"hooks":[${parts.join(",")}]}]}}`;
}

/** Many groups of one handler each, so the file is read past the per-file hook cap. */
function groupsOf(size: number, handler: string): string {
  const group = `{"hooks":[${handler}]}`;
  return `{"hooks":{"Stop":[${Array.from({ length: Math.ceil(size / (group.length + 1)) }, () => group).join(",")}]}}`;
}

const quoteRun = (n: number) => `"node ${"'a'\\\"b\\\"".repeat(n)}"`;

describe("the hook-command reader runs in linear time", { timeout: 300_000 }, () => {
  const shapes: [string, (size: number) => string][] = [
    [
      "many shell-form hooks of plain words",
      (size) => settingsOf(size, () => '{"type":"command","command":"npm run a b c d e f"}'),
    ],
    [
      "many hooks of alternating quotes",
      (size) => settingsOf(size, () => `{"type":"command","command":${quoteRun(40)}}`),
    ],
    [
      "many hooks of project-directory variables",
      (size) =>
        settingsOf(
          size,
          () => `{"type":"command","command":"node ${`\\"\${CLAUDE_PROJECT_DIR}\\"/a`.repeat(20)}.cjs"}`,
        ),
    ],
    [
      "many exec-form hooks of many args",
      (size) =>
        settingsOf(size, () => `{"type":"command","command":"node","args":[${'"a/b.cjs",'.repeat(60)}"c.cjs"]}`),
    ],
    ["many groups past the per-file hook cap", (size) => groupsOf(size, '{"type":"command","command":"node x.cjs"}')],
    [
      "many hooks that end in an unreadable character",
      (size) => settingsOf(size, () => `{"type":"command","command":"${"a ".repeat(100)}|"}`),
    ],
  ];
  for (const [label, make] of shapes) {
    it(`${label}: 200,000 characters take under 8 times as long as 50,000`, async () => {
      await linear(label, make, scanHookCommands);
    });
  }

  it("one command at the length cap, of one word or of many spaces, is read in time linear in its length", async () => {
    const half = Math.floor(MAX_HOOK_COMMAND_CHARS / 4);
    const repeat = (unit: string, size: number) => unit.repeat(Math.ceil(size / unit.length)).slice(0, size);
    // The cap is small, so each call is repeated to get a measurable time.
    const many = (text: string) => () => {
      for (let i = 0; i < 2000; i++) hookShellWords(text);
    };
    for (const unit of ["a", " ", "'a'", '"a"']) {
      const growth = await measureGrowth(many(repeat(unit, half)), many(repeat(unit, half * 4)));
      expect(growth.ratio, `${JSON.stringify(unit)}: ${growth.detail}`).toBeLessThan(8);
    }
  });
});
