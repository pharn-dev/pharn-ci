import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { DiffFile } from "../src/diff/unified.js";
import { renderMarkdown, type StaleInstructionSources, scanAgentSetup, staleSettingsPaths } from "../src/index.js";
import { detectStaleInstructions } from "../src/setup/stale.js";
import { fixture } from "./helpers.js";
import { expectValidReport } from "./schema.js";
import { type TextCheckInput as CheckInput, check } from "./text-coverage.js";

// CORE-627: the command hooks of the agent settings files through check(). SI01 for a hook that runs a missing
// package-manager script or make target, SI02 for a hook that runs or passes a repository file that is not tracked,
// both at the line of the `command` string (or of the `args` element) in the settings file; warn, with no policy, and
// diff-aware like the instruction files. Every report is validated against schema/report.v2.json.

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const SETTINGS = ".claude/settings.json";
const BASE_FILES = [SETTINGS, "Makefile", "package.json", "src/index.ts"];

const modified = (path: string): DiffFile => ({ path, oldPath: path, status: "modified", addedLines: [1] });
const deleted = (path: string): DiffFile => ({ path, oldPath: path, status: "deleted", addedLines: [] });

function input(diff: CheckInput["diff"], sources: StaleInstructionSources, repoFiles = BASE_FILES): CheckInput {
  return {
    version: "0.7.0",
    coverage: { text: "SF:src/index.ts\nDA:1,1\nend_of_record\n", format: "lcov" },
    diff,
    threshold: null,
    repoFiles,
    staleInstructionSources: sources,
  };
}

function sources(
  settings: string,
  options: { path?: string; packageJson?: { head: string | null; base?: string | null } } = {},
): StaleInstructionSources {
  return {
    instructions: { files: [], dropped: [] },
    settings: { files: [{ path: options.path ?? SETTINGS, text: settings }], dropped: [] },
    packageJson: options.packageJson ?? { head: fixture("stale-hooks/package.json.txt") },
    makefile: { head: fixture("stale-hooks/Makefile.txt") },
  };
}

const listed = (report: ReturnType<typeof check>) =>
  (report.setupHealth?.stale ?? []).map((f) => `${f.id} ${f.kind} ${f.path}:${f.line} ${f.token}`);

const touched = { parsed: [modified("src/index.ts"), modified(SETTINGS)] };

describe("check() and stale hook commands (CORE-627)", () => {
  it("AC-1: a PostToolUse hook running `npm run tsc` with no tsc script gives exactly one SI01 at the command's line, with no policy", () => {
    const report = check(input(touched, sources(fixture("stale-hooks/settings-npm-script.json.txt"))));
    expectValidReport(report);
    expect(report.verdict).toBe("warn");
    expect(report.policy).toBeUndefined();
    expect(listed(report)).toEqual(["SI01 command .claude/settings.json:12 npm run tsc"]);
    const messages = report.messages.filter((m) => m.code.startsWith("SETUP_STALE_"));
    expect(messages.map((m) => `${m.level} ${m.code}`)).toEqual(["warn SETUP_STALE_SI01"]);
    expect(messages[0]?.text).toBe(
      "Agent instruction files or settings hooks name commands that the root package.json or Makefile does not define: `.claude/settings.json:12`. A hook or an agent that runs them fails; fix the command, the instruction or the hook.",
    );
    // The message holds fixed words, the path and the line only, never the command.
    expect(messages[0]?.text).not.toContain("tsc");
    // The hint is SI01's fix-table hint, the same for an instruction file and a settings file.
    expect(report.setupHealth?.stale[0]?.fix?.hint).toBe(
      "Update this agent instruction so the command names a script in the root package.json or a target in the root Makefile, or remove it.",
    );
  });

  it("AC-1 must not trigger: the script is present, so nothing is reported and the report is the one without the sources", () => {
    const present = sources(fixture("stale-hooks/settings-npm-script.json.txt"), {
      packageJson: { head: fixture("stale-hooks/package-with-tsc.json.txt") },
    });
    const report = check(input(touched, present));
    expectValidReport(report);
    expect(report.setupHealth).toBeUndefined();
    expect(report).toEqual(check({ ...input(touched, present), staleInstructionSources: undefined }));
  });

  it("AC-2: a shell-form and an exec-form hook running an untracked project-directory file give one SI02 each", () => {
    const shell = check(input(touched, sources(fixture("stale-hooks/settings-shell-file.json.txt"))));
    expectValidReport(shell);
    expect(listed(shell)).toEqual(["SI02 path .claude/settings.json:9 .claude/hooks/x.cjs"]);
    const exec = check(input(touched, sources(fixture("stale-hooks/settings-exec-file.json.txt"))));
    expectValidReport(exec);
    // The line of the `args` element, not of `command`.
    expect(listed(exec)).toEqual(["SI02 path .claude/settings.json:11 .claude/hooks/x.cjs"]);
    expect(exec.messages.find((m) => m.code === "SETUP_STALE_SI02")?.text).toBe(
      "Agent instruction files or settings hooks name paths that are not in the repository: `.claude/settings.json:11`. A hook that runs them fails and an agent that follows them looks in the wrong place; fix the path, the instruction or the hook.",
    );
  });

  it("AC-2 must not trigger: the hook file is tracked, so neither form reports it", () => {
    const tracked = [...BASE_FILES, ".claude/hooks/x.cjs"];
    for (const name of ["settings-shell-file", "settings-exec-file"]) {
      const report = check(input(touched, sources(fixture(`stale-hooks/${name}.json.txt`)), tracked));
      expectValidReport(report);
      expect(report.setupHealth, name).toBeUndefined();
    }
  });

  it("AC-3: unreadable commands (pipe, &&, ||, ;, subshell, redirect, binary on PATH, other variables, absolute and home paths, glob, backtick, open quote) and non-command handlers give nothing", () => {
    const report = check(input(touched, sources(fixture("stale-hooks/settings-unreadable.json.txt"))));
    expectValidReport(report);
    expect(report.setupHealth).toBeUndefined();
    expect(report.messages.some((m) => m.code.startsWith("SETUP_STALE_"))).toBe(false);
  });

  it("AC-4: diff-aware. The settings file untouched and the script and file unchanged: nothing", () => {
    const untouched = { parsed: [modified("src/index.ts")] };
    for (const name of ["settings-npm-script", "settings-shell-file", "settings-exec-file"]) {
      const withSources = input(untouched, sources(fixture(`stale-hooks/${name}.json.txt`)));
      const report = check(withSources);
      expectValidReport(report);
      expect(report.setupHealth, name).toBeUndefined();
      expect(report, name).toEqual(check({ ...withSources, staleInstructionSources: undefined }));
    }
    // Without a diff nothing is checked at all.
    const noDiff = check(
      input({ unavailable: "no base" }, sources(fixture("stale-hooks/settings-npm-script.json.txt"))),
    );
    expect(noDiff.setupHealth).toBeUndefined();
  });

  it("AC-4: the settings file untouched, but the change removes the script or deletes the hook file: reported", () => {
    const removedScript = sources(fixture("stale-hooks/settings-npm-script.json.txt"), {
      packageJson: {
        head: fixture("stale-hooks/package.json.txt"),
        base: fixture("stale-hooks/package-with-tsc.json.txt"),
      },
    });
    const script = check(input({ parsed: [modified("package.json")] }, removedScript));
    expectValidReport(script);
    expect(listed(script)).toEqual(["SI01 command .claude/settings.json:12 npm run tsc"]);

    const file = check(
      input({ parsed: [deleted(".claude/hooks/x.cjs")] }, sources(fixture("stale-hooks/settings-exec-file.json.txt"))),
    );
    expectValidReport(file);
    expect(listed(file)).toEqual(["SI02 path .claude/settings.json:11 .claude/hooks/x.cjs"]);
  });

  it("reads scripts, make targets and files across events and both forms, each at its own line; skips build output, file-making commands and .local names", () => {
    const repoFiles = [...BASE_FILES, "scripts/present.mjs"];
    const report = check(input(touched, sources(fixture("stale-hooks/settings-many.json.txt")), repoFiles));
    expectValidReport(report);
    expect(listed(report)).toEqual([
      "SI01 command .claude/settings.json:7 npm run tsc",
      "SI01 command .claude/settings.json:8 pnpm run typecheck",
      "SI01 command .claude/settings.json:9 make deploy",
      "SI01 command .claude/settings.json:10 bun run docs",
      "SI01 command .claude/settings.json:11 yarn run e2e",
      "SI01 command .claude/settings.json:19 npm run tsc",
      "SI02 path .claude/settings.json:20 scripts/format_hook.py",
      "SI02 path .claude/settings.json:21 scripts/notify.sh",
      "SI02 path .claude/settings.json:22 .claude/hooks/lint.sh",
      "SI01 command .claude/settings.json:37 npm run setup",
    ]);
  });

  it("a nested settings file: no script is compared with the root package.json; a path counts when tracked from its project directory or the root", () => {
    const path = "pkg/a/.claude/settings.json";
    const repoFiles = [path, "pkg/a/.claude/hooks/y.cjs", "package.json", "scripts/root-hook.mjs", "src/index.ts"];
    const report = check(
      input(
        { parsed: [modified(path)] },
        sources(fixture("stale-hooks/settings-nested.json.txt"), { path }),
        repoFiles,
      ),
    );
    expectValidReport(report);
    expect(listed(report)).toEqual(["SI02 path pkg/a/.claude/settings.json:8 pkg/a/.claude/hooks/z.cjs"]);
  });

  it("an unreadable settings file, an untracked one or unavailable settings sources give nothing", () => {
    const notJson = check(input(touched, sources("{ hooks: [")));
    expect(notJson.setupHealth).toBeUndefined();
    const untracked = check(
      input(touched, sources(fixture("stale-hooks/settings-npm-script.json.txt")), ["package.json", "src/index.ts"]),
    );
    expect(untracked.setupHealth).toBeUndefined();
    const unavailable = check(
      input(touched, { ...sources(""), settings: { unavailable: "git cat-file --batch-check failed" } }),
    );
    expect(unavailable.setupHealth).toBeUndefined();
  });

  it("the comment lists a hook finding under Instructions with the settings path, the line and SI01's hint", () => {
    const report = check(input(touched, sources(fixture("stale-hooks/settings-npm-script.json.txt"))));
    const markdown = renderMarkdown(report);
    expect(markdown).toContain("### 📄 Instructions");
    expect(markdown).toContain(
      "- ⚠️ **SI01** `.claude/settings.json:12` — command `npm run tsc` is not defined in the root package.json or Makefile",
    );
    expect(markdown).toContain("- SI01 hint: Update this agent instruction so the command names");
  });

  // The repository's own settings file belongs to the workflow tooling, not the product, so its presence is not
  // asserted: whatever hooks it holds must not be reported.
  it("this repository's own settings files give no finding, even when a change touches them", () => {
    const repoFiles = execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
    const paths = staleSettingsPaths(repoFiles);
    const { findings } = detectStaleInstructions({
      sources: {
        instructions: { files: [], dropped: [] },
        settings: { files: paths.map((path) => ({ path, text: readFileSync(join(ROOT, path), "utf8") })), dropped: [] },
        packageJson: { head: readFileSync(join(ROOT, "package.json"), "utf8") },
        makefile: { head: null },
      },
      diff: paths.map((path) => modified(path)),
      repoFiles,
      agentSetup: scanAgentSetup(repoFiles),
    });
    expect(findings).toEqual([]);
  });
});
