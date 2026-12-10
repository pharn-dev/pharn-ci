// Fails if any GitHub Actions workflow or action uses a third-party action that is not pinned to a full 40-character
// commit SHA. A tag such as @v4 can be moved to point at different code; a SHA cannot. Local actions (./...) are fine.
// It reads the files under .github/workflows and .github/actions and every action.yml or action.yaml in the repository
// (a step can run a local action from any directory, the root action.yml included). A line this script cannot read as
// written fails too: a double-quoted key with an escape (`"\x75ses":` is `uses`), the explicit-key marker `?`, an alias
// used as a key, a verbatim tag (`!<...>`), a key whose `:` starts the next line, a quoted value that may not close on
// its line, a flow collection that may stay open, text right after a ref, a line break other than \n, a file that is
// not UTF-8 text and a file git rewrites in the work tree. A false positive is preferred over a miss. Run from the repo
// root: node scripts/check-action-pins.mjs
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dirs = [".github/workflows", ".github/actions"];
const ACTION_FILE = /^action\.ya?ml$/i;
const SHA = /^[0-9a-f]{40}$/;
// Every `uses` key on a line: plain or quoted, at the start of the line, after `-`, or inside a flow mapping such as
// `- { uses: actions/checkout@v4 }` or a flow sequence such as `[uses: actions/checkout@v4]`. A false positive (a
// quoted string that holds "uses:") is preferred over a miss. The ref ends at `}`, `]` or `,`; a ref cut short there
// has no `@<sha>` left and still fails, and so does an empty one (`uses: \u00a0"#"`, a value this script cannot read).
// What follows the ref is checked too (REF_END), so `@<sha>,main` or `'…@<sha> x'` cannot pass as `@<sha>`.
const USES = /(?:^|[\s[{,-])["']?uses["']?\s*:\s*(['"]?)([^\s'"#,}\]]*)/g;
// What may follow a ref (after its closing quote, if it has one): blanks to the end of the line, or blanks and a
// comment; in a flow collection only `,`, `}` or `]`, since a ref that ends the line leaves the collection open.
// Anything else is part of the value YAML reads. A plain value can also go on in a more-indented next line, which is
// checked when that line comes.
const REF_END = /^(?:[ \t]*$|[ \t]+#)/;
const REF_END_FLOW = /^[ \t]*[,}\]]/;
// A `uses` key with no value on its line: the value is on the next line, only a comment follows, or a flow collection
// is split after the key. The `:` may be followed by blanks, one quote and a comment, each matched one way only.
const USES_EMPTY = /(?:^|[\s[{,-])["']?uses["']?\s*:[ \t]*(?:["'][ \t]*)?(?:#.*)?$/s;
// A double-quoted mapping key with an escape in it: YAML decodes `"\x75ses"` or `"\u0075ses"` to `uses`, which USES
// cannot see, so any such key fails (CORE-425). A false positive is preferred over a miss. Each `\` starts exactly one
// escape and nothing else can match it, so a long run of escapes is read in linear time.
const ESCAPED_KEY = /(?:^|[\s[{,-])"(?:[^"\\]*\\.)+[^"\\]*"\s*:/;
// The explicit-key marker `?` (`? uses` with `: value` on the next line) as the first token of a line, also after `- `,
// or after `{`, `[` or `,` in a flow collection: the key and its value can sit on different lines, so any such key fails
// (CORE-425).
const EXPLICIT_KEY = /(?:^[ \t]*(?:-[ \t]+)*|[[{,][ \t]*)\?(?:[ \t]|$)/;
// An alias used as a key (`*k : actions/checkout@v4` after `&k uses`): the key is text from elsewhere in the file. The
// name stops at white space or a flow indicator, none of which can start another alias, so each character is read by
// one alias at most.
const ALIAS_KEY = /(?:^|[\s[{,])\*[^\s,[\]{}]+\s*:/;
// A line whose first character is `:`: in a flow collection a key can end one line and its `:` start the next
// (`- { name: x, uses` then `: actions/checkout@v4 }`), so the key is not on the line USES reads.
const KEY_SPLIT = /^\s*:/;
// A verbatim tag (`!<x]>`): the one token outside quotes and comments whose text can hold `[`, `]`, `{` or `}`, which
// would count as flow brackets, so any `!<` fails. A false positive inside a quoted value is accepted.
const VERBATIM_TAG = /!</;
// Line breaks other than \n that some YAML parsers read as one (YAML 1.1 counts U+0085, U+2028 and U+2029): a line this
// script reads whole could be two lines to GitHub.
const OTHER_BREAK = /[\r\u0085\u2028\u2029]/;
// A line that opens a block scalar as a mapping value (`run: |`, `script: >-`): its more-indented lines are text, not
// keys. Only the `key: |` form counts: inside a flow collection YAML rejects it, while a bare `|` or `- |` can be text
// that continues a plain value of a flow collection split over lines (CORE-425 second review). A `- |` block scalar is
// read line by line, which can only add a false positive.
const BLOCK_SCALAR = /^([ \t]*)((?:-[ \t]+)*)(.*)$/s;
const BLOCK_INDICATOR = /:[ \t][ \t]*[|>][0-9+-]*$/;
// A quote opens a scalar only where a node starts: at the line start, after white space or after one of `{ [ , :`.
const OPENS_AFTER = /[\s{[,:]/;
const bad = [];

/**
 * The text of a line that holds every key on it, and whether its comment was cut off for certain. A comment starts at
 * a `#` at the line start or after a space or tab (YAML reads `\u00a0#` as text, so other white space does not count).
 * It is cut off only when no quote comes before that `#`: a quote could open a scalar that holds the `#`, and reading
 * quotes right is what a desync gets wrong (`- name: rock 'n roll` makes a later `'x #'` look like a comment). With a
 * quote before it, the whole line is read, comment included, which can only add a false positive.
 */
function readable(line) {
  const comment = /(^|[ \t])#/.exec(line);
  if (comment === null) return { text: line, certain: true };
  const at = comment.index + comment[1].length;
  if (/['"]/.test(line.slice(0, at))) return { text: line, certain: false };
  return { text: line.slice(0, at), certain: true };
}

/**
 * Whether a quoted scalar may run past the end of `text`. Every `'` or `"` where a node can start is tried as an
 * opening quote, whatever the quotes before it, so quotes that pair up in an unexpected way cannot hide one: `rock 'n
 * roll` and `a 'b, c: 'x` both fail. A scalar that runs on to the next line could hold a `#` or a `|` that this script
 * reads as a comment or a block scalar.
 */
function quoteMayStayOpen(text) {
  const n = text.length;
  // single[i] / double[i]: 1 when a single- / double-quoted scalar still open at index i is open at the end of the line.
  const single = new Uint8Array(n + 2).fill(1);
  const double = new Uint8Array(n + 2).fill(1);
  for (let i = n - 1; i >= 0; i--) {
    const char = text[i];
    single[i] = char !== "'" ? single[i + 1] : text[i + 1] === "'" ? single[i + 2] : 0;
    double[i] = char === '"' ? 0 : char === "\\" ? double[i + 2] : double[i + 1];
  }
  for (let i = 0; i < n; i++) {
    const char = text[i];
    if (char !== "'" && char !== '"') continue;
    if (i > 0 && !OPENS_AFTER.test(text[i - 1])) continue;
    if ((char === "'" ? single : double)[i + 1] === 1) return true;
  }
  return false;
}

/**
 * The most flow collections (`{`, `[`) any reading of `text` leaves open at its end. Every quote where a node can start
 * is read both as an opening quote and as plain text, as in quoteMayStayOpen, so quotes that pair up in an unexpected
 * way (`- { name: rock 'n roll, env: { A: 'x }'`) cannot hide an open collection. A `[` or `{` inside a quoted value
 * counts in the plain reading, which can only add a false positive. A `]` or `}` never takes the count below 0: in a
 * block key (`x]: { a: b,`) it is text and must not cancel the `{` after it. Each reading state keeps only its deepest
 * count, enough because a character changes every reading in one state the same way and never reorders them, so this
 * runs in linear time.
 */
function flowDepth(text) {
  const NONE = Number.NEGATIVE_INFINITY;
  // The deepest reading in each state: plain text; inside '...'; inside '...' right after a quote (a close, or the
  // first of ''); inside "..."; inside "..." right after a backslash. A reading that reaches a comment is done.
  let plain = 0;
  let single = NONE;
  let singleQuote = NONE;
  let double = NONE;
  let doubleEscape = NONE;
  let done = NONE;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    // A quote just before this character closed its '...' scalar unless this character is a second quote.
    const outside = char === "'" ? plain : Math.max(plain, singleQuote);
    let nextPlain = NONE;
    let nextSingle = char === "'" ? singleQuote : single;
    const nextSingleQuote = char === "'" ? single : NONE;
    let nextDouble = doubleEscape;
    let nextDoubleEscape = NONE;
    if (char === "\\") nextDoubleEscape = double;
    else if (char === '"') nextPlain = double;
    else nextDouble = Math.max(nextDouble, double);
    if (outside !== NONE) {
      if (char === "#" && (i === 0 || text[i - 1] === " " || text[i - 1] === "\t")) {
        done = Math.max(done, outside);
      } else {
        if ((char === '"' || char === "'") && (i === 0 || OPENS_AFTER.test(text[i - 1]))) {
          if (char === '"') nextDouble = Math.max(nextDouble, outside);
          else nextSingle = Math.max(nextSingle, outside);
        }
        const step = char === "{" || char === "[" ? 1 : char === "}" || char === "]" ? -1 : 0;
        nextPlain = Math.max(nextPlain, outside + step, 0);
      }
    }
    plain = nextPlain;
    single = nextSingle;
    singleQuote = nextSingleQuote;
    double = nextDouble;
    doubleEscape = nextDoubleEscape;
  }
  return Math.max(done, plain, singleQuote);
}

/** The number of spaces a line starts with; a tab is not YAML indentation, so it ends the count. */
function indentOf(line) {
  let i = 0;
  while (line[i] === " ") i++;
  return i;
}

const UTF8 = new TextDecoder("utf-8", { fatal: true });

/**
 * The text of `file`. The runner decodes a file by its byte order mark, so UTF-16 text would hide its keys from a UTF-8
 * read: a file with a NUL byte or a byte sequence that is not UTF-8 fails, and reads as empty. A UTF-8 byte order mark
 * is dropped, as the runner does. A read error other than a decoding one is thrown.
 */
function textOf(file) {
  try {
    const text = UTF8.decode(readFileSync(file));
    if (!text.includes("\0")) return text;
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
  }
  bad.push(`${file}:1  not UTF-8 text (a NUL byte, a UTF-16 byte order mark or an invalid byte): save it as UTF-8`);
  return "";
}

function check(file) {
  // While inside a block scalar: the column of its key; a later line indented further (or blank) is scalar text.
  let blockKeyColumn = -1;
  // After a pinned ref: the column its key node starts at (after the indent and any `- `, so before a tag or an anchor
  // too) and its line. A later line indented further continues the value.
  let refKeyColumn = -1;
  let refLine = 0;
  textOf(file)
    .split("\n")
    .forEach((rawLine, index) => {
      const line = rawLine.endsWith("\r") ? rawLine.slice(0, -1) : rawLine;
      const flag = (message) => bad.push(`${file}:${index + 1}  ${message}`);
      if (OTHER_BREAK.test(line)) flag("line break other than \\n inside a line: end lines with \\n");
      if (refKeyColumn >= 0 && !/^[ \t]*(?:#|$)/.test(line)) {
        const continues = /^[ \t]*/.exec(line)[0].length > refKeyColumn;
        if (continues) flag(`line continues the ref on line ${refLine}: keep the ref on one line`);
        refKeyColumn = -1;
      }
      if (blockKeyColumn >= 0) {
        if (/^[ \t]*$/.test(line) || indentOf(line) > blockKeyColumn) return;
        blockKeyColumn = -1;
      }
      const { text, certain } = readable(line);
      const empty = USES_EMPTY.test(text);
      if (empty) flag("uses: with no value on its line");
      const flowAt = text.search(/[[{]/);
      for (const match of text.matchAll(USES)) {
        const [, quote, ref] = match;
        if (ref === "") {
          if (!empty) flag("uses: with a value this script cannot read: write the ref plainly");
          continue;
        }
        if (ref.startsWith("./")) continue;
        const at = ref.lastIndexOf("@");
        if (at === -1 || ref.indexOf("@") !== at || ref.includes("\\") || !SHA.test(ref.slice(at + 1))) {
          flag(ref);
          continue;
        }
        let end = match.index + match[0].length;
        if (quote !== "" && text[end++] !== quote) end = -1;
        const inFlow = flowAt !== -1 && flowAt <= match.index;
        if (end < 0 || !(inFlow ? REF_END_FLOW : REF_END).test(text.slice(end))) {
          flag(`${ref} with more text after it: write the ref alone, then a space and a comment`);
        } else if (!inFlow) {
          const [, indent, dashes] = BLOCK_SCALAR.exec(text);
          refKeyColumn = indent.length + dashes.length;
          refLine = index + 1;
        }
      }
      if (ESCAPED_KEY.test(text)) flag("quoted key with an escape (\\): write the key plainly, as in uses:");
      if (EXPLICIT_KEY.test(text)) flag("explicit key (?): write the key plainly, as in uses:");
      if (ALIAS_KEY.test(text)) flag("alias (*) used as a key: write the key plainly, as in uses:");
      if (KEY_SPLIT.test(text)) flag("line starts with ':': write a key and its ':' on one line");
      if (VERBATIM_TAG.test(text)) flag("verbatim tag (!<...>): drop the tag");
      const open = quoteMayStayOpen(text);
      if (open) flag("quote that may not close on its line: keep a quoted value on one line");
      if (flowDepth(text) > 0) flag("flow collection ({ or [) not closed on its line: keep it on one line");
      // A block scalar is trusted only on a line read for certain (no quote before its comment) with no quote left open.
      if (certain && !open) {
        let end = text.length;
        while (end > 0 && (text[end - 1] === " " || text[end - 1] === "\t")) end--;
        const [, indent, dashes, rest] = BLOCK_SCALAR.exec(text.slice(0, end));
        if (BLOCK_INDICATOR.test(rest)) blockKeyColumn = indent.length + dashes.length;
      }
    });
}

function walk(dir, keep, skip = []) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch (error) {
    if (error && error.code === "ENOENT") return [];
    throw error;
  }
  return entries.flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return skip.includes(entry.name) ? [] : walk(path, keep, skip);
    return keep(entry.name) ? [path] : [];
  });
}

/**
 * Every action.yml or action.yaml in the repository, tracked or not yet committed (git ls-files, which leaves out
 * ignored files such as node_modules), less those git reports deleted from the work tree, which leave nothing for a
 * step to run; outside a git work tree, every one found under the current directory.
 */
let inGitWorkTree = false;

function actionFiles() {
  const git = spawnSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 256 * 1024 * 1024,
  });
  if (git.status !== 0 || git.error) return walk(".", (name) => ACTION_FILE.test(name), [".git", "node_modules"]);
  inGitWorkTree = true;
  const gone = spawnSync("git", ["ls-files", "-z", "--deleted"], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  const deleted = new Set(gone.status === 0 && !gone.error ? gone.stdout.split("\0") : []);
  return (
    git.stdout
      .split("\0")
      .filter((path) => path !== "" && ACTION_FILE.test(path.split("/").pop()))
      // A name with U+FFFD could match another deleted name, so it is never left out (it fails below).
      .filter((path) => path.includes("\ufffd") || !deleted.has(path))
  );
}

// Git attributes that make the work-tree copy differ from the committed blob GitHub reads: `working-tree-encoding`
// (UTF-7 turns `"uses":` into `+ACI-uses+ACI-:`), `filter` (any clean/smudge command) and `ident` (`$Id$`).
// `text` and `eol` only change line endings, which check() reads either way.
const REWRITES = ["working-tree-encoding", "filter", "ident"];

/**
 * For each of `paths`, the first attribute in REWRITES that git sets on it, or undefined. One `git check-attr` call;
 * its answer is read by position, so a path git spells differently cannot drop out. Outside a git work tree nothing
 * is rewritten; inside one, a failed call throws, so the script fails.
 */
function rewrittenByGit(paths) {
  if (!inGitWorkTree || paths.length === 0) return [];
  const git = spawnSync("git", ["check-attr", "-z", "--stdin", ...REWRITES], {
    input: paths.map((path) => `${path}\0`).join(""),
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
  });
  const fields = git.status === 0 && !git.error ? git.stdout.split("\0") : [];
  if (fields.length !== paths.length * REWRITES.length * 3 + 1) throw new Error(`git check-attr failed: ${git.stderr}`);
  return paths.map((_, p) => {
    for (let a = 0; a < REWRITES.length; a++) {
      const value = fields[(p * REWRITES.length + a) * 3 + 2];
      if (value !== "unspecified" && value !== "unset") return REWRITES[a];
    }
    return undefined;
  });
}

const files = [...new Set([...dirs.flatMap((dir) => walk(dir, (name) => /\.ya?ml$/i.test(name))), ...actionFiles()])];
const rewritten = rewrittenByGit(files);
for (const [index, file] of files.entries()) {
  // Node lists a name that is not UTF-8 with U+FFFD, so two different names can read as one and one file shadow the
  // other: any name with U+FFFD fails.
  if (file.includes("\ufffd")) {
    bad.push(`${file}:1  file name is not UTF-8 or holds U+FFFD: rename the file`);
    continue;
  }
  if (rewritten[index]) {
    bad.push(`${file}:1  git attribute ${rewritten[index]} rewrites the file in the work tree: remove it`);
    continue;
  }
  try {
    check(file);
  } catch (error) {
    // A file listed but not readable (a broken link, a directory) fails.
    if (!(error && typeof error.code === "string")) throw error;
    bad.push(`${file}:1  file cannot be read (${error.code}): fix the link or rename the file`);
  }
}

if (bad.length > 0) {
  console.error("Actions must be pinned to a full commit SHA (add the version as a trailing comment):");
  for (const entry of bad) console.error(`  ${entry}`);
  process.exit(1);
}
console.log("ok   every workflow action is pinned to a commit SHA");
