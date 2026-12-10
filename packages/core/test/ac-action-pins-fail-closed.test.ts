// CORE-425 follow-up: the `Action pins` script (scripts/check-action-pins.mjs) must fail closed on the spellings that
// a second review of PR 356 found still passing: quotes that pair up in an unexpected way and hid a `uses:` behind a
// `#` or a `|`, a flow collection whose key ends one line and whose `:` starts the next, an alias used as a key, a
// local action file outside .github, `[uses:` with its value on the next line, a line break other than \n, a `#`
// after a no-break space and a `uses:` value the script cannot read. Its own gate review then found a `|` line inside a
// split flow collection read as a block scalar, and text after a pinned ref; a third found a flow collection hidden by
// quotes that pair up across it, and a ref spelled with an escape; a bot review found UTF-16 text read as UTF-8. Honest
// workflows still pass. A fourth gate review found a `]` in a block key that cancelled the `{` after it, and a fifth a
// bracket inside a verbatim tag. The fifth found a file that cannot be read skipped, where it used to fail; the sixth a
// git attribute that makes the work tree differ from the committed blob GitHub reads; the seventh a `.gitattributes`
// that rewrites itself on checkout, and a failed `git ls-files` that turned the attribute check off. So a tracked file
// is now read from its blob.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

const REPO = fileURLToPath(new URL("../../../", import.meta.url));
const SCRIPT = join(REPO, "scripts", "check-action-pins.mjs");
const SHA = "3d3c42e5aac5ba805825da76410c181273ba90b1";
const OK = "ok   every workflow action is pinned to a commit SHA";
const QUOTE = "quote that may not close on its line: keep a quoted value on one line";
const FLOW = "flow collection ({ or [) not closed on its line: keep it on one line";
const SPLIT = "line starts with ':': write a key and its ':' on one line";
const ALIAS = "alias (*) used as a key: write the key plainly, as in uses:";
const BREAK = "line break other than \\n inside a line: end lines with \\n";
const EMPTY = "uses: with no value on its line";
const UNREADABLE = "uses: with a value this script cannot read: write the ref plainly";
const MORE = "with more text after it: write the ref alone, then a space and a comment";
// The tests that run git (init, add, clone, commit) pass a 30 s timeout: under load they outlast vitest's 5 s default.

const temps: string[] = [];
afterEach(() => {
  for (const dir of temps.splice(0)) rmSync(dir, { recursive: true, force: true });
});

type Run = { status: number | null; stdout: string; stderr: string };

/** Writes `files` (path relative to a new temp dir -> text) and runs the pins script there, optionally in a git repo. */
function runFiles(files: Record<string, string | Uint8Array>, git: string[][] = []): Run {
  const dir = mkdtempSync(join(tmpdir(), "pharn-pins-"));
  temps.push(dir);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, dirname(path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  for (const args of git) {
    const result = spawnSync("git", args, { cwd: dir, encoding: "utf8" });
    expect(result.status, result.stderr).toBe(0);
  }
  const result = spawnSync(process.execPath, [SCRIPT], { cwd: dir, encoding: "utf8" });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

const runPins = (workflow: string): Run => runFiles({ ".github/workflows/x.yml": workflow });
const steps = (...lines: string[]) => `jobs:\n  a:\n    steps:\n${lines.map((line) => `      ${line}\n`).join("")}`;
const X = join(".github", "workflows", "x.yml");

/** Expects the run to fail and to name each `line  message` pair of `x.yml`. */
function expectFails(run: Run, ...entries: [number, string][]) {
  expect(run.status).toBe(1);
  for (const [line, message] of entries) expect(run.stderr).toContain(`${X}:${line}  ${message}`);
}

/**
 * A git repository whose index holds `blobs` (path -> committed text, stored without filters), cloned afresh as a
 * checkout would; `edits` are then written into the clone's work tree, and the script runs there.
 */
function runClone(blobs: Record<string, string>, edits: Record<string, string> = {}): Run {
  const git = (cwd: string, args: string[], input?: string) => {
    const result = spawnSync("git", args, { cwd, input, encoding: "utf8" });
    expect(result.status, result.stderr).toBe(0);
    return result.stdout.trim();
  };
  const [source, clone] = [mkdtempSync(join(tmpdir(), "pharn-pins-")), mkdtempSync(join(tmpdir(), "pharn-pins-"))];
  temps.push(source, clone);
  git(source, ["init", "-q"]);
  for (const [path, text] of Object.entries(blobs)) {
    const oid = git(source, ["hash-object", "-w", "--no-filters", "--stdin"], text);
    git(source, ["update-index", "--add", "--cacheinfo", `100644,${oid},${path}`]);
  }
  git(source, [
    "-c",
    "user.name=t",
    "-c",
    "user.email=t@example.com",
    "-c",
    "commit.gpgsign=false",
    "commit",
    "-qm",
    "x",
  ]);
  git(clone, ["clone", "-q", source, "."]);
  for (const [path, text] of Object.entries(edits)) {
    mkdirSync(join(clone, dirname(path)), { recursive: true });
    writeFileSync(join(clone, path), text);
  }
  const result = spawnSync(process.execPath, [SCRIPT], { cwd: clone, encoding: "utf8" });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

describe("CORE-425 follow-up: Action pins fails closed on the spellings a second review found", () => {
  it("AC-1: a quote in a plain value no longer hides a later uses behind a `#` or a `|`", () => {
    expectFails(
      runPins(steps("- name: rock 'n roll", "- { name: 'x #', uses: actions/checkout@v4 }")),
      [4, QUOTE],
      [5, "actions/checkout@v4"],
    );
    expectFails(runPins(steps("- { name: a:'b, run: 'x #', uses: actions/checkout@v4 }")), [4, "actions/checkout@v4"]);
    expectFails(
      runPins(steps('- name: say "hi', '- { name: "x #", uses: actions/checkout@v4 }')),
      [4, QUOTE],
      [5, "actions/checkout@v4"],
    );
    expectFails(
      runPins(steps("- name: rock 'n roll", "- { name: 'x: |", "    ', uses: actions/checkout@v4 }")),
      [5, QUOTE],
      [6, "actions/checkout@v4"],
    );
  });

  it("AC-2: a value with a quote that may not close fails even when every uses is pinned", () => {
    expectFails(runPins(steps("- name: rock 'n roll", `  uses: actions/checkout@${SHA}`)), [4, QUOTE]);
    expectFails(runPins(steps('- run: echo "multi', '    line"', `  uses: actions/checkout@${SHA}`)), [4, QUOTE]);
  });

  it("AC-3: names a flow collection split between a key and its `:`, plain, quoted or escaped", () => {
    for (const key of ["uses", '"uses"', "'uses'", '"\\x75ses"']) {
      expectFails(runPins(steps(`- { name: x, ${key}`, `  : actions/checkout@${SHA} }`)), [4, FLOW], [5, SPLIT]);
    }
    expectFails(runPins(steps('- { name: x, "us\\', `  es": actions/checkout@${SHA} }`)), [4, QUOTE], [4, FLOW]);
    expectFails(runPins(steps("- [", `    { uses: actions/checkout@${SHA} } ]`)), [4, FLOW]);
  });

  it("AC-4: names an alias used as a key, with or without a space before the `:`", () => {
    const workflow = (key: string) => `jobs:\n  a:\n    env: { K: &k uses }\n    steps:\n      - ${key}: x@${SHA}\n`;
    expectFails(runPins(workflow("*k ")), [5, ALIAS]);
    expectFails(runPins(workflow("*k")), [5, ALIAS]);
    expectFails(runPins(`jobs:\n  a:\n    env: { K: &k uses }\n    steps: [{ *k : x@${SHA} }]\n`), [4, ALIAS]);
  });

  it("AC-5: reads every action.yml or action.yaml, also outside .github, with or without git", () => {
    const composite = "runs:\n  using: composite\n  steps:\n    - uses: actions/checkout@v4\n";
    const files = {
      "action.yml": composite,
      "tools/x/action.yml": composite,
      "tools/y/Action.YAML": composite,
      ".github/workflows/x.yml": steps("- uses: ./tools/x"),
    };
    const plain = runFiles(files);
    expect(plain.status).toBe(1);
    for (const path of ["action.yml", join("tools", "x", "action.yml"), join("tools", "y", "Action.YAML")]) {
      expect(plain.stderr).toContain(`${path}:4  actions/checkout@v4`);
    }

    const ignored = { ...files, ".gitignore": "node_modules\n", "node_modules/z/action.yml": composite };
    const git = runFiles(ignored, [
      ["init", "-q"],
      ["add", "."],
    ]);
    expect(git.status).toBe(1);
    expect(git.stderr).toContain("tools/x/action.yml:4  actions/checkout@v4");
    expect(git.stderr).toContain("tools/y/Action.YAML:4  actions/checkout@v4");
    expect(git.stderr).not.toContain("node_modules");

    const pinned = runFiles({ "tools/x/action.yml": composite.replace("@v4", `@${SHA}`) }, [["init", "-q"]]);
    expect(pinned.stderr).toBe("");
    expect(pinned.status).toBe(0);
    expect(pinned.stdout).toContain(OK);
  }, 30_000);

  it("AC-6: names `[uses:` with its value on the next line, as after `{` or `-`", () => {
    expectFails(runPins(`jobs:\n  a:\n    steps: [uses:\n      actions/checkout@${SHA}]\n`), [3, EMPTY]);
    expectFails(runPins(`jobs:\n  a:\n    steps: [uses: # note\n      actions/checkout@${SHA}]\n`), [3, EMPTY]);
  });

  it("AC-7: names a line break other than \\n inside a line, in a block scalar too", () => {
    expectFails(runPins(steps("- run: echo hi # c\r      - uses: actions/checkout@v4")), [4, BREAK]);
    expectFails(runPins(steps("- run: |", "    echo hi\u2028      - uses: actions/checkout@v4")), [5, BREAK]);
    expectFails(runPins(steps("- run: echo\u0085- uses: x")), [4, BREAK]);
  });

  it("AC-8: reads past a `#` after a no-break space, and names a uses value it cannot read", () => {
    expectFails(runPins(steps("- { name: x,\u00a0# , uses: actions/checkout@v4 }")), [4, "actions/checkout@v4"]);
    expectFails(runPins(steps('- uses: \u00a0"#"')), [4, UNREADABLE]);
    expectFails(runPins(steps("- { uses: , name: x }")), [4, UNREADABLE]);
  });

  it("AC-9: still passes honest quotes, comments, flow collections and block scalars", () => {
    const run = runPins(
      steps(
        `- uses: actions/checkout@${SHA} # v4 "quoted" comment, it's fine`,
        "  name: it's here # it's fine",
        `  if: contains(github.ref, '#') && "a" != 'b'`,
        `  with: { a: '[x]', b: "{x}", c: 'it''s', d: "say \\"hi\\"" }`,
        "- run: |",
        `    echo "it's`,
        "    echo 'x",
        "    : not a key",
        "- run: >-",
        "    jq '.a",
        `- run: echo 'a' "b" # done`,
        '- name: "Ready? # not a comment"',
        `  uses: "actions/setup-node@${SHA}"`,
        "  env: { A: [1, 2], B: '*.txt' }",
        "- uses: ./local",
        `- { uses: actions/cache@${SHA}, with: { key: x } }`,
        `- uses: actions/cache@${SHA}`,
        "  with:",
        "    key: x",
      ),
    );
    expect(run.stderr).toBe("");
    expect(run.status).toBe(0);
    expect(run.stdout).toContain(OK);
  });

  it("AC-11: a `|` or `- |` line inside a split flow collection is not read as a block scalar", () => {
    const open = (quote: string) => `- { name: rock ${quote}n roll, env: { A: ${quote}x }${quote}, B: d`;
    expectFails(runPins(steps(open("'"), "    |", "      }, uses: actions/checkout@v4 }")), [6, "actions/checkout@v4"]);
    expectFails(runPins(steps(open('"'), "    >-", "      }, uses: actions/checkout@v4 }")), [
      6,
      "actions/checkout@v4",
    ]);
    expectFails(runPins(steps(open("'"), "   - |", "      }, uses: actions/checkout@v4 }")), [
      6,
      "actions/checkout@v4",
    ]);
  });

  it("AC-12: names text right after a pinned ref, on its line or a more-indented next line, and a second @", () => {
    for (const value of [`a/b@${SHA},main`, `a/b@${SHA}#main`, `'a/b@${SHA} x'`, `a/b@${SHA} main`, `"a/b@${SHA}"x`]) {
      expectFails(runPins(steps(`- uses: ${value}`)), [4, `a/b@${SHA} ${MORE}`]);
    }
    expectFails(runPins(steps(`- { name: x, uses: a/b@${SHA}`, "  }")), [4, `a/b@${SHA} ${MORE}`]);
    expectFails(runPins(steps(`- uses: a/b@${SHA}`, "    main", "  name: x")), [5, "line continues the ref on line 4"]);
    expectFails(runPins(steps(`- !!str uses: a/b@${SHA}`, "   main")), [5, "line continues the ref on line 4"]);
    expectFails(runPins(steps(`- uses: a/b@${SHA}`, "    \u00a0")), [5, "line continues the ref on line 4"]);
    expectFails(runPins(steps(`- uses: a/b@v4c/d@${SHA}`)), [4, `a/b@v4c/d@${SHA}`]);
  });

  it("AC-14: names a flow collection left open behind quotes that pair up across it", () => {
    const open = (quote: string) => `- { name: rock ${quote}n roll, env: { A: ${quote}x }${quote}, B: d },`;
    expectFails(runPins(steps(open("'"), `      uses: actions/checkout@${SHA}`, "    main }")), [4, FLOW]);
    expectFails(runPins(steps(open('"'), `      uses: actions/checkout@${SHA}`, "    main }")), [4, FLOW]);
    expectFails(runPins(steps(open("'"), `      uses: actions/checkout@${SHA}`, "", "      main }")), [4, FLOW]);
    expectFails(runPins(`jobs:\n  a:\n    steps: [ ${open("'")}\n      uses: a/b@${SHA}\n      main } ]\n`), [3, FLOW]);
  });

  it("AC-15: names a pinned-looking ref with a `\\` in it, which YAML may read as an escape", () => {
    expectFails(runPins(steps(`- uses: "actions/checkout\\x40v4@${SHA}"`)), [4, `actions/checkout\\x40v4@${SHA}`]);
    expectFails(runPins(steps(`- { uses: "actions/checkout\\u0040v4@${SHA}" }`)), [4, `actions/checkout\\u0040v4@`]);
    expectFails(runPins(steps(`- uses: actions/checkout\\@${SHA}`)), [4, `actions/checkout\\@${SHA}`]);
  });

  it("AC-16: names an unclosed `[` or `{` inside a quoted value, a false positive it accepts", () => {
    expectFails(runPins(steps(`- uses: actions/checkout@${SHA}`, "  with: { a: '[' }")), [5, FLOW]);
    expectFails(runPins(steps(`- uses: actions/checkout@${SHA}`, `  with: { a: "{x" }`)), [5, FLOW]);
  });

  it("AC-17: names a file that is not UTF-8 text, and drops a UTF-8 byte order mark", () => {
    const text = steps("- uses: actions/checkout@v4");
    const NOT_UTF8 = "not UTF-8 text (a NUL byte, a UTF-16 byte order mark or an invalid byte): save it as UTF-8";
    const utf16le = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(text, "utf16le")]);
    const utf16be = Buffer.from(utf16le).swap16();
    for (const bytes of [utf16le, utf16be, Buffer.from(text, "utf16le"), Buffer.from(`${text}\0`)]) {
      expectFails(runFiles({ ".github/workflows/x.yml": bytes }), [1, NOT_UTF8]);
      const action = runFiles({ "tools/x/action.yml": bytes });
      expect(action.status).toBe(1);
      expect(action.stderr).toContain(`${join("tools", "x", "action.yml")}:1  ${NOT_UTF8}`);
    }
    const bom = (body: string) => Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(body)]);
    expectFails(runFiles({ ".github/workflows/x.yml": bom(text) }), [4, "actions/checkout@v4"]);
    const honest = runFiles({ ".github/workflows/x.yml": bom(steps(`- uses: actions/checkout@${SHA}`)) });
    expect(honest.stderr).toBe("");
    expect(honest.status).toBe(0);
    // A tracked action file deleted from the work tree is read from its blob (empty here), not from the work tree.
    const empty = "e69de29bb2d1d6434b8b29ae775ad8c2e48c5391";
    const gone = runFiles({ "e.txt": "" }, [
      ["init", "-q"],
      ["add", "e.txt"],
      ["update-index", "--add", "--cacheinfo", `100644,${empty},tools/x/action.yml`],
    ]);
    expect(gone.stderr).toBe("");
    expect(gone.status).toBe(0);
  }, 30_000);

  it("AC-18: a `]` or `}` in a block key does not cancel the flow collection after it", () => {
    const hidden = (key: string, gap = "") =>
      `jobs:\n  a:\n    strategy:\n      matrix:\n        include:\n          - ${key}: &s { name: x,\n` +
      `              uses: actions/checkout@${SHA}\n${gap}             main }\n    steps:\n      - *s\n`;
    for (const workflow of [hidden("x]"), hidden("x}"), hidden("x]", "\n"), hidden("a]]")]) {
      expectFails(runPins(workflow), [6, FLOW]);
    }
    expectFails(runPins(`x]: &j { uses: o/r/.github/workflows/w.yml@${SHA}\n  main }\njobs:\n  a: *j\n`), [1, FLOW]);
    expectFails(runPins(steps("- run: echo ] [")), [4, FLOW]);
  });

  it("AC-19: names a verbatim tag, whose text can hold a flow bracket", () => {
    const TAG = "verbatim tag (!<...>): drop the tag";
    for (const tag of ["!<x]>", "!<]>", "!<x}>", "!<x]]>"]) {
      const run = runPins(steps(`- { name: x, env: ${tag} {},`, `    uses: actions/checkout@${SHA}`, "  main }"));
      expectFails(run, [4, TAG]);
    }
    expectFails(runPins(steps(`- !<x[]> uses: actions/checkout@${SHA},main`)), [4, TAG]);
    expectFails(runPins(steps(`- !<x[]> uses: actions/checkout@${SHA}]`)), [4, TAG]);
    const job = runFiles({
      ".github/workflows/x.yml": `jobs:\n  a: !<x[]> { uses: o/r/.github/workflows/w.yml@${SHA},main }\n`,
    });
    expect(job.status).toBe(1);
    expect(job.stderr).toContain(`${X}:2  ${TAG}`);
  });

  it("AC-20: names a workflow or action file that cannot be read, or that git tracks as a link", () => {
    const READ = "file cannot be read (ENOENT): fix the link or rename the file";
    const LINK = "tracked as a symbolic link: commit the file itself";
    for (const path of [".github/workflows/x.yml", "tools/x/action.yml"]) {
      for (const [git, message] of [
        [[], READ],
        [[["init", "-q"]], READ],
        [
          [
            ["init", "-q"],
            ["add", "-A"],
          ],
          LINK,
        ],
      ] as [string[][], string][]) {
        const dir = mkdtempSync(join(tmpdir(), "pharn-pins-"));
        temps.push(dir);
        mkdirSync(join(dir, dirname(path)), { recursive: true });
        symlinkSync("missing.yml", join(dir, path));
        for (const args of git) expect(spawnSync("git", args, { cwd: dir, encoding: "utf8" }).status).toBe(0);
        const run = spawnSync(process.execPath, [SCRIPT], { cwd: dir, encoding: "utf8" });
        expect(run.status).toBe(1);
        expect(run.stderr).toContain(`${join(...path.split("/"))}:1  ${message}`);
      }
    }
  }, 30_000);

  it("AC-21: names a file whose name holds U+FFFD, which a name that is not UTF-8 reads as", () => {
    const NAME = "file name is not UTF-8 or holds U+FFFD: rename the file";
    const pinned = steps(`- uses: actions/checkout@${SHA}`);
    const flow = runFiles({ ".github/workflows/x\ufffd.yml": pinned });
    expect(flow.status).toBe(1);
    expect(flow.stderr).toContain(`${join(".github", "workflows", "x\ufffd.yml")}:1  ${NAME}`);
    const action = runFiles({ "tools/\ufffd/action.yml": pinned }, [
      ["init", "-q"],
      ["add", "-A"],
    ]);
    expect(action.status).toBe(1);
    expect(action.stderr).toContain(`tools/\ufffd/action.yml:1  ${NAME}`);
  }, 30_000);

  it("AC-22: reads a tracked file from its blob, so no git attribute or edit of the work tree hides a uses", () => {
    const unpinned = steps('- "uses": actions/checkout@v4');
    const UTF7 = ".github/workflows/x.yml working-tree-encoding=UTF-7";
    for (const attributes of [
      { ".gitattributes": `${UTF7}\n` },
      // A `.gitattributes` that rewrites itself on checkout, so the work-tree copy no longer names the UTF-7 rule.
      { ".gitattributes": `.gitattributes ident\n${UTF7} note=$Id$\n` },
      { ".github/workflows/.gitattributes": ".gitattributes ident\nx.yml working-tree-encoding=UTF-7 n=$Id$\n" },
      { ".gitattributes": `.gitattributes working-tree-encoding=UTF-16\n${UTF7}\n` },
      { ".gitattributes": "*.yml filter=hide\n" },
    ]) {
      expectFails(runClone({ ...attributes, ".github/workflows/x.yml": unpinned }), [4, "actions/checkout@v4"]);
    }
    const pinned = steps(`- uses: actions/checkout@${SHA}`);
    // The work tree says pinned, the committed blob does not.
    expectFails(runClone({ ".github/workflows/x.yml": unpinned }, { ".github/workflows/x.yml": pinned }), [
      4,
      "actions/checkout@v4",
    ]);
    // A file git does not track yet is read from the work tree.
    const added = runClone({ ".github/workflows/x.yml": pinned }, { "tools/y/action.yml": unpinned });
    expect(added.status).toBe(1);
    expect(added.stderr).toContain("tools/y/action.yml:4  actions/checkout@v4");
    for (const attributes of ["* text eol=crlf\n", "* text=auto\n", "*.yml filter=hide ident\n"]) {
      const honest = runClone({ ".gitattributes": attributes, ".github/workflows/x.yml": pinned });
      expect(honest.stderr).toBe("");
      expect(honest.status).toBe(0);
    }
  }, 30_000);

  it("AC-23: fails when git cannot list the files of its work tree, and never walks the work tree instead", () => {
    const pinned = steps(`- uses: actions/checkout@${SHA}`);
    const dir = mkdtempSync(join(tmpdir(), "pharn-pins-"));
    temps.push(dir);
    mkdirSync(join(dir, ".github", "workflows"), { recursive: true });
    writeFileSync(join(dir, ".github", "workflows", "x.yml"), pinned);
    for (const args of [
      ["init", "-q"],
      ["add", "-A"],
    ]) {
      expect(spawnSync("git", args, { cwd: dir, encoding: "utf8" }).status).toBe(0);
    }
    writeFileSync(join(dir, ".git", "index"), "not an index");
    const broken = spawnSync(process.execPath, [SCRIPT], { cwd: dir, encoding: "utf8" });
    expect(broken.status).toBe(1);
    expect(broken.stderr).toContain("git ls-files -s -z failed inside a git work tree");
    const stray = runFiles({ ".git": "gitdir: missing\n", ".github/workflows/x.yml": pinned });
    expect(stray.status).toBe(1);
    expect(stray.stderr).toContain("git cannot read the work tree here");
  }, 30_000);

  it("AC-13: without git, still reads a workflow or action file under node_modules inside .github", () => {
    const run = runFiles({ ".github/actions/node_modules/x/action.yml": steps("- uses: actions/checkout@v4") });
    expect(run.status).toBe(1);
    expect(run.stderr).toContain(
      `${join(".github", "actions", "node_modules", "x", "action.yml")}:4  actions/checkout@v4`,
    );
  });

  it("AC-10: still names each rule's line after a long run of the text it reads", () => {
    const long = "a".repeat(50000);
    expectFails(runPins(`jobs:\n  a:\n    env: { K: &k uses }\n    steps:\n      - *${long} : x\n`), [5, ALIAS]);
    expectFails(runPins(steps(`- uses:${" ".repeat(50000)}# ${long}`)), [4, EMPTY]);
    expectFails(runPins(steps(`- name: ${"'' ".repeat(20000)}'x`)), [4, QUOTE]);
    expectFails(runPins(steps(`- name: x${"[".repeat(50000)}`)), [4, FLOW]);
    expectFails(runPins(steps(`- name: { ${"' \" [ ".repeat(20000)}`)), [4, FLOW]);
  });
});
