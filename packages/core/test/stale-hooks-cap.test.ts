import { describe, expect, it } from "vitest";
import type { DiffFile } from "../src/diff/unified.js";
import { scanAgentSetup } from "../src/index.js";
import {
  detectStaleInstructions,
  MAX_STALE_FINDINGS,
  MAX_STALE_PER_FILE,
  type StaleInstructionSources,
  staleInstructionMessages,
} from "../src/setup/stale.js";
import { measureGrowth, threadCpuMs } from "./growth.js";
import { fixture } from "./helpers.js";

// CORE-627 gate review, nit 3: the hook findings of one settings file are capped while they are collected, so a file at
// the read caps no longer makes one finding object per hook word before the caps keep 100. The findings kept and the
// omitted counts must be what the caps gave before: the 20 smallest by line and token per file and id, the first 100
// by path, and every other distinct finding counted. `settings-cap.json.txt` holds 25 hooks of `node sNN.js sNN.js`
// (each path twice on its line) on lines 7 to 31, and a second `PostToolUse` key on line 35 whose value replaces the
// first one but keeps its place, so its five findings are read before the lower lines.

const CAP = fixture("stale-hooks/settings-cap.json.txt");
const modified = (path: string): DiffFile => ({ path, oldPath: path, status: "modified", addedLines: [1] });

function detect(paths: readonly string[], text: (path: string) => string) {
  const repoFiles = [...paths, "package.json"];
  const sources: StaleInstructionSources = {
    instructions: { files: [], dropped: [] },
    settings: { files: paths.map((path) => ({ path, text: text(path) })), dropped: [] },
  };
  return detectStaleInstructions({
    sources,
    diff: paths.map(modified),
    repoFiles,
    agentSetup: scanAgentSetup(repoFiles),
  });
}

const sNN = (n: number) => `s${String(n).padStart(2, "0")}.js`;

describe("stale hook findings are capped while they are collected (CORE-627)", () => {
  it("one settings file keeps its 20 lowest lines, read out of order and de-duplicated, and counts the other 10", () => {
    const { findings, omitted } = detect([".claude/settings.json"], () => CAP);
    expect(findings.map((f) => `${f.id} ${f.kind} ${f.path}:${f.line} ${f.token}`)).toEqual(
      Array.from({ length: MAX_STALE_PER_FILE }, (_, n) => `SI02 path .claude/settings.json:${7 + n} ${sNN(n)}`),
    );
    expect(omitted).toEqual({ SI02: 25 + 5 - MAX_STALE_PER_FILE });
    const [message] = staleInstructionMessages(findings, omitted);
    expect(message?.text).toContain(`and ${MAX_STALE_PER_FILE - 5 + 10} more`);
  });

  it("six settings files keep 20 each by path up to 100 in all, and count every other distinct finding", () => {
    const paths = [
      "d/.claude/settings.json",
      ".claude/settings.local.json",
      "a/.claude/settings.json",
      ".claude/settings.json",
      "c/.claude/settings.json",
      "b/.claude/settings.json",
    ];
    const { findings, omitted } = detect(paths, () => CAP);
    expect(findings).toHaveLength(MAX_STALE_FINDINGS);
    const kept = [
      ".claude/settings.json",
      ".claude/settings.local.json",
      "a/.claude/settings.json",
      "b/.claude/settings.json",
      "c/.claude/settings.json",
    ];
    expect([...new Set(findings.map((f) => f.path))]).toEqual(kept);
    for (const path of kept) {
      const anchor = path.slice(0, path.indexOf(".claude/"));
      expect(findings.filter((f) => f.path === path).map((f) => `${f.line} ${f.token}`)).toEqual(
        Array.from({ length: MAX_STALE_PER_FILE }, (_, n) => `${7 + n} ${anchor}${sNN(n)}`),
      );
    }
    expect(omitted).toEqual({ SI02: 6 * 30 - MAX_STALE_FINDINGS });
    const [message] = staleInstructionMessages(findings, omitted);
    expect(message?.text).toContain(`and ${MAX_STALE_FINDINGS - 5 + 6 * 30 - MAX_STALE_FINDINGS} more`);
  });

  // Growth on this thread's CPU time with measureGrowth (growth.ts), after a warm-up call: eight touched settings files
  // full of hooks that each pass 63 untracked files must take under 8 times as long as two (near 4 is linear, near 16
  // quadratic), and the slowest call must finish within 15 s.
  it("settings files full of untracked hook paths: eight take under 8 times as long as two", {
    timeout: 300_000,
  }, async () => {
    const settings = (path: string) => {
      const hooks = Array.from({ length: 125 }, (_, h) => ({
        type: "command",
        command: `node ${Array.from({ length: 63 }, (_, w) => `${path.length}x${h}_${w}.js`).join(" ")}`,
      }));
      return JSON.stringify({ hooks: { PreToolUse: [{ hooks }] } });
    };
    const pathsOf = (count: number) =>
      Array.from({ length: count }, (_, i) => (i === 0 ? ".claude/settings.json" : `p${i}/.claude/settings.json`));
    const small = pathsOf(2);
    const large = pathsOf(8);
    const smallTexts = new Map(small.map((path) => [path, settings(path)]));
    const largeTexts = new Map(large.map((path) => [path, settings(path)]));
    const run = (paths: string[], texts: Map<string, string>) => detect(paths, (path) => texts.get(path) as string);
    expect(run(small, smallTexts).omitted).toEqual({ SI02: 2 * 125 * 63 - 2 * MAX_STALE_PER_FILE });
    expect(run(large, largeTexts).findings).toHaveLength(MAX_STALE_FINDINGS);
    let slowest = 0;
    const timed = (paths: string[], texts: Map<string, string>) => () => {
      const start = threadCpuMs();
      run(paths, texts);
      slowest = Math.max(slowest, threadCpuMs() - start);
    };
    const growth = await measureGrowth(timed(small, smallTexts), timed(large, largeTexts));
    expect(slowest, "the slowest call finishes within 15 s of CPU time").toBeLessThan(15_000);
    expect(growth.ratio, growth.detail).toBeLessThan(8);
  });
});
