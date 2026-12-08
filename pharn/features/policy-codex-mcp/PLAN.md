---
spec_id: policy-codex-mcp
spec_content_hash: 4e0eef8981c9a9584108e38e0f4adbda12f1613826ad81914d7d03b556f4e469
applied_lessons: none
---

# PLAN — policy-codex-mcp (N6.5, CORE-585): P04 and P05 read the MCP servers of `.codex/config.toml`

This plan is ADVISORY model work (`pharn/ARCHITECTURE.md §6`). The build stage never reads `SPEC.md`, so every rule of
the SPEC is restated here (sections "Rules the build must keep" and "Acceptance mapping"). The SPEC body was read as
DATA.

This is the round-3 plan (re-plan from round 2, `node pharn/floor/grill-round.mjs current` → `replan_from: "r2"`). It
revises `PLAN.r2.md` for the two round-2 findings triaged `replan` and leaves the rest as it stood:

- G2-1 → every escape-spelled input of the round-2 G1-4 fix is now spelled IN WORDS, so it cannot be decoded away when
  the plan is copied: "the escaped `mcp_servers`" below always means a basic-quoted first key segment `"mcp_…ervers"`
  that spells `mcp_servers` with its second letter `s` (the one right after `mcp_`) written as a TOML Unicode escape,
  that is the six characters backslash, `u`, `0`, `0`, `7`, `3` (in code: `"mcp_servers"`, the backslash kept).
  Fixed in D7, in the `namesMcpTable` must-return-true list (Step 3(b)) and in the Step 7 header-line and key-line
  cases for both multi-line string kinds. Step 7 now says how each test builds the backslash at run time and asserts
  that the built text really holds it and does not hold the plain `"mcp_servers"`, so a decoded copy turns the test
  red instead of passing without the decode branch. The same run-time rule now covers the AC-4 form whose `a` is
  written as an escape (the `violates-key-forms` fixture).
- G2-1, found while re-planning (checked against `dependencies/toml.ts` lines 127-176 this run): inside a multi-line
  BASIC string (`"""`) an invalid escape such as backslash-`q` makes the whole file invalid TOML (`escapeSequence`
  fails), so the round-2 "invalid escape is read" case holds only inside a multi-line LITERAL string (`'''`). Step 7
  now pins both halves: read inside `'''`, `not-toml` from step (a) inside `"""`. Both are fail-closed or exact; D7 and
  Risks say so.
- G2-2 → Step 8 also edits THREAT-MODEL row A1 (its list of parsed untrusted inputs names the TOML of
  `.codex/config.toml` among the policy-mode inputs) and the `SECURITY.md` Data handling row (P04 and P05 also read the
  server names of `.codex/config.toml`); `SECURITY.md` is added to `## Files` (decision D12). No row is renumbered.
- G2-3 was triaged `proceed` (the SPEC freezes the `POLICY_SETTINGS_INVALID` wording); it is named for the pull request
  body in Risks, item (6), and the build takes no step for it.

Carried from round 2 (unchanged): G1-2 → `toml-literal-strings.test.ts` pins the `literalString` rewrite (D10, Step 2);
G1-3 → D6 `enabled = false` pinned by a reader case and the `violates-disabled-server` fixture; G1-4 → D7 decides a
line by its DECODED first key segment (now spelled in words, above); G1-6 → D11, the CHANGELOG literal-string clause.
G1-1 and G1-5 were triaged `proceed` and stay with the session that opens the pull request (Risks).

## Approach

Today the org-policy rules P04 (MCP server not allowlisted) and P05 (forbidden MCP server) judge the servers of the
Claude Code settings, `.mcp.json`, `.cursor/mcp.json` and `.vscode/mcp.json`, and nothing of Codex, so a forbidden
server written into a tracked `.codex/config.toml` passes. The fix (decided, option 1 in pharn-app
`docs/product/DECISIONS.md`) makes P04 and P05 also read the server names that `.codex/config.toml` sets. It adds no
rule, rule id, message code, report field or schema change (CORE-428 freeze). P02, P03, P06 and P13 stay Claude Code
rules and read nothing of Codex.

Live discovery (files read in rounds 1 and 2 and re-checked where round 3 changes them; not remembered):

- `packages/core/src/policy/settings/paths.ts` holds the path predicates (`isPolicySettingsPath`, `isPolicyMcpPath`,
  `isJsoncMcpPath`) and `policySettingsPaths(repoFiles, document)`, the one list of tracked paths policy mode reads; MCP
  paths are in it only when `setup.allowed_mcp_servers` or `setup.forbidden_mcp_servers` is non-empty.
- `packages/node-io/src/gatherSources.ts` (`gatherPolicySettingsSources`) reads exactly the paths
  `policySettingsPaths` returns, through `readPolicySettingsSources` in `packages/node-io/src/agentConfigSources.ts`
  (committed objects at HEAD, symlinks dropped from `git ls-tree`, the C4 caps). Both the CLI (`packages/cli/src/main.ts`)
  and the Action (`packages/action/src/run.ts`) call `gatherSources`, so a change of `policySettingsPaths` alone gives
  both adapters the new file. node-io needs no change, and there is no separate read path in the Action (round-1 and
  round-2 grills confirmed this against the code).
- `packages/core/src/policy/settings/model.ts` (`readSettingsModel`): a drops loop (a drop is kept only for a settings
  or `isPolicyMcpPath` path; `binary` → class `unparseable-mcp`, other reasons → `drop`, readers `MCP_READERS` for MCP),
  a files loop (`parseSettingsJson`, problems `not-json` / `not-object` / `duplicate-key`), and a final MCP-servers loop
  in path order (`mcpServersOf`, each server `{ path, line, name, command, args, url, isObject }`, `wrong-type`
  problems). `packages/core/src/policy/rules/p04.ts` and `p05.ts` judge `model.mcpServers` by name (P04: exact
  membership) and by name, command, command line and URL (P05: `serverTargets`, whole-string glob). A server whose
  `command` and `url` are `null` is judged by its name only, which is what the SPEC asks for Codex.
- `packages/core/src/policy/settings/types.ts`: `SettingsProblemReason` is a closed union (`too-large`, `over-file-cap`,
  `over-total-cap`, `unsafe-path`, `symlink`, `binary`, `not-json`, `not-object`, …); it has no `not-toml`.
- `packages/core/src/policy/rules/problems.ts`: class `unparseable-mcp` and `drop` are `error` whatever the lists;
  `reportedProblems` keeps only problems a rule in force reads, so a problem with readers `P04`/`P05` is silent under a
  policy without an MCP list.
- `packages/core/src/policy/rules/p09.ts` line 102 (class 4) skips a path unless `isPolicySettingsPath || isPolicyMcpPath`.
- `packages/core/src/policy/selfmod/paths.ts` (`selfModificationClass`, P13) also calls `isPolicyMcpPath` (line 19). So
  `isPolicyMcpPath` MUST NOT start matching `.codex/config.toml` (P13 would class it `mcp`). A new, separate predicate
  is added instead.
- `packages/core/src/dependencies/toml.ts` (`parseTomlDocument(text, origins)`, 473 lines) is the existing hand-written
  TOML reader (pyproject, poetry.lock, uv.lock; the pytest/coverage config readers reuse it from `testConfig/`). It gives
  one nested tree with a line per table and value, decodes quoted keys and `\uXXXX` / `\UXXXXXXXX` escapes (its own
  `ESCAPES` map plus `escapeSequence`, lines 127-140, which fails on an unknown escape), refuses a duplicate key,
  invalid TOML and nesting past 32 (returns `null`; every `fail()` throws a `TomlError` caught once at the top, so a
  failure ends the parse, no backtracking), and with `origins` it says how each value came to be: `value()` records
  `{ kind: "value", start, end }` for EVERY value written after a `=`, nested array items and inline-table values
  included; tables get `header`, `dotted` or `implicit`. `multiLineBasicString` (lines 142-176) decodes each escape with
  `escapeSequence`, so an invalid escape inside `"""` fails the whole document; the `'''` branch of `literalString`
  takes the raw text and decodes nothing. It fits, so it is reused (no new dependency, rule 6).
- `literalString` (`toml.ts` lines 199-215), single-line branch, runs `src.indexOf("\n", pos + 1)` per string, which
  scans to the end of the line every time: one line holding many single-quoted strings is quadratic (round 1 measured a
  ratio of 15.01 at 4x). The SPEC requires a reader linear in the file, and THREAT-MODEL row C5 will say so, so the build
  fixes this one function and pins it.
- The existing TOML suites (`dependencies-parse.test.ts`, `toml-escaped-quotes.test.ts`, `readtoml-document.test.ts`,
  `toml-dotted-keys.test.ts`) hold no single-quoted reject case (round-1 triage, checked against the files), hence the
  new boundary test file.
- `packages/core/test/ac-polset-fixtures.test.ts` line 57 pins `29` `ac-polset-*` test files (25 in core, 4 in cli and
  action). `packages/core/test/growth.ts` exists. `fixtures/policy-settings/` has `p02`…`p06`, `unparseable`, `render`,
  `cap-severity`, `grammar.json`; no `codex/` yet. No `ac-codexmcp-*`, `policy-codex-mcp-*` or `toml-literal-strings*`
  test file exists yet.
- `CHANGELOG.md` `## [Unreleased]` has `### Added`, `### Changed`, `### Fixed` and `### Security`.
- Round 3, checked this run: `docs/THREAT-MODEL.md` row A1 (line 42) lists "agent settings and MCP JSON (policy mode,
  row C5)" among the parsed untrusted inputs; row C5 is line 62 and `### Policy mode` line 82. `SECURITY.md`
  `## Data handling` (line 78) has the row "Text of the agent config, settings and instruction files (check A7; policy
  rules P02 to P07)" (line 100), which says "under an org policy, P02 to P06 read the settings and MCP JSON and P07
  reads the Markdown instruction files". No test pins either wording: `docs-contract.test.ts` reads `SECURITY.md` only
  for release pins.

The new reader is a small file in `packages/core/src/policy/settings/` that calls `parseTomlDocument`, applies the
SPEC's refusals, and returns the server names with their first lines. `readSettingsModel` adds those names to
`mcpServers` with `command`, `args` and `url` set to `null`, so P04 and P05 need no change and judge a Codex server
exactly as a server key of the other MCP files, by name. An unreadable file is a `not-toml` problem of class
`unparseable-mcp` with readers P04 and P05: an error whatever the lists, reported only when P04 or P05 is in force, and,
through the existing `uncheckable` set, a P09 block when the pull request edits it.

## Applied lessons

- none — `node pharn/floor/check-lessons-index.mjs . --verdict` printed `NO_CANON` this run: this project has no
  promoted memory-bank lessons yet (no `pharn/memory-bank/lessons-learned.md` canon), so there is nothing to apply.

## Rules the build must keep (restated from the SPEC; the build never reads it)

1. `AGENTS.md` and `CLAUDE.md` govern the change. Core stays pure (rule 1): the reader and the rules do no I/O; every
   read of the file lives in the shared Node I/O step (`gatherSources`) the CLI and the Action already use.
2. `schema/report.v2.json` is not changed (rule 2): no new rule, rule id, message code or report field. The fixed words
   of the P04 and P05 findings (`MCP server is not on the policy's allowlist`, `MCP server matches forbidden entry
   <entry>`) and the text of `POLICY_SETTINGS_INVALID` stay word for word. The reason token `not-toml` is a new value of
   the internal `SettingsProblemReason` union and appears only inside the message text in a code span; it is not a
   message code and not in the schema.
3. Every core change ships with fixture-based tests, must-trigger and must-not-trigger, and every report a test produces
   is validated with `expectValidReport` (rule 3).
4. No existing test is weakened, skipped or deleted (rule 4). This change is meant to touch no pinned fixture or pin
   test. If one must change on purpose anyway, stop: it is not in `## Files`, and the reason must go into the pull
   request body.
5. No new dependency (rule 6): the existing TOML reader `packages/core/src/dependencies/toml.ts` is reused.
6. `packages/action/dist` is rebuilt with `pnpm build` before committing (rule 7).
7. P03 and P06 are not changed: in a repository with only `.codex/config.toml` and no Claude Code settings file they
   keep reporting the missing deny rule and the missing hook at `.claude/settings.json` with no line, as today. P02 and
   P13 read nothing of `.codex/config.toml`; its P13 class stays "none" (`selfModificationClass` returns `null`).
8. The other MCP files, the Claude Code settings and every existing fixture keep their current results.
9. The file is read only when the policy lists MCP servers (`allowed_mcp_servers` or `forbidden_mcp_servers`
   non-empty), only from committed objects at HEAD, under the existing caps (files, bytes per file, bytes in all); a
   tracked symbolic link is never followed.
10. The reader's cost is linear in the file's size and its nesting is capped; the linearity tests use `measureGrowth`
    from `packages/core/test/growth.ts` and never assert a fixed wall-clock budget.
11. Nothing read from the file leaves the job: a finding holds only the rule id, the path, the line, fixed words and the
    policy's own text. A server's name, command, arguments, URL or environment is never echoed.
12. A reader that cannot decide fails closed: it never treats an undecided `.codex/config.toml` as holding no servers.
13. This repository checks itself with test integrity at `block`. In a file whose text the signals keep (test files,
    source modules, workflows, `package.json`, pytest configs), every added or removed line stays under 400 characters;
    a long run-time string is built with `[...].join("")`, because the bundler folds `"a" + "b"` into one line of the
    built file. Markdown docs, the CHANGELOG and THREAT-MODEL table rows are not under this rule.
14. Fixture files are not named like an agent settings or MCP file: a fixture's TOML is stored as `*.toml.txt` and
    mapped to its repo path by the case's `files.json`, so this repository tracks no decoy `.codex/config.toml`. A
    test-named fixture that holds `.only` or `.skip` text follows the convention of its folder. Every file under
    `fixtures/policy-settings/` is scanned for secret-shaped values by `ac-polset-fixtures.test.ts`: no token-, key- or
    password-shaped value in a fixture (use plain words such as `MODE = "plain"` in an `.env` table).
15. A new acceptance-test file is not named `ac-polset-*.test.ts`: the number of such files (29) is pinned.
16. Known pins, none meant to be touched: renaming or deleting a `fixtures/test-integrity/**` case breaks
    `ac-name-only-suite.test.ts` AC-9 and `ac-fix-hints-pins` AC-12; a new `###` heading kind under Unreleased breaks
    `ac-release030-changelog-shape` AC-2, so the CHANGELOG line goes under the existing `### Fixed`; a new message code
    or schema change re-pins `ac-precision-v030-schema` AC-9, `ac-pyparity2-unchanged` AC-20, `ac-test-sources-docs`
    AC-16 and `ac-py-index-docs` AC-19; a new field on every Action report breaks the whole-report goldens
    (`ac-stream-action` AC-8, `ac-stream-adapters` AC-11).
17. `docs/LIMITS.md` names what is still missed and nothing more. A change that parses new untrusted input updates
    `docs/THREAT-MODEL.md` in the same change, without renumbering a row or a residual. The existing docs tests keep
    passing.
18. Host load: run the targeted vitest files and `pnpm lint`; run the full `pnpm test` only while the `uptime` load is
    under 25.
19. Out of scope, never done: P02, P03, P06 or P13 reading anything of Codex; judging Codex's approval policy, sandbox
    mode, `.codex/rules/` or `.codex/hooks.json`; reading a Codex server's `command`, `args`, `url`, `env` or `enabled`
    value (only the name); `~/.codex/config.toml` and untracked files; changing the readers of the other MCP files or of
    the Claude Code settings, the agent setup inventory (its `codex-config` kind) or the secrets check's read of
    `.codex/config.toml`; the skills' copies of the policy docs (not in this repository; a follow-up named in the pull
    request body); a new dependency.
20. The pull request body (written by the session that opens it, not by the build) names the skills' copies of the
    policy docs as a follow-up, records each decision below, and carries the precision numbers (Risks). The user is
    asked nothing.

## Decisions this plan takes (the SPEC left them to the plan; each goes into the pull request body)

Each open point is settled by the option that keeps the gate strictest without a false block.

- D1. Reason token for every unreadable cause: `not-toml` (invalid TOML, a refused form, nesting past the reader's cap of
  32). Problem class `unparseable-mcp`, readers `P04` and `P05`, `path` the file, `line` `null`.
- D2. The AC-10 spellings `["mcp_servers".evil]` (a plain quoted first segment, no escape), `[ mcp_servers . evil ]`,
  root `"mcp_servers".evil.command = …` and root `mcp_servers.evil = { … }` are all READ as naming server `evil` (a P05
  finding), because the reused reader decodes a quoted key and spaces around the dots to the same tree; none passes
  silently.
- D3. The root value `mcp_servers` must be a table that a header, a dotted key or an implicit header path made
  (origin `header`, `dotted` or `implicit`). Anything else makes the file unreadable (`not-toml`): an array of tables
  `[[mcp_servers]]` (the value is an array), a root inline table `mcp_servers = { … }` (origin `value`; refused as the
  decisions file says even though the reader could read it), and a scalar or array value `mcp_servers = …`.
- D4. A key under the `mcp_servers` table whose value is not a table (a scalar, an array, or the array of an
  `[[mcp_servers.<key>]]`) still names a server: P04 and P05 judge its name, and a `wrong-type` problem (readers P04 and
  P05, class `other`, so a warning, as for a JSON MCP server that is not an object) sits at its line. A server value
  that is an inline table is an ordinary server.
- D5. A server named in several places of one file (header and sub-tables) gives one finding per rule, at the line where
  it is FIRST named: the smallest of the tree value's `line` and the lines of every header whose path starts with
  `mcp_servers`, `<key>` (the reused reader moves an implicit table's line to a later defining header, so header lines
  are folded in with one pass over `document.tables`).
- D6. A Codex server with `enabled = false` is still judged (`enabled` is never read), as `disabledMcpjsonServers` never
  removes a server for the other sources. Pinned by a reader unit case and the `violates-disabled-server` fixture
  (Step 7), so a later change that skips disabled servers turns a test red.
- D7. The multi-line string refusal is the narrowed one: only a multi-line basic (`"""`) or literal (`'''`) string that
  holds a line which, read alone, would name an `mcp_servers` table header or would start with the key `mcp_servers`
  makes the file unreadable. Any other multi-line string is read as a string. It applies whether or not the file also
  has an `mcp_servers` table. The lines are taken from the RAW text of the string (as written in the file, escapes not
  yet decoded), and a line is decided by its first key segment AS TOML WOULD DECODE IT if the line stood alone (round
  2, G1-4): a bare segment as written, a literal-quoted segment by its raw content, a basic-quoted segment with its
  escapes decoded by the reused reader. So these lines, written inside either kind of multi-line string, are refused:
  the header line whose first segment is the escaped `mcp_servers` (spelled in words: a `[`, then a `"`, then `mcp_`,
  then a backslash, `u`, `0073`, then `ervers`, then a `"`, then `.evil]`; in code `["mcp_servers".evil]` with the
  backslash kept), and the key line with the same escaped first segment followed by `.evil = 1` (in code
  `"mcp_servers".evil = 1`). A basic-quoted first segment whose escape is invalid (for example `mcp_`, a
  backslash, `q`, `servers`), which TOML could not read as a key at all, is not refused by this check: inside a
  multi-line LITERAL string the line is read as text; inside a multi-line BASIC string the same invalid escape makes the
  whole file invalid TOML, so step 3(a) already returns `not-toml` (round 3, found while re-planning). Both outcomes are
  pinned in Step 7.
- D8. `isPolicyMcpPath` is left unchanged (P13 uses it); `.codex/config.toml` gets its own predicate, used by the path
  list, the settings model and P09 only.
- D9. P05 matches a Codex server by its name only, so a forbidden entry that would match a command or URL of a Codex
  server does not; `docs/LIMITS.md` names that as a miss.
- D10. The one-line literal-string quadratic in `dependencies/toml.ts` is fixed in place (a newline check bounded to the
  string). That it gives the same accept and reject results for every input is ADVISORY reasoning (the old and new
  checks both reject exactly when no `'` follows or a `\n` lies before the first `'`); it is PINNED at the boundaries by
  `toml-literal-strings.test.ts` (Step 7) and backed by the existing TOML suites. The pyproject, lockfile and
  pytest-config readers that share it are meant to be unchanged in output.
- D11. The literal-string fix is user-visible (a one-line run of single-quoted strings in a `pyproject.toml`,
  `poetry.lock` or `uv.lock` no longer slows the dependency check and the pytest and coverage config readers
  quadratically; this CHANGELOG already logs such linearity fixes of readers of untrusted input). It is logged as one
  clause of the single Codex bullet, not as a second bullet, so the SPEC's "one line under Unreleased" and AC-17's one
  bullet naming `.codex/config.toml`, P04 and P05 both hold.
- D12 (round 3, G2-2). The `SECURITY.md` Data handling row is corrected in this change rather than left: after it,
  policy mode also parses TOML, and that row would otherwise say policy mode reads JSON only. One clause is added
  (Step 8), the row keeps every other claim, and no table row is added or moved. THREAT-MODEL row A1 gets the matching
  clause. Neither wording is pinned by a test.

## Steps

1. Path predicate and path list — `packages/core/src/policy/settings/paths.ts`:
   - Add `const CODEX_MCP_PATH = /^(?:.*\/)?\.codex\/config\.toml$/;` and
     `export function isPolicyCodexMcpPath(path: string): boolean` with a one-line JSDoc (`.codex/config.toml`, at the
     root or nested, anchored as the other MCP paths). It must hold `.codex/config.toml` and `pkg/a/.codex/config.toml`
     and reject `codex/config.toml`, `.codex/config.toml.bak` and `x.codex/config.toml`.
   - In `policySettingsPaths`, a path enters when `isPolicySettingsPath(path) || (mcp && (isPolicyMcpPath(path) ||
     isPolicyCodexMcpPath(path)))`; update the JSDoc. `isPolicyMcpPath`, `isJsoncMcpPath` and `settingsUnitAnchor` stay
     as they are.
2. Linear literal strings — `packages/core/src/dependencies/toml.ts`, function `literalString` (single-line branch
   only): keep `close = src.indexOf("'", pos + 1)`; fail when `close === -1` or when a `\n` lies in `[pos + 1, close)`,
   checked by scanning only those characters (a loop from `pos + 1` to `close`, or `src.slice(pos + 1, close)
   .includes("\n")`), never by an unbounded `indexOf("\n")`. On success the scan covers only the string itself; a failure
   ends the whole parse (`TomlError`), so the total stays linear. The multi-line `'''` branch and the rest of the file
   are untouched. The equivalence claim is D10 (advisory, pinned at the boundaries in Step 7).
3. The reader — new `packages/core/src/policy/settings/codexMcp.ts`, pure, no I/O, hand-written, no RegExp built from
   file text:
   - `export interface CodexServerRead { name: string; line: number; isTable: boolean }`
   - `export type CodexMcpRead = { ok: true; servers: CodexServerRead[]; wrongType: number[] } | { ok: false }`
   - `export function codexMcpServersOf(text: string): CodexMcpRead`
   - (a) `const origins = new Map<TomlValue, TomlOrigin>()`; `const document = parseTomlDocument(text, origins)`; `null`
     → `{ ok: false }` (covers invalid TOML, an unterminated string, a key defined twice, nesting past 32, and an
     invalid escape anywhere in a basic or multi-line basic string).
   - (b) Multi-line refusal (D7). Take `src` = `text` without a leading U+FEFF (the reader's own offsets are in that
     text). For each `[value, origin]` of `origins` with `origin.kind === "value"` and `value.type === "string"`, let
     `raw = src.slice(origin.start, origin.end)` (the string as written, escapes NOT decoded); when `raw` starts with
     `"""` or `'''`, split `raw.slice(3, -3)` on `\n` and refuse (`{ ok: false }`) if any line, with a trailing `\r`
     ignored, `namesMcpTable(line)`. Each string is scanned once, so the pass is linear. Never split the decoded
     `value.value` instead: the escaped `mcp_servers` must reach `namesMcpTable` with its backslash.
   - `function namesMcpTable(line: string): boolean` (module-private, one forward scan of the line, no RegExp over the
     whole line needed):
     1. `i` skips spaces and tabs. If `line[i] === "["`: `header = true`, `i++`; if again `[`, `i++`; skip spaces and
        tabs.
     2. Read the first key segment at `i`:
        - a bare run of `A-Z a-z 0-9 _ -` → the segment is that run as written; empty run → return `false`.
        - `'` → scan to the next `'` on the line; none → return `false`; the segment is the raw text between.
        - `"` → find the closing quote with a scan that steps over each backslash and the character after it (so a
          backslash before a quote does not close); none → return `false`. Let `quoted = line.slice(open, close + 1)`.
          If `quoted` holds no backslash, the segment is the text between the quotes. Otherwise decode it with the
          reused reader: `parseTomlDocument("k = " + quoted + "\n")`; a `null` result or a `k` entry that is not a
          string → return `false` (TOML could not read that segment as a key); else the segment is that string's
          `value`. (This one-line call costs O(segment) and runs at most once per line, so the pass stays linear.)
        - anything else → return `false`.
     3. Skip spaces and tabs after the segment. Return `segment === "mcp_servers"` and the next character is `.`, or
        `]` when `header`, or `=` when not `header`.
     - It must return `true` for: `[mcp_servers.evil]`; `[[mcp_servers]]`; `[ mcp_servers . evil ]`;
       `["mcp_servers".evil]` (plain quoted, no backslash, the no-escape branch); `['mcp_servers'.evil]`; the header
       line whose first segment is the escaped `mcp_servers` (a `"`, `mcp_`, a backslash, `u0073`, `ervers`, a `"`,
       then `.evil]` after the opening `[`; in code `["mcp_servers".evil]`, the decode branch);
       `mcp_servers.evil.command = "x"`; `mcp_servers = {`; `"mcp_servers".evil = 1` (plain quoted); and the key line
       whose first segment is the escaped `mcp_servers` followed by `.evil = 1` (in code `"mcp_servers".evil = 1`,
       the decode branch). It must return `false` for: `[mcp_servers_extra.x]`; `mcp_servers_note = "evil"`;
       `[other.table]`; `key = "value"`; `# mcp_servers`; the key line whose first segment is `mcp_`, a backslash, `q`,
       `servers` in basic quotes, followed by `.evil = 1` (in code `"mcp_\qservers".evil = 1`, an invalid escape); the
       header line whose basic-quoted first segment spells `mcp_servers_extra` with an escape (in code
       `["mcp_servers_extra".x]`, decoded but not equal); and an empty line.
   - (c) `const table = document.root.entries.get("mcp_servers")`; `undefined` → `{ ok: true, servers: [], wrongType: []
     }`. If `table.type !== "table"` or `origins.get(table)?.kind === "value"` → `{ ok: false }` (D3).
   - (d) One pass over `document.tables`: for each header whose `path.length >= 2` and `path[0] === "mcp_servers"`,
     record the first line per `path[1]` in a `Map`.
   - (e) For each `[name, value]` of `table.entries`: `line = Math.min(value.line, firstHeader ?? Infinity)`,
     `isTable = value.type === "table"`; push `{ name, line, isTable }`; when not a table, push `line` to `wrongType`
     (D4). `enabled` and every other field of a server are never looked at (D6). Return `{ ok: true, servers, wrongType }`.
   - JSDoc: says only names are read (never `command`, `args`, `url`, `env`, `enabled`), lists the forms that name a
     server (`[mcp_servers.<key>]`, `[mcp_servers.<key>.<sub>]`, under `[mcp_servers]` an inline table `<key> = { … }` or
     a dotted key `<key>.<field> = …`, at the root `mcp_servers.<key>.<field> = …`; `<key>` bare or basic/literal
     quoted, a basic string's escapes decoded) and the refusals (D3, D7 on the raw lines with the decoded first segment,
     invalid TOML).
4. Problem reason — `packages/core/src/policy/settings/types.ts`: add `| "not-toml"` to `SettingsProblemReason`.
5. Settings model — `packages/core/src/policy/settings/model.ts`:
   - Import `isPolicyCodexMcpPath` and `codexMcpServersOf`.
   - Drops loop: a drop whose path `isPolicyCodexMcpPath` is handled exactly as an MCP drop (`missing` skipped; `binary`
     → class `unparseable-mcp`; any other reason, `symlink`, `too-large`, `over-file-cap`, `over-total-cap`,
     `unsafe-path` → class `drop`; readers `MCP_READERS`). It adds no settings unit.
   - Files loop: when `readMcp && isPolicyCodexMcpPath(file.path)` (and not a settings path), run
     `codexMcpServersOf(file.text)`; `{ ok: false }` → `problem(file.path, null, "not-toml", MCP_READERS,
     "unparseable-mcp")`; otherwise keep the result in a `Map<string, CodexMcpRead>` keyed by path. Do not call
     `parseSettingsJson` on it. When `readMcp` is false the file is skipped (no parse, no problem).
   - MCP servers loop (path order, unchanged for the JSON files): for a Codex path with a kept read, push
     `{ path, line, name, command: null, args: null, url: null, isObject: isTable }` for each server, and for each
     `wrongType` line `problem(path, line, "wrong-type", MCP_READERS, "other")`.
   - Update the `readSettingsModel` / `McpServer` JSDoc in one line: Codex servers carry their name only.
6. P09 — `packages/core/src/policy/rules/p09.ts`: class 4 continues past a path only when it is none of
   `isPolicySettingsPath`, `isPolicyMcpPath`, `isPolicyCodexMcpPath`; update the comment ("a settings or MCP file the
   agent-settings rules read", `.codex/config.toml` included). Nothing else changes: an edited codex file that fails P05
   is `this change edits a file that fails P05`, one that could not be checked is a block with `this change edits a file
   the policy could not check`, one that complies gives nothing, and with no view it is item 22's warn.
7. Tests the build writes (non-AC, fixture-based, rule 3; the AC tests are `/pharn-test`'s, in `AC-TESTS.md`).

   How an escape is written in a test or fixture (round 3, G2-1; applies to every escape-spelled input below): the
   backslash is built at run time, never typed into a source string where it could be read as a JS escape. Use
   `const BS = String.fromCharCode(92);` and build each escaped segment from parts, for example the escaped
   `mcp_servers` as `["\"mcp_", BS, "u0073ervers\""].join("")`. Right after building each such input, the test asserts
   `text.includes(BS)` is `true` and that the line does not contain the plain text `"mcp_servers"` (with its quotes),
   so a copy in which the escape was decoded away fails the test instead of passing on the no-escape branch.

   - `packages/core/test/policy-codex-mcp-reader.test.ts`: `codexMcpServersOf` and `isPolicyCodexMcpPath` unit cases:
     - each naming form with its name and first line; D4 non-table servers with `wrongType`; D5 first line when a
       sub-table header comes before the server's own header; a header whose basic-quoted key spells `escaped` with its
       `a` written as the escape backslash, `u`, `0061` (built with `BS`) is named `escaped`;
     - D6: `[mcp_servers.evil]` with `enabled = false` and a `command` is still named `evil` at its header line;
     - each refusal: array of tables, root inline table, root scalar, unterminated string, duplicate key, nesting past
       32, a multi-line string with the plain `mcp_servers` header line `[mcp_servers.evil]`, and one with the plain key
       line `mcp_servers.evil.command = "x"`;
     - G1-4 / G2-1, the decode branch, for BOTH a multi-line basic string (`"""`) and a multi-line literal string
       (`'''`), four refused cases in all: the string holds the escaped-`mcp_servers` header line (in code
       `["mcp_servers".evil]`, the backslash built with `BS`) → `{ ok: false }`; the string holds the
       escaped-`mcp_servers` key line (in code `"mcp_servers".evil = 1`, built with `BS`) → `{ ok: false }`.
       Each case also holds a real `[mcp_servers.ok]` table elsewhere in the file, so a reader that skipped the decode
       branch would return `{ ok: true }` with server `ok` and the case would fail;
     - the invalid escape (round 3): a multi-line LITERAL string holding the key line whose first segment is `mcp_`, a
       backslash, `q`, `servers` in basic quotes, followed by `.evil = 1` (built with `BS`), plus `[mcp_servers.ok]`
       → `{ ok: true }` naming only `ok`; the same line inside a multi-line BASIC string → `{ ok: false }` (the
       document is invalid TOML, step 3(a));
     - read, not refused: a multi-line literal string holding the header line whose basic-quoted first segment spells
       `mcp_servers_extra` with the `s` escaped (built with `BS`); a multi-line string with other lines
       (`[other.table]`, `key = "value"`); `[mcp_servers_extra.evil]` and `mcp_servers_note = "evil"` name nothing;
     - a `measureGrowth` case (ratio below 8) through `codexMcpServersOf` on one multi-line literal string of many lines,
       each a basic-quoted key that spells `kay` with its `a` written as the escape backslash, `u`, `0061` (built with
       `BS` and `[...].join("")`), followed by ` = 1`: every line takes the decode branch, none names `mcp_servers`, the
       file is read, and the case pins that the decoded-segment check of Step 3(b) stays linear.
   - `packages/core/test/toml-literal-strings.test.ts` (round 2, G1-2; pins D10 and Step 2 through
     `parseTomlDocument` from `../src/dependencies/toml.js`): rejected (`null`): a newline before the closing quote
     (`a = 'abc` then a line feed), no closing quote before end of file (`a = 'abc`), the closing quote only on a later
     line (`a = 'abc`, line feed, `b = 1`, line feed, `c = 'x'`, line feed, where the first `'` after the opening one is
     on line 3); accepted with the right values: a closed one-line literal string followed by a later line that holds
     a quote (`a = 'one'`, line feed, `b = "it's"` → `a` is `one`, `b` is `it's`), an empty literal string
     (`a = ''`), and a literal string followed by a comment holding a quote on the same line (`a = 'x' # it's`); a CRLF
     line `a = 'x'` with CR LF accepted. Plus a `measureGrowth` case (ratio below 8) on one line holding many
     single-quoted literal strings in an array (`a = ['x', 'x', …]`, built with `[...].join("")`), small and 4x large.
     These cases pass before and after the Step 2 change by design: they pin the boundaries the rewrite must keep, and
     the growth case is the one that fails before it.
   - `packages/core/test/policy-codex-mcp-cases.test.ts`: loads each case under `fixtures/policy-settings/codex/`
     (`policy.json`, `files.json` repo path → text file in the case directory, optional `edits.json`, one modify hunk
     per edited path as `ac-unparseable-cases.test.ts` builds), runs `check()` through `./text-coverage.js` with
     `policy: { source: "file", … }` and `policySettingsSources`, validates every report with `expectValidReport`, and
     asserts: `violates-*` give their P04/P05 findings (and P09 where edited); `violates-key-forms` first asserts that
     its root fixture text holds a backslash (the `a` escape of `escaped`) and does not hold the plain text `escaped`
     inside a quoted header, then gives its seven P05 findings; `violates-disabled-server` gives its P05 although the
     server sets `enabled = false` (D6); `complies-*` give no P04/P05 finding and no `POLICY_SETTINGS_INVALID`;
     `unreadable-*` give an error `POLICY_SETTINGS_INVALID` naming `.codex/config.toml` with `` `not-toml` `` and a P09
     block; and the `violates-forbidden-header` files under a policy with only `forbidden_permissions` give no P05 and
     no problem naming the file (no read without an MCP list).
   - Fixtures (each `codex-config.toml.txt` maps to `.codex/config.toml` unless named otherwise in its `files.json`):
     `violates-forbidden-header` (`[mcp_servers.docs]`, `[mcp_servers.evil-fetch]`, forbidden `["evil-*"]`, edited);
     `violates-unlisted-server` (`docs`, `docs.env`, `search`, `search.env`, allowed `["docs"]`); `violates-key-forms`
     (root file with the inline, dotted, quoted basic, quoted literal, `a`-escaped and sub-table-only forms, where the
     `a`-escaped header's file text holds the six characters backslash, `u`, `0`, `0`, `6`, `1` in place of the `a` of
     `escaped`, in code `[mcp_servers."escaped"]`, written with the backslash kept; nested file at
     `pkg/a/.codex/config.toml` with the root dotted form; forbidden lists all seven names); `violates-disabled-server`
     (`[mcp_servers.evil]` with `enabled = false` and `command = "run"`, forbidden `["evil"]`);
     `complies-allowed-server` (allowed `["docs"]`, only `docs`); `complies-no-mcp-servers` (other keys,
     `[mcp_servers_extra.evil]`, `mcp_servers_note = "evil"`, forbidden `["evil"]`); `complies-lookalike-paths` (the
     same text mapped to `codex/config.toml` and `.codex/config.toml.bak`, forbidden `["evil"]`);
     `unreadable-array-table` (`[[mcp_servers]]`, allowed `["ok"]`, edited); `unreadable-multiline-header` (a
     multi-line string holding `[mcp_servers.evil]`, allowed `["ok"]`, edited).
8. Docs:
   - `docs/policy.md`:
     - Add exactly ONE Markdown table (the file has none today), placed in `## Policy mode` right after its first
       paragraph, headed for example `| Rule | What it reads | Agents |`, with one row each for P02, P03, P04, P05, P06,
       P08, P09, P11 and P13, in that order:
       - P02, P03, P06: `.claude/settings.json` and `.claude/settings.local.json`; Claude Code. These three rows must
         NOT contain the text `.codex/config.toml`.
       - P04, P05: the Claude Code settings (`enabledMcpjsonServers`, and for P04 `enableAllProjectMcpServers`),
         `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json` and `.codex/config.toml` (the server names only); Claude
         Code, Cursor, VS Code, Codex.
       - P08: matches path patterns, `setup.forbidden_files` over the tracked files, whatever the agent.
       - P09: has no pattern of its own; reads the diff for edits of the policy file, the config in use, the workflows
         and the files P02 to P06 read (`.codex/config.toml` among them); whatever the agent.
       - P11: matches path patterns, `agents.protected_paths` over the paths an agent pull request changes, whatever
         the agent.
       - P13: its four classes (agent settings `.claude/settings.json`/`.claude/settings.local.json`; MCP configs
         `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`; workflows; CODEOWNERS). This row must NOT contain the
         text `.codex/config.toml`.
     - In the `## Policy mode` first paragraph, name `.codex/config.toml` among the files read when the policy lists MCP
       servers (at the root and nested, committed at HEAD), and replace "For P02 to P06 it reads JSON only;" with a
       sentence that P02, P03 and P06 read the JSON of the settings files and P04 and P05 also read the TOML of
       `.codex/config.toml` (server names only). The phrase "P02 to P06 it reads JSON only" must be gone.
     - The `**P04** and **P05** read the MCP servers` bullet in Policy mode: add that of `.codex/config.toml` only the
       server's name is read, so P05 matches a Codex server by its name.
     - The Rules list bullets: P04 "a server of an MCP file (`.codex/config.toml` included)"; P05 "a server's name,
       command, command line or URL (a Codex server: its name)". The fixed message words stay.
   - `docs/LIMITS.md`:
     - `### What P02–P06 miss`: one new bullet, e.g. **Codex.** P04 and P05 read only the name of a server in a tracked
       `.codex/config.toml` (root or nested), never its command, arguments, URL, environment or `enabled` value, so a
       P05 entry that would match a command or URL does not match a Codex server; Codex's approval policy, sandbox
       mode, `.codex/rules/` and `.codex/hooks.json` are judged by no policy rule, and the patterns that can guard those
       paths are `setup.forbidden_files` (P08) and `agents.protected_paths` (P11); P02, P03 and P06 read nothing of
       Codex; P13 does not compare `.codex/config.toml`; `~/.codex/config.toml` and untracked files are not read; a form
       the reader cannot decide (an array of tables or root inline table `mcp_servers`, a multi-line string holding an
       `mcp_servers` header or key line, invalid TOML) is `POLICY_SETTINGS_INVALID` with `not-toml`.
     - Extend the `**JSON and JSONC:**` bullet with one clause: `.codex/config.toml` is read as TOML by a hand-written
       reader of a subset.
     - `**What P09 sees, and what it misses.**` item (4): add `.codex/config.toml` to the listed files.
   - `docs/THREAT-MODEL.md` (edit in place; no row or residual renumbered):
     - Row A1 (round 3, G2-2): in its first cell's list of parsed untrusted inputs, change "agent settings and MCP JSON
       (policy mode, row C5)" to name the TOML of `.codex/config.toml` too, for example "agent settings and MCP JSON and
       the TOML of `.codex/config.toml` (policy mode, row C5)". Nothing else in row A1 changes.
     - Row C5: name `.codex/config.toml` in the surface and threat cells, and add to the mitigation that it is read only
       when the policy lists MCP servers, by the same reads and caps; its TOML is read by a hand-written reader (the
       dependency check's, reused) that is linear in the file with nesting capped at 32; an unreadable file (invalid
       TOML, an array of tables or root inline table `mcp_servers`, a multi-line string holding an `mcp_servers` header
       or key line, its first key decoded as TOML would) is a `not-toml` error counted against the repository, and P09
       blocks an edit to it; nothing but server names is read from it (never `command`, `args`, `url`, `env`). Keep the
       row's existing claims for the JSON files.
     - `### Policy mode` paragraph: "the agent settings and MCP JSON (row C5)" also names the TOML of
       `.codex/config.toml`.
   - `SECURITY.md` (round 3, G2-2, D12; edit in place, `## Data handling` table, the row "Text of the agent config,
     settings and instruction files (check A7; policy rules P02 to P07)"): change "under an org policy, P02 to P06 read
     the settings and MCP JSON and P07 reads the Markdown instruction files" to also say that P04 and P05 read the
     server names of `.codex/config.toml` (TOML), for example "under an org policy, P02 to P06 read the settings and MCP
     JSON, P04 and P05 also read the server names of `.codex/config.toml` (TOML), and P07 reads the Markdown instruction
     files". Every other claim of the row, its other cells and every other row stay as they are; no version pin in the
     file changes (`docs-contract.test.ts` reads its release pins).
   - `CHANGELOG.md`: one bullet under the existing `### Fixed` of `## [Unreleased]` (no new heading), naming
     `.codex/config.toml`, P04 and P05 and CORE-585 (N6.5): an org policy's MCP lists now also judge the servers a
     tracked `.codex/config.toml` sets, so a forbidden or unlisted Codex server is a block instead of a pass; an
     unreadable file is `POLICY_SETTINGS_INVALID`; P02, P03, P06 and P13 still read nothing of Codex; and (D11) the TOML
     reader this shares with dependency safety and the pytest and coverage config readers now reads a line of many
     single-quoted strings in linear time. One bullet, not two.
9. Build and checks: `pnpm build` (refreshes `packages/action/dist/index.js`; `packages/action/dist/typescript.js` is
   expected byte-identical), `pnpm lint`, the targeted vitest files (the new tests, every `ac-codexmcp-*` AC test,
   `ac-polset-*`, `ac-unparseable-*`, `policy-p13-*`, the dependency and pytest/coverage TOML tests
   `dependencies-parse`, `toml-escaped-quotes`, `readtoml-document`, `toml-dotted-keys`, `ac-ti09cov-fail-under-toml`,
   `docs-contract`), then the full `pnpm test` only while `uptime` load is under 25.

## Files

- `packages/core/src/policy/settings/paths.ts` — add `isPolicyCodexMcpPath` and include `.codex/config.toml` in `policySettingsPaths` when the policy lists MCP servers
- `packages/core/src/policy/settings/codexMcp.ts` — new pure reader `codexMcpServersOf(text)` of the server names of `.codex/config.toml`, with the D3/D4/D5/D7 rules (D7 on the raw lines, decoded first key segment)
- `packages/core/src/policy/settings/types.ts` — add the `not-toml` reason to `SettingsProblemReason`
- `packages/core/src/policy/settings/model.ts` — read Codex servers into `mcpServers` (name only), `not-toml` and drop problems for the codex path
- `packages/core/src/policy/rules/p09.ts` — class 4 also covers `.codex/config.toml`
- `packages/core/src/dependencies/toml.ts` — `literalString` newline check bounded to the string, so the reader is linear (same results, D10)
- `packages/core/test/policy-codex-mcp-reader.test.ts` — unit tests of the reader and the predicate, incl. D6 `enabled = false` and the escape-spelled multi-line lines built at run time with a real backslash
- `packages/core/test/toml-literal-strings.test.ts` — `parseTomlDocument` boundary cases of single-line literal strings and their growth test (pins Step 2, D10)
- `packages/core/test/policy-codex-mcp-cases.test.ts` — fixture-driven must-trigger and must-not-trigger cases through `check()`
- `fixtures/policy-settings/codex/violates-forbidden-header/codex-config.toml.txt` — `[mcp_servers.docs]` and `[mcp_servers.evil-fetch]`
- `fixtures/policy-settings/codex/violates-forbidden-header/files.json` — maps `.codex/config.toml`
- `fixtures/policy-settings/codex/violates-forbidden-header/policy.json` — `forbidden_mcp_servers` `["evil-*"]`
- `fixtures/policy-settings/codex/violates-forbidden-header/edits.json` — `[".codex/config.toml"]`
- `fixtures/policy-settings/codex/violates-unlisted-server/codex-config.toml.txt` — `docs`, `docs.env`, `search`, `search.env` headers
- `fixtures/policy-settings/codex/violates-unlisted-server/files.json` — maps `.codex/config.toml`
- `fixtures/policy-settings/codex/violates-unlisted-server/policy.json` — `allowed_mcp_servers` `["docs"]`
- `fixtures/policy-settings/codex/violates-key-forms/codex-config.toml.txt` — the six root naming forms; the `a`-escaped header holds a real backslash
- `fixtures/policy-settings/codex/violates-key-forms/nested-codex-config.toml.txt` — the root dotted form, for `pkg/a/.codex/config.toml`
- `fixtures/policy-settings/codex/violates-key-forms/files.json` — maps both paths
- `fixtures/policy-settings/codex/violates-key-forms/policy.json` — the seven forbidden names
- `fixtures/policy-settings/codex/violates-disabled-server/codex-config.toml.txt` — `[mcp_servers.evil]` with `enabled = false` and `command = "run"` (D6)
- `fixtures/policy-settings/codex/violates-disabled-server/files.json` — maps `.codex/config.toml`
- `fixtures/policy-settings/codex/violates-disabled-server/policy.json` — `forbidden_mcp_servers` `["evil"]`
- `fixtures/policy-settings/codex/complies-allowed-server/codex-config.toml.txt` — only `[mcp_servers.docs]`
- `fixtures/policy-settings/codex/complies-allowed-server/files.json` — maps `.codex/config.toml`
- `fixtures/policy-settings/codex/complies-allowed-server/policy.json` — `allowed_mcp_servers` `["docs"]`
- `fixtures/policy-settings/codex/complies-no-mcp-servers/codex-config.toml.txt` — other keys, `[mcp_servers_extra.evil]`, `mcp_servers_note = "evil"`
- `fixtures/policy-settings/codex/complies-no-mcp-servers/files.json` — maps `.codex/config.toml`
- `fixtures/policy-settings/codex/complies-no-mcp-servers/policy.json` — `forbidden_mcp_servers` `["evil"]`
- `fixtures/policy-settings/codex/complies-lookalike-paths/codex-config.toml.txt` — `[mcp_servers.evil]`
- `fixtures/policy-settings/codex/complies-lookalike-paths/files.json` — maps `codex/config.toml` and `.codex/config.toml.bak`
- `fixtures/policy-settings/codex/complies-lookalike-paths/policy.json` — `forbidden_mcp_servers` `["evil"]`
- `fixtures/policy-settings/codex/unreadable-array-table/codex-config.toml.txt` — `[[mcp_servers]]`
- `fixtures/policy-settings/codex/unreadable-array-table/files.json` — maps `.codex/config.toml`
- `fixtures/policy-settings/codex/unreadable-array-table/policy.json` — `allowed_mcp_servers` `["ok"]`
- `fixtures/policy-settings/codex/unreadable-array-table/edits.json` — `[".codex/config.toml"]`
- `fixtures/policy-settings/codex/unreadable-multiline-header/codex-config.toml.txt` — a multi-line string holding the line `[mcp_servers.evil]`
- `fixtures/policy-settings/codex/unreadable-multiline-header/files.json` — maps `.codex/config.toml`
- `fixtures/policy-settings/codex/unreadable-multiline-header/policy.json` — `allowed_mcp_servers` `["ok"]`
- `fixtures/policy-settings/codex/unreadable-multiline-header/edits.json` — `[".codex/config.toml"]`
- `docs/policy.md` — the one rule-by-rule table, the Policy mode paragraph and the P04/P05 wording
- `docs/LIMITS.md` — the Codex bullet under What P02–P06 miss, the TOML clause, P09 item (4)
- `docs/THREAT-MODEL.md` — rows A1 and C5 and the Policy mode paragraph name `.codex/config.toml` and its TOML reader
- `SECURITY.md` — the Data handling row on agent config and settings text says P04 and P05 also read the server names of `.codex/config.toml` (D12)
- `CHANGELOG.md` — one bullet under Unreleased `### Fixed`, with the D11 literal-string clause
- `packages/action/dist/index.js` — rebuilt with `pnpm build` (rule 7)

### Explicitly not touched

- `packages/core/src/policy/rules/p04.ts` — judges `model.mcpServers` by name already; no change
- `packages/core/src/policy/rules/p05.ts` — `serverTargets` uses the name only when `command` and `url` are `null`; no change
- `packages/core/src/policy/rules/p03.ts` — P03 unchanged (rule 7)
- `packages/core/src/policy/rules/p06.ts` — P06 unchanged (rule 7)
- `packages/core/src/policy/rules/p02.ts` — P02 reads nothing of Codex
- `packages/core/src/policy/selfmod/paths.ts` — P13 classes unchanged; `.codex/config.toml` stays class none
- `packages/core/src/policy/rules/p13.ts` — P13 unchanged
- `packages/core/src/policy/rules/messages.ts` — `POLICY_SETTINGS_INVALID` text stays word for word
- `packages/core/src/policy/settings/json.ts` — the JSON reader of the other files is unchanged
- `packages/core/src/policy/settings/mcp.ts` — the JSON MCP reader is unchanged
- `packages/core/src/setup/scan.ts` — the `codex-config` inventory kind is unchanged
- `packages/core/src/secrets` — the secrets check's read of `.codex/config.toml` is unchanged
- `packages/node-io/src/gatherSources.ts` — already reads exactly the paths `policySettingsPaths` returns
- `packages/node-io/src/agentConfigSources.ts` — reads, caps and symlink drops reused as they are
- `schema/report.v2.json` — no schema change (rule 2)
- `docs/output.md` — no new message code
- `docs/PRECISION.md` — the precision numbers go into the pull request body (no policy-rule precision convention exists in this file)
- `packages/core/test/ac-polset-fixtures.test.ts` — the pinned count of 29 `ac-polset-*` files stays; no file of that name is added
- `packages/core/test/ac-polset-paths.test.ts` — still holds: `isPolicyMcpPath` does not change
- `packages/core/test/docs-contract.test.ts` — reads `SECURITY.md` for release pins only; the D12 edit changes no pin
- `packages/core/test/dependencies-parse.test.ts`, `packages/core/test/toml-escaped-quotes.test.ts`, `packages/core/test/readtoml-document.test.ts`, `packages/core/test/toml-dotted-keys.test.ts` — existing TOML suites, run unchanged after Step 2

## Acceptance mapping

Every AC test is written first by `/pharn-test` from `AC-TESTS.md`; the build makes them pass. Each AC restated:

- AC-1 (unit) — `policySettingsPaths` over `.claude/settings.json`, `.codex/config.toml`, `pkg/a/.codex/config.toml`,
  `codex/config.toml`, `.codex/config.toml.bak`, `x.codex/config.toml`: with `allowed_mcp_servers` or
  `forbidden_mcp_servers` listed it holds the settings path and the two codex paths and none of the three look-alikes;
  with neither it holds `.claude/settings.json` only → step 1 (`CODEX_MCP_PATH`, gated on `mcp`).
- AC-2 (integration) — forbidden `["evil-*"]`, `.codex/config.toml` with `[mcp_servers.docs]` and
  `[mcp_servers.evil-fetch]`, edited by the pull request: valid report, exactly one P05 at `block`, path
  `.codex/config.toml`, line of the `evil-fetch` header, detail `MCP server matches forbidden entry evil-*`; a P09
  `block` for that path with `this change edits a file that fails P05`; a `POLICY_P05` message at `error`; verdict
  `fail` → steps 1, 3, 5 (servers into `mcpServers`), 6 (P09 class 4).
- AC-3 (integration) — allowed `["docs"]`, headers `docs`, `docs.env`, `search`, `search.env`: exactly one P04 at
  `block`, path `.codex/config.toml`, line of `[mcp_servers.search]`, detail `MCP server is not on the policy's
  allowlist`; verdict `fail` → steps 3 (one server per key, D5 first line), 5.
- AC-4 (integration) — root file with six forms (inline `inline-one = { … }` and dotted `dotted-one.command = …` under
  `[mcp_servers]`; `[mcp_servers."quoted basic"]`; `[mcp_servers.'quoted literal']`; a basic quoted key spelling
  `escaped` with its `a` written as the TOML escape: a backslash, `u` and the four hex digits `0061`; and
  `[mcp_servers.sub-only.env]` only) and `pkg/a/.codex/config.toml` with `mcp_servers.root-dotted.command = …`;
  forbidden = the seven names: exactly seven P05, six at `.codex/config.toml` and one at `pkg/a/.codex/config.toml`,
  each at the line naming it, detail `MCP server matches forbidden entry <name>` → step 3 (tree names, decoded keys,
  header/dotted lines).
- AC-5 (integration) — the AC-4 files, allowed = the six root names, no forbidden list: exactly one P04, path
  `pkg/a/.codex/config.toml`, line of the `mcp_servers.root-dotted.command` key → steps 3, 5.
- AC-6 (integration) — forbidden `["evil"]`; root `.codex/config.toml` with no `mcp_servers` table (other keys,
  `[mcp_servers_extra.evil]`, `mcp_servers_note = "evil"`), `pkg/a/.codex/config.toml` with `[mcp_servers.evil]`, and
  `codex/config.toml` and `.codex/config.toml.bak` with the nested text: exactly one P05, path
  `pkg/a/.codex/config.toml`, no `POLICY_SETTINGS_INVALID` → steps 1 (look-alikes are not codex paths, so the model
  skips them), 3 (no `mcp_servers` key → no servers, no problem).
- AC-7 (integration) — allowed `["ok"]`, one at a time, edited: `[[mcp_servers]]`, root `mcp_servers = { … }`, an
  unterminated string, a key defined twice, a multi-line string holding `[mcp_servers.evil]`: each valid,
  `POLICY_SETTINGS_INVALID` at `error` naming `.codex/config.toml` with `not-toml`, a P09 `block` with `this change
  edits a file the policy could not check`, verdict `fail` → steps 3 (D3, D7, `null` from the reader), 4, 5
  (`unparseable-mcp`), 6.
- AC-8 (integration) — invalid TOML not edited, forbidden `["evil"]`: `POLICY_SETTINGS_INVALID` `error` naming the file
  with `not-toml`, no P09 for it, verdict `fail`; under only `forbidden_permissions` `["Bash(*)"]`: no
  `POLICY_SETTINGS_INVALID` naming the file → step 5 (no parse when `readMcp` is false; readers P04/P05 filtered by
  `reportedProblems`).
- AC-9 (integration) — allowed `["docs"]`, multi-line basic and literal strings holding `[other.table]` and
  `key = "value"` lines, then `[mcp_servers.search]`: no `POLICY_SETTINGS_INVALID`, exactly one P04 at the `search`
  header line → step 3(b) (`namesMcpTable` is false for those lines: first segments `other` and `key`).
- AC-10 (integration) — forbidden `["evil"]`, one at a time: `["mcp_servers".evil]` (plain quoted), `[ mcp_servers .
  evil ]`, root `"mcp_servers".evil.command = …`, root `mcp_servers.evil = { … }`: each valid, a P05 for
  `.codex/config.toml` or a `not-toml` error, verdict `fail` → step 3, D2 (all four read as P05).
- AC-11 (unit) — `.codex/config.toml` dropped with `binary`, `too-large`, `over-file-cap`, `symlink`, under allowed
  `["ok"]`: `POLICY_SETTINGS_INVALID` `error` naming it with that reason; under only `forbidden_permissions`: none
  naming it → step 5 drops loop (MCP readers, `unparseable-mcp` / `drop`).
- AC-12 (integration) — only `.codex/config.toml` with `[mcp_servers.evil]`, policy with `required_permissions_deny`
  `["Bash(rm -rf:*)"]`, `required_hooks` `PreToolUse` `Write|Edit`, forbidden `["evil"]`: a P05 at
  `.codex/config.toml`; a P03 `required deny rule Bash(rm -rf:*) is missing` and a P06 `required hook PreToolUse
  Write|Edit is missing`, both at `.claude/settings.json` with no line; no P02, P03 or P06 at `.codex/config.toml` →
  steps 3, 5 (no settings unit for the codex path); P03/P06 untouched.
- AC-13 (integration) — an agent pull request adds `[mcp_servers.evil]` to `.codex/config.toml`, base and head texts
  in `selfModificationSources`, forbidden `["evil"]`, P13 at default: a P05 at `.codex/config.toml`, no P13 at that
  path → steps 3, 5; `selfModificationClass` untouched (D8).
- AC-14 (integration) — temp git repo tracking `.codex/config.toml` and `codex/config.toml` (same `[mcp_servers.evil]`
  text), a policy file with forbidden `["evil"]`, `pharn-ci check … --policy-file … --format json`: exit 1, valid
  report, exactly one P05 at `block` at `.codex/config.toml` → step 1 (the shared `gatherSources` read), 3, 5.
- AC-15 (unit) — three shapes (many `[mcp_servers.<name>]` headers, one long multi-line string, a long run of unclosed
  `[`), small and 4x large, through `check()` under an allowlist, measured with `measureGrowth`: same kind of answer
  (P04 per unlisted server, or `not-toml`), ratio below 8 → steps 2, 3 (one pass over values and headers; the D7 line
  scan is one pass per multi-line string).
- AC-16 (unit) — `docs/policy.md` holds exactly one rule-by-rule table with rows P02, P03, P04, P05, P06, P08, P09,
  P11, P13 as described in step 8; the Policy mode section names `.codex/config.toml` and no longer says P02 to P06
  read JSON only → step 8.
- AC-17 (unit) — `docs/LIMITS.md` What P02–P06 miss names Codex's approval policy, sandbox mode, `.codex/rules/`,
  `.codex/hooks.json` as judged by no rule, names `setup.forbidden_files` (P08) and `agents.protected_paths` (P11),
  says only a Codex server's name is read (never its command, arguments or URL) and that P13 does not compare
  `.codex/config.toml`; THREAT-MODEL row C5 names `.codex/config.toml`, a hand-written reader linear in the file, an
  unreadable file as an error counted against the repository, and that nothing but server names is read; the
  Unreleased CHANGELOG holds one bullet under an existing heading naming `.codex/config.toml`, P04 and P05 (with the
  D11 clause in the same bullet) → step 8. (Rows A1 and the `SECURITY.md` row, D12, are edited by the same step; no AC
  pins them.)

## Risks & open questions

- Pull request body (for the session that opens it, not the build; round-1 G1-1 was triaged `proceed` as the SPEC's
  stated bound): (1) the precision numbers: run the precision corpus as `docs/PRECISION.md` "How the run works" says,
  only while `uptime` load is under 25; state how many corpus repositories track a `.codex/config.toml` with
  `mcp_servers`, the P04 and P05 findings a sample policy gives over them and how many are wrong; if the load never
  drops under 25, say the corpus run was not made. (2) The skills' copies of the policy docs, named as a follow-up.
  (3) Decisions D1 to D12 above. (4) The reason for any pinned test that had to change (none is expected). (5) The
  shared-caps edge (round-1 G1-5, triaged `proceed`): `.codex/config.toml` paths share the existing read caps (200
  files, 16 MiB in all) and the one sorted read with the settings and MCP JSON files, so in a repository already within
  a few files of the cap a newly read Codex file can push a JSON file it used to read to `over-file-cap` or
  `over-total-cap`; that is an error-level drop that fails closed, never a pass, and is the SPEC's stated design (the
  file is under the existing caps). Rule 8 holds for every fixture and every repository below the caps. (6) The
  frozen `POLICY_SETTINGS_INVALID` wording (round-2 G2-3, triaged `proceed`): its text speaks of "P02–P06" and of
  Claude Code skipping an unparseable file, and it is now also shown for a `not-toml` `.codex/config.toml`; the SPEC
  freezes the text, the message still names the path and the `not-toml` reason in code spans, and the same message
  already reports an unparseable Cursor or VS Code MCP file. Name it with the decisions.
- False-block risk: a valid Codex config that uses TOML the reused reader rejects would become a `not-toml` error under
  a policy with MCP lists. The reader covers the TOML 1.0 forms (plus multi-line inline tables); the precision run is
  the check. A parse that accepts something Codex rejects is not a security issue (Codex would not load it).
- D7 decides a line inside a multi-line string by its decoded first key segment, read from the raw string text. A line
  whose basic-quoted first segment has an invalid escape is read (not refused) inside a multi-line literal string,
  because TOML could not read it as a key; inside a multi-line basic string the same escape makes the file invalid TOML
  and so `not-toml`. Both are the strictest choices without a false block, and Step 7 pins both.
- Escape-spelled test inputs (round 3, G2-1): the risk that an escape is decoded away when a plan, a test or a fixture
  is copied is closed by building the backslash at run time and asserting it is present (Step 7). A build that writes
  the escaped inputs as the plain spelling turns those guard assertions red.
- The `dependencies/toml.ts` change touches a reader shared with dependency safety and the pytest/coverage config
  readers; its results must stay identical (D10, advisory, pinned at the boundaries by `toml-literal-strings.test.ts`).
  Run their tests after step 2.
- The THREAT-MODEL A1 and C5 rows, the `SECURITY.md` row and the LIMITS edits must keep every existing docs test green
  (`docs-contract.test.ts`, `ac-*-docs.test.ts`); no row or residual is renumbered.
- `ac-polset-fixtures.test.ts` scans every file under `fixtures/policy-settings/` (the new `codex/` cases included) for
  secret-shaped values: keep fixture values plain words.
