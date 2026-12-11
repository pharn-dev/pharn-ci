import { describe, expect, it } from "vitest";
import { hookShellWords, MAX_HOOK_COMMANDS_PER_FILE, scanHookCommands } from "../src/setup/staleHooks.js";
import { fixture } from "./helpers.js";

// CORE-627: the reader of the command hooks of an agent settings file. A shell-form command is split as `sh` splits it
// only when it is one plain command; the exec form is read word by word; every script, target and path carries the
// line of its JSON string.

const P = "\u0000"; // the project-directory marker hookShellWords puts in place of ${CLAUDE_PROJECT_DIR}

/** A settings file with one PostToolUse group holding these handlers, one per line from line 6. */
const settings = (...handlers: object[]) =>
  `{\n  "hooks": {\n    "PostToolUse": [\n      {\n        "hooks": [\n${handlers
    .map((handler) => `          ${JSON.stringify(handler)}`)
    .join(",\n")}\n        ]\n      }\n    ]\n  }\n}\n`;
const command = (text: string) => ({ type: "command", command: text });
const scanned = (text: string) => {
  const tokens = scanHookCommands(text);
  return [
    ...tokens.commands.map((c) => `${c.manager} ${c.name} @${c.line}`),
    ...tokens.references.map((r) => `path ${r.token} @${r.line}`),
  ];
};

describe("hookShellWords", () => {
  it("splits plain words and removes quotes as sh does; the project directory becomes the marker", () => {
    expect(hookShellWords("npm run tsc")).toEqual(["npm", "run", "tsc"]);
    expect(hookShellWords("  node   'a b.cjs'\t\"c\"d ")).toEqual(["node", "a b.cjs", "cd"]);
    expect(hookShellWords(`node "\${CLAUDE_PROJECT_DIR}"/.claude/hooks/x.cjs`)).toEqual([
      "node",
      `${P}/.claude/hooks/x.cjs`,
    ]);
    expect(hookShellWords("node $CLAUDE_PROJECT_DIR/x.cjs")).toEqual(["node", `${P}/x.cjs`]);
    expect(hookShellWords(`node '\${CLAUDE_PROJECT_DIR}/x.cjs'`)).toEqual(["node", `\${CLAUDE_PROJECT_DIR}/x.cjs`]);
    expect(hookShellWords("FOO=1 env node x.cjs")).toEqual(["FOO=1", "env", "node", "x.cjs"]);
  });

  it("is null for anything but one plain command", () => {
    for (const text of [
      "a | b",
      "a && b",
      "a || b",
      "a; b",
      "(a)",
      "a > f",
      "a < f",
      "a &",
      "a *.js",
      "a x?.js",
      "a [ab].js",
      "a {x,y}.js",
      "! a",
      "a \\x",
      "a `b`",
      "a $(b)",
      "a $HOME/x",
      `a \${HOME}/x`,
      "a $CLAUDE_PROJECT_DIRX/x",
      'a "$HOME/x"',
      'a "x\\"y"',
      'a "open',
      "a 'open",
      "# comment",
      "a\nb",
      "",
      "   ",
      "x".repeat(4097),
      Array.from({ length: 65 }, () => "w").join(" "),
    ]) {
      expect(hookShellWords(text), JSON.stringify(text.slice(0, 40))).toBeNull();
    }
    // A `#` inside a word is no comment.
    expect(hookShellWords("a b#c")).toEqual(["a", "b#c"]);
  });
});

describe("scanHookCommands", () => {
  it("reads the scripts, targets and paths of command handlers in both forms, each at its own line", () => {
    const text = settings(
      command("npm run tsc"),
      command("pnpm typecheck --pretty"),
      command("make check deploy"),
      command("python3 scripts/hook.py"),
      command("./bin/run-hook"),
      { type: "command", command: "node", args: [`\${CLAUDE_PROJECT_DIR}/.claude/hooks/x.cjs`] },
    );
    expect(scanned(text)).toEqual([
      "npm tsc @6",
      "pnpm typecheck @7",
      "make check @8",
      "make deploy @8",
      "path scripts/hook.py @9",
      "path bin/run-hook @10",
      "path .claude/hooks/x.cjs @11",
    ]);
  });

  it("the exec form takes each args element's own line, and a script named by args too", () => {
    const text = '{"hooks":{"Stop":[{"hooks":[{"type":"command",\n"command":"npm",\n"args":[\n"run",\n"lint"]}]}]}}';
    expect(scanned(text)).toEqual(["npm lint @5"]);
  });

  it("the same command string in two places gives two lines", () => {
    const text = settings(command("npm run tsc"), command("node x.cjs"), command("npm run tsc"));
    expect(scanned(text)).toEqual(["npm tsc @6", "npm tsc @8", "path x.cjs @7"]);
  });

  it("must not read: other handler types, an if-less non-command, unreadable shells, bare binaries, flags, extensionless unanchored words, build output, file-making commands, .local names, cd", () => {
    const text = settings(
      { type: "prompt", prompt: "npm run tsc" },
      { type: "http", command: "npm run tsc" },
      { type: "command", command: "" },
      { type: "command", command: "node", args: ["x.cjs", 3] },
      { type: "command", command: "node", args: "x.cjs" },
      command("npm run tsc | cat"),
      command("eslint --fix"),
      command("node --config=hooks/x.json"),
      command("npx owner/tool"),
      command("node dist/hook.js"),
      command("node node_modules/x/hook.js"),
      command("touch .claude/state.json"),
      command("echo scripts/x.sh"),
      command("node .claude/hooks/me.local.cjs"),
      command("cd packages/core"),
      command("node /abs/hook.js"),
      command("node ../outside.js"),
      command("pnpm install"),
      command("npm test"),
      command("npm run --workspace=a lint"),
    );
    expect(scanned(text)).toEqual([]);
  });

  it("a file that is not a JSON object, has no hooks or has hooks of the wrong shape names nothing", () => {
    for (const text of [
      "",
      "not json",
      "[]",
      '{"hooks": []}',
      '{"hooks": {"Stop": {}}}',
      '{"hooks": {"Stop": [1, {"hooks": {}}]}}',
      `${"[".repeat(100)}${"]".repeat(100)}`,
    ]) {
      expect(scanHookCommands(text), text.slice(0, 30)).toEqual({ commands: [], references: [] });
    }
  });

  it(`reads at most ${MAX_HOOK_COMMANDS_PER_FILE} command hooks per file`, () => {
    const many = settings(...Array.from({ length: MAX_HOOK_COMMANDS_PER_FILE + 10 }, () => command("npm run x")));
    expect(scanHookCommands(many).commands).toHaveLength(MAX_HOOK_COMMANDS_PER_FILE);
  });

  it("fixture: the unreadable shapes of settings-unreadable.json.txt name nothing", () => {
    expect(scanned(fixture("stale-hooks/settings-unreadable.json.txt"))).toEqual([]);
  });
});
