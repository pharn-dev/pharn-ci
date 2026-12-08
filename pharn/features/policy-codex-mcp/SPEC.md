---
spec_id: policy-codex-mcp
state: Approved
spec_content_hash: 4e0eef8981c9a9584108e38e0f4adbda12f1613826ad81914d7d03b556f4e469
approved_by: model
spec_template: pharn-default@sha256:0ac964d307ef33dc333d1eae764877b6ea5ae4006fe3fcad4dc54ed58a0478a4
---

## Intent

N6.5 (CORE-585). An org policy can list the MCP servers a repository may use (`setup.allowed_mcp_servers`, rule P04)
and the ones it must not use (`setup.forbidden_mcp_servers`, rule P05). Today both rules read the servers of Claude
Code's settings, `.mcp.json`, `.cursor/mcp.json` and `.vscode/mcp.json`, and nothing of Codex. A forbidden MCP server
set in a tracked `.codex/config.toml` therefore passes the check: a pass that should be a block.

The owner of an org policy wants the two MCP rules to hold for Codex's project configuration as well, so a pull request
cannot bring in a forbidden or unlisted MCP server by writing it into `.codex/config.toml`. The decision is final
(option 1, recorded in pharn-app `docs/product/DECISIONS.md`): P04 and P05 also read the MCP servers set in
`.codex/config.toml`; P02, P03, P06 and P13 stay Claude Code rules and read nothing of Codex. This is a fix of a miss
and fits the CORE-428 freeze: no new rule and no new rule id. Codex's approval policy, sandbox mode, hooks and rules
have different semantics and are unmeasured, so no rule judges them; a policy can guard those paths with its path
patterns. The documentation must say in one place which agents' configuration each rule reads, so a policy owner does
not assume a Claude Code rule covers Codex.

## Scope

**In scope:**

- Paths. A tracked `.codex/config.toml`, at the repository root or in a nested directory (anchored as the other MCP
  paths are), is a file policy mode reads, and only when the policy lists MCP servers (`allowed_mcp_servers` or
  `forbidden_mcp_servers` is not empty), as for the other MCP paths. The same shared read step that gives the CLI and
  the Action the other MCP files gives them this file, from the committed objects at HEAD, under the existing caps.
- Reader. A hand-written reader of a TOML subset names the servers of the file. A server is named by: a table header
  `[mcp_servers.<key>]` or a sub-table header `[mcp_servers.<key>.<sub>]` (for example `.env`); under the header
  `[mcp_servers]`, an inline table `<key> = { … }` or a dotted key `<key>.<field> = …`; at the root, a dotted key
  `mcp_servers.<key>.<field> = …`. `<key>` is a bare key (`A-Z`, `a-z`, `0-9`, `_`, `-`) or a basic or literal quoted
  string, and the server's name is the key's value (a basic string's escapes decoded).
- Unreadable. Anything the reader cannot decide makes the whole file unreadable: an array of tables
  `[[mcp_servers]]`, a root inline table `mcp_servers = { … }`, a multi-line string that holds a line which, read
  alone, would name an `mcp_servers` table header or an `mcp_servers` key, and invalid TOML the reader notices. An
  unreadable `.codex/config.toml` is handled exactly as an unparseable MCP JSON file is today: an error-level
  `POLICY_SETTINGS_INVALID` problem whatever the policy's lists are, reported when P04 or P05 is in force, and a P09
  block when the pull request edits the file. A file dropped by the read step (binary, too large, over a cap, a
  symbolic link) is handled as a dropped MCP file is today.
- Rules. P04 and P05 judge each Codex server name exactly as they judge a server key of the other MCP files: P04 by
  exact membership in the allowlist, P05 by the whole-string glob of each forbidden entry; the finding names the
  path and the line where the server is first named and carries the same fixed words as today. P09's existing check of
  a file the agent-settings rules read (it fails a rule, or could not be checked) treats `.codex/config.toml` as it
  treats the other MCP files.
- Fixtures and tests: must-trigger cases (a forbidden server in `[mcp_servers.<name>]`, a server not on the allowlist,
  the quoted key forms, the dotted key forms) and must-not-trigger cases (an allowed server, a `.codex/config.toml`
  without `mcp_servers`, the look-alike paths `codex/config.toml` and `.codex/config.toml.bak`, no read when the policy
  lists no MCP servers), and a case that pins what P03 and P06 report in a repository that holds only
  `.codex/config.toml`.
- Documentation: one small table in `docs/policy.md` that says which agents' configuration each rule reads;
  `docs/LIMITS.md` names what is still missed; `docs/THREAT-MODEL.md` covers the new parse of untrusted TOML in policy
  mode; one line under Unreleased in `CHANGELOG.md`; `packages/action/dist` rebuilt.
- Precision: the count of precision-corpus repositories that track a `.codex/config.toml` with `mcp_servers`, and the
  findings of P04 and P05 over them under a sample policy with how many are wrong, stated in the pull request body.

**Out of scope (non-goals):**

- P02, P03, P06 and P13 reading anything of Codex. P03 and P06 are not changed at all; P13 keeps its four classes and
  does not compare `.codex/config.toml`.
- Judging Codex's approval policy, sandbox mode, `.codex/rules/` or `.codex/hooks.json` by any rule.
- A new rule, a new rule id, a new message code, a new report field or any change to `schema/report.v2.json`.
- Reading a Codex server's `command`, `args`, `url`, `env` or `enabled` value: only the server's name is read.
- Codex configuration outside the repository (`~/.codex/config.toml`) and untracked files.
- The readers of the other MCP files and of the Claude Code settings, the agent setup inventory (its `codex-config`
  kind stays as it is) and the secrets check's read of `.codex/config.toml`.
- The skills' copies of the policy docs: they are not in this repository and are named in the pull request body as a
  follow-up.
- A new dependency.

## Acceptance Criteria

- **AC-1** Given the tracked paths `.claude/settings.json`, `.codex/config.toml`, `pkg/a/.codex/config.toml`,
  `codex/config.toml`, `.codex/config.toml.bak` and `x.codex/config.toml` When the list of tracked paths policy mode
  reads is asked for Then under a policy that lists `allowed_mcp_servers` or `forbidden_mcp_servers` it holds
  `.codex/config.toml` and `pkg/a/.codex/config.toml` and none of the three look-alike paths, and under a policy that
  lists neither it holds `.claude/settings.json` only
  - verify: unit
- **AC-2** Given a policy with only `forbidden_mcp_servers` `["evil-*"]`, a committed `.codex/config.toml` that holds
  the headers `[mcp_servers.docs]` and `[mcp_servers.evil-fetch]`, and a pull request that edits that file When
  `check()` runs on the fixture Then the returned report validates against the schema, its policy violations hold
  exactly one P05 finding, at severity `block`, with path `.codex/config.toml`, the line of the
  `[mcp_servers.evil-fetch]` header and detail `MCP server matches forbidden entry evil-*`, they hold a P09 finding at
  severity `block` for that path with detail `this change edits a file that fails P05`, the report has a `POLICY_P05`
  message at level `error`, and its verdict is `fail`
  - verify: integration
- **AC-3** Given a policy with only `allowed_mcp_servers` `["docs"]` and a committed `.codex/config.toml` that holds the
  headers `[mcp_servers.docs]`, `[mcp_servers.docs.env]`, `[mcp_servers.search]` and `[mcp_servers.search.env]` When
  `check()` runs on the fixture Then the returned report validates against the schema, its policy violations hold
  exactly one P04 finding, at severity `block`, with path `.codex/config.toml`, the line of the `[mcp_servers.search]`
  header and detail `MCP server is not on the policy's allowlist`, and its verdict is `fail`
  - verify: integration
- **AC-4** Given a committed root `.codex/config.toml` that names six servers, each in a different form (under the
  header `[mcp_servers]` the inline table `inline-one = { … }` and the dotted key `dotted-one.command = …`; the headers
  `[mcp_servers."quoted basic"]` and `[mcp_servers.'quoted literal']`; a header whose basic quoted key spells the
  name `escaped` with its letter `a` written as a TOML Unicode escape (a backslash, `u` and the four hex digits
  `0061`); and a server named only by the sub-table header `[mcp_servers.sub-only.env]`), a committed `pkg/a/.codex/config.toml` that names
  a server by the root dotted key `mcp_servers.root-dotted.command = …` and has no `[mcp_servers]` header, and a policy
  whose `forbidden_mcp_servers` is exactly the seven names `inline-one`, `dotted-one`, `quoted basic`,
  `quoted literal`, `escaped`, `sub-only` and `root-dotted` When `check()` runs on the fixture Then the returned
  report validates against the schema and its policy violations hold exactly seven P05 findings, six with path
  `.codex/config.toml` and one with path `pkg/a/.codex/config.toml`, one at the line that names each server, each with
  detail `MCP server matches forbidden entry <that server's name>`
  - verify: integration
- **AC-5** Given the two AC-4 files and a policy whose `allowed_mcp_servers` is the six names of the root file (so
  `root-dotted` is not listed) and that has no forbidden list When `check()` runs on the fixture Then the returned
  report validates against the schema and its policy violations hold exactly one P04 finding, with path
  `pkg/a/.codex/config.toml` and the line of the `mcp_servers.root-dotted.command` key
  - verify: integration
- **AC-6** Given a policy with only `forbidden_mcp_servers` `["evil"]` and these files handed to `check()`: a root
  `.codex/config.toml` with no `mcp_servers` table (it holds other keys, a table `[mcp_servers_extra.evil]` and a key
  `mcp_servers_note = "evil"`), `pkg/a/.codex/config.toml` with the header `[mcp_servers.evil]`, and
  `codex/config.toml` and `.codex/config.toml.bak` with the same text as the nested file When `check()` runs on the
  fixture Then the returned report validates against the schema, its policy violations hold exactly one P05 finding,
  with path `pkg/a/.codex/config.toml`, and the report holds no `POLICY_SETTINGS_INVALID` message
  - verify: integration
- **AC-7** Given a policy with only `allowed_mcp_servers` `["ok"]` and, one at a time, a committed
  `.codex/config.toml` that holds an array of tables `[[mcp_servers]]`, one that holds a root inline table
  `mcp_servers = { … }`, one that is invalid TOML (an unterminated string), one that defines the same key twice, and
  one whose multi-line string holds the line `[mcp_servers.evil]`, each edited by the pull request When `check()` runs
  on each fixture Then each returned report validates against the schema, its `POLICY_SETTINGS_INVALID` message has
  level `error` and names `.codex/config.toml` with reason `not-toml`, its policy violations hold a P09 finding at
  severity `block` for that path with detail `this change edits a file the policy could not check`, and its verdict
  is `fail`
  - verify: integration
- **AC-8** Given a committed `.codex/config.toml` that is invalid TOML and that the pull request does not edit When
  `check()` runs under a policy with only `forbidden_mcp_servers` `["evil"]` Then the returned report validates against
  the schema, its `POLICY_SETTINGS_INVALID` message has level `error` and names `.codex/config.toml` with reason
  `not-toml`, its policy violations hold no P09 finding for that path, and its verdict is `fail`; and when `check()`
  runs on the same files under a policy with only `forbidden_permissions` `["Bash(*)"]` Then the report holds no
  `POLICY_SETTINGS_INVALID` message that names `.codex/config.toml`
  - verify: integration
- **AC-9** Given a policy with only `allowed_mcp_servers` `["docs"]` and a committed `.codex/config.toml` whose
  multi-line basic string and multi-line literal string hold lines such as `[other.table]` and `key = "value"` but no
  line that would name an `mcp_servers` header or key, followed by the header `[mcp_servers.search]` When `check()`
  runs on the fixture Then the returned report validates against the schema, it holds no `POLICY_SETTINGS_INVALID`
  message, and its policy violations hold exactly one P04 finding, with path `.codex/config.toml` and the line of the
  `[mcp_servers.search]` header
  - verify: integration
- **AC-10** Given a policy with only `forbidden_mcp_servers` `["evil"]` and, one at a time, a `.codex/config.toml`
  that spells server `evil` in a form outside the ones this SPEC lists (the header `["mcp_servers".evil]`, the header
  `[ mcp_servers . evil ]`, the root key `"mcp_servers".evil.command = …`, the root key
  `mcp_servers.evil = { … }`) When `check()` runs on each fixture Then each returned report validates against the
  schema, it holds either a P05 finding for `.codex/config.toml` or an error-level `POLICY_SETTINGS_INVALID` message
  that names `.codex/config.toml` with reason `not-toml`, and its verdict is `fail`
  - verify: integration
- **AC-11** Given `.codex/config.toml` handed to `check()` as a file the read step dropped, once for each of the
  reasons `binary`, `too-large`, `over-file-cap` and `symlink` When `check()` runs under a policy with only
  `allowed_mcp_servers` `["ok"]` Then each returned report validates against the schema and its
  `POLICY_SETTINGS_INVALID` message has level `error` and names `.codex/config.toml` with that reason; and when
  `check()` runs on the same input under a policy with only `forbidden_permissions` `["Bash(*)"]` Then no
  `POLICY_SETTINGS_INVALID` message names `.codex/config.toml`
  - verify: unit
- **AC-12** Given a repository whose only agent configuration is a committed `.codex/config.toml` with the header
  `[mcp_servers.evil]` (it tracks no Claude Code settings file), and a policy with `required_permissions_deny`
  `["Bash(rm -rf:*)"]`, `required_hooks` of event `PreToolUse` with matcher `Write|Edit`, and `forbidden_mcp_servers`
  `["evil"]` When `check()` runs on the fixture Then the returned report validates against the schema, its policy
  violations hold a P05 finding with path `.codex/config.toml`, a P03 finding with detail
  `required deny rule Bash(rm -rf:*) is missing` and a P06 finding with detail
  `required hook PreToolUse Write|Edit is missing`, both with path `.claude/settings.json` and no line, and no P02,
  P03 or P06 finding has the path `.codex/config.toml`
  - verify: integration
- **AC-13** Given an agent pull request that adds the header `[mcp_servers.evil]` to `.codex/config.toml`, the
  merge-base and head text of that file handed to `check()` with the files P13 compares, and a policy with
  `forbidden_mcp_servers` `["evil"]` and P13 at its default severity When `check()` runs Then the returned report
  validates against the schema, its policy violations hold a P05 finding with path `.codex/config.toml`, and they hold
  no P13 finding with that path
  - verify: integration
- **AC-14** Given a temporary git repository that tracks `.codex/config.toml` with the header `[mcp_servers.evil]` and
  a look-alike `codex/config.toml` with the same text, and a policy file whose `forbidden_mcp_servers` is `["evil"]`
  When `pharn-ci check` runs there with that policy file and JSON output Then the exit code is 1, the printed report
  validates against the schema, and its policy violations hold exactly one P05 finding, at severity `block`, with
  path `.codex/config.toml`
  - verify: integration
- **AC-15** Given pairs of `.codex/config.toml` texts of the same shape, the large one four times the size of the
  small one, for each of three shapes (many `[mcp_servers.<name>]` headers, one long multi-line string, a long run of
  unclosed `[`) When `check()` reads each text under a policy that lists `allowed_mcp_servers` and the pair is
  measured with the repository's `measureGrowth` helper Then each large text gets the same kind of answer as its small
  one (a P04 finding per unlisted server, or the `not-toml` problem) and the measured ratio is below 8
  - verify: unit
- **AC-16** Given the repository documentation When `docs/policy.md` is read Then it holds exactly one table that says,
  rule by rule, which agents' configuration the rule reads, with a row for each of P02, P03, P04, P05, P06, P08, P09,
  P11 and P13: the P02, P03 and P06 rows name the Claude Code settings files and not `.codex/config.toml`; the P04 and
  P05 rows name the Claude Code settings, `.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json` and
  `.codex/config.toml`; the P08 and P11 rows say they match path patterns (`setup.forbidden_files` over the tracked
  files, `agents.protected_paths` over the paths an agent pull request changes) whatever the agent; the P09 row says
  it has no pattern of its own and names what it reads; the P13 row names its classes and not `.codex/config.toml`;
  and the Policy mode section names `.codex/config.toml` among the files read when the policy lists MCP servers and no
  longer says that P02 to P06 read JSON only
  - verify: unit
- **AC-17** Given the repository documentation When `docs/LIMITS.md`, `docs/THREAT-MODEL.md` and `CHANGELOG.md` are
  read Then the LIMITS section on what P02 to P06 miss says that Codex's approval policy, sandbox mode,
  `.codex/rules/` and `.codex/hooks.json` are judged by no policy rule and names `setup.forbidden_files` (P08) and
  `agents.protected_paths` (P11) as the patterns that can guard those paths, and says that only the name of a Codex
  server is read (never its command, arguments or URL) and that P13 does not compare `.codex/config.toml`; the
  THREAT-MODEL row for the policy-mode reads of agent settings and MCP files names `.codex/config.toml` and says its
  TOML is read by a hand-written reader that is linear in the file, that an unreadable file is an error counted
  against the repository, and that nothing but server names is read; and the Unreleased section of the CHANGELOG
  holds, under one of its existing headings, one bullet that names `.codex/config.toml`, P04 and P05
  - verify: unit

## Constraints

- The repository's `AGENTS.md` and `CLAUDE.md` govern the change. Core stays pure (rule 1): the reader and the rules
  do no I/O; every read of the file lives in the shared Node I/O step the CLI and the Action already use.
- `schema/report.v2.json` is not changed (rule 2): no new rule, rule id, message code or report field. The fixed words
  of the P04 and P05 findings and the text of `POLICY_SETTINGS_INVALID` stay word for word.
- Every core change ships with fixture-based tests, must-trigger and must-not-trigger, and every report a test
  produces is validated with `expectValidReport` (rule 3).
- No existing test is weakened, skipped or deleted (rule 4). A pinned fixture or pin test that must change on purpose
  is named in the PLAN's `## Files` with the reason, and the reason is repeated in the pull request body.
- No new dependency (rule 6): the reader is hand-written; the existing TOML reader of the dependency check is reused
  if it fits.
- `packages/action/dist` is rebuilt with `pnpm build` before committing (rule 7).
- P03 and P06 are not changed: in a repository with only `.codex/config.toml` and no Claude Code settings file they
  keep reporting the missing deny rule and the missing hook, as today. P02 and P13 read nothing of
  `.codex/config.toml`; the P13 class of that path stays "none".
- The other MCP files, the Claude Code settings and every existing fixture keep their current results.
- The file is read only when the policy lists MCP servers, only from committed objects at HEAD, under the existing
  caps (files, bytes per file, bytes in all); a tracked symbolic link is never followed.
- The reader's cost is linear in the file's size and its nesting is capped; a linearity test uses `measureGrowth` from
  `packages/core/test/growth.ts` and never asserts a fixed wall-clock budget.
- Nothing read from the file leaves the job: a finding holds only the rule id, the path, the line, fixed words and the
  policy's own text. A server's name, command, arguments, URL or environment is never echoed.
- A reader that cannot decide fails closed: it never treats an undecided `.codex/config.toml` as holding no servers.
- This repository checks itself with test integrity at `block`. In a file whose text the signals keep (test files,
  source modules, workflows, `package.json`, pytest configs), every added or removed line stays under 400 characters; a
  long run-time string is built with `[...].join("")`, because the bundler folds `"a" + "b"` into one line of the
  built file. Markdown docs, the CHANGELOG and THREAT-MODEL table rows are not under this rule.
- Fixture files are not named like an agent settings or MCP file: a fixture's TOML is stored under another name (for
  example `*.toml.txt`) and mapped to its path by the case's `files.json`, so this repository tracks no decoy
  `.codex/config.toml`. A test-named fixture that holds `.only` or `.skip` text follows the convention of its folder.
- A new acceptance-test file is not named `ac-polset-*.test.ts`: the number of such files (29) is pinned.
- Known pins, listed in the PLAN's `## Files` up front when touched: renaming or deleting a
  `fixtures/test-integrity/**` case breaks `ac-name-only-suite.test.ts` AC-9 and `ac-fix-hints-pins` AC-12; a new `###`
  heading kind under Unreleased breaks `ac-release030-changelog-shape` AC-2, so the CHANGELOG line goes under a heading
  already there; a new message code or schema change re-pins `ac-precision-v030-schema` AC-9, `ac-pyparity2-unchanged`
  AC-20, `ac-test-sources-docs` AC-16 and `ac-py-index-docs` AC-19; a new field on every Action report breaks the
  whole-report goldens (`ac-stream-action` AC-8, `ac-stream-adapters` AC-11). This change is meant to touch none of
  them.
- `docs/LIMITS.md` names what is still missed and nothing more. A change that parses new untrusted input updates
  `docs/THREAT-MODEL.md` in the same change, without renumbering a row or a residual. The existing docs tests keep
  passing.
- Precision: the precision corpus is run as `docs/PRECISION.md` says, only while the host's `uptime` load is under 25.
  The pull request body states how many corpus repositories track a `.codex/config.toml` with `mcp_servers`, the P04
  and P05 findings a sample policy gives over them, and how many of those are wrong (and `docs/PRECISION.md` records
  the numbers if its convention asks for it).
- Host load: the targeted vitest files and `pnpm lint` are run; the full `pnpm test` only while the `uptime` load is
  under 25.
- The pull request body names the skills' copies of the policy docs as a follow-up and records each decision taken
  where the decisions file left a point open; an open point is settled by the option that keeps the gate strictest
  without a false block. The user is asked nothing.
- The PLAN restates every rule of this SPEC, because the build stage never reads `SPEC.md`.

## Assumptions

- Under `--model-approve` no question can be asked; each point below is an informed guess a reader can challenge.
- `package.json` has a `test` script (`vitest run`), so the criteria's tests run through PHARN's gate discovery. No
  criterion is verified end to end.
- The reason a problem names for an unreadable `.codex/config.toml` is the new token `not-toml`. The JSON tokens
  (`not-json`, `not-object`) would misdescribe a TOML file; a reason token is not a message code and is not in the
  schema. Every unreadable cause (invalid TOML, a refused form, nesting past the reader's cap) uses this one token.
- "Server names are compared exactly as for the other MCP sources" is read as: only the name of a Codex server is
  read. P05 therefore does not match a forbidden entry against a Codex server's command, command line or URL, and
  `docs/LIMITS.md` names that as a miss. Reading those values is a later decision.
- A Codex server with `enabled = false` is still a server the rules judge, as `disabledMcpjsonServers` never removes a
  server for the other sources.
- A server named in several places of one file (its header and its sub-tables) gives one finding per rule, at the line
  where it is first named.
- TOML does not let one file hold both a root dotted key `mcp_servers.<key>.<field>` and the header `[mcp_servers]`,
  so AC-4 puts the root dotted form in a second, nested file.
- A root inline table `mcp_servers = { … }` is refused as unreadable because the decisions file says so, even if the
  reused TOML reader could read it; the fail-closed answer is the decided one.
- The multi-line string refusal is the narrowed one the first, stopped run of this intent asked for: only a
  multi-line string that holds a line which, read alone, would be an `mcp_servers` table header or would start with
  the key `mcp_servers` makes the file unreadable. Any other multi-line string is read as a string.
- A spelling of the `mcp_servers` table the decisions file does not list (a quoted `"mcp_servers"` segment, spaces
  around the dots of a header, a root `mcp_servers.<key> = { … }`, a key under `[mcp_servers]` whose value is not a
  table) is either read as naming the server or refused as unreadable; it never passes silently (AC-10). Which of the
  two each spelling gets is the PLAN's choice.
- P09's existing check of an edited settings or MCP file treats `.codex/config.toml` as it treats the other MCP files
  (AC-2, AC-7): "handled exactly as an unparseable MCP JSON file" includes the P09 block on an edit.
- The decisions file's docs row "P09/P11: path patterns, any agent" is worded truthfully instead, as the first run's
  notes ask: the rules that match policy-written path patterns are P08 (`setup.forbidden_files`) and P11
  (`agents.protected_paths`); P09 has no pattern of its own. The table and `docs/LIMITS.md` say that (AC-16, AC-17).
- Decision 4's pin of what P03 and P06 report today is written into AC-12 together with a P05 finding, so its test can
  fail before the build; the P03 and P06 half alone already holds and is also a constraint.
- "No read at all when the policy lists no MCP servers" already holds today, so it is the second half of AC-1, AC-8
  and AC-11 and a constraint, not a criterion of its own.
- The Action reads the policy settings through the same shared step as the CLI, so AC-1 and AC-14 cover the Action's
  read; if the PLAN finds a separate read path in the Action, it adds a test for it.
- AC-1 names `.claude/settings.json` only as a reference; it asks for no write to it
- AC-12 names `.claude/settings.json` only as a reference; it asks for no write to it
- AC-16 names `.mcp.json` only as a reference; it asks for no write to it
- The CHANGELOG bullet goes under whichever existing Unreleased heading fits a fixed miss; no new heading is added.
- The precision numbers go into the pull request body by the session that opens the pull request; if the host load
  never drops under 25 during the run, the body says the corpus run was not made.
