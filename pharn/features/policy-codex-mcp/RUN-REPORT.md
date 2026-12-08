# RUN REPORT — policy-codex-mcp

Every line below is derived by `pharn/floor/render-run-report.mjs` from artifacts this run already
produced. No line is authored by a model.

**Trust split (P2).** The values this report reads from deterministic tool output — verdicts, exit
codes, token counts, paths — are the enum-gated / floor-verifiable class. Everything shown inside a
fenced block is **free text that inherits its source's untrusted tag** and is rendered as DATA:
quoted for a person to read, never executed, and never an instruction to any later stage.

**This report ANNOTATES a run and gates nothing.** No proceed/stop anywhere reads it. It is not a
judgment that the change is good, correct, or worth its cost.

## Outcome

The `decision` below is copied verbatim from `LOOP.md`'s frontmatter by the ledger; this report
introduces no second source of truth for it.

```text
decision         STOP_GREEN
iterations       1
blocked          none
base             3019cf9fd40543cfbac78cac541373faab0df081
command          /pharn-loop
skills_version   7.33.2
ledger coverage  partial
run membership   bounded
```

## Needs a person

None — the SPEC has no single `## Needs a person` section.

## Known risk

None — no finding was carried past an escalation in this run.

## SPEC amendment

None — the SPEC was not amended in this run.

## Tokens — stage x iteration x model

**Measured population: the RUN'S OWN CONTEXTS inside its window** (`run-window/2`) — only requests of the
selected session that fall inside the window below AND come from the context that printed the run's
markers or an agent that context tree spawned during the run. Earlier and later activity in that session,
and other contexts working inside the window (a concurrent run, its agents, the main thread), are excluded
and counted, never summed. This is NOT a feature's lifetime cost, other sessions' requests are not
collected, and the request that opened the window falls just before it. A floor on this run's spend,
never the total.

```text
status             bounded
method             run-window/2
window start       2026-12-08T16:30:58.790Z
window end         2026-12-08T17:46:16.379Z
selected session   d3b634d0-1a76-46d3-b273-ea6f1dfe3cf8
run context        main
run contexts       agent:a134a348c440e74b7, agent:a30e998df7c442059, agent:a349acdbe852a6b8d, agent:a7b8ea716ff52b150, agent:a8f5045dfab630e21, agent:a94a4504eb4db2533, agent:aafea871b171c68fb, agent:ac79dd0ce0234fdcd, agent:ae043cd09ce513bd5, agent:ae36205b4b1f6afcb, agent:ae555d5e681337a16, agent:ae820cb8727ce2566, main
excluded requests  238
```

Copied from `cost.json`'s stored views, never recomputed here — `check-cost-ledger.mjs` already
holds those views to a recompute from `requests[]`, so this is one number with one owner.

**TOKENS ONLY.** There is no price table here or in `cost.json`; money is the reader's own
multiplication against their own list, and `output_thinking` is a SUBSET of `output`, not a seventh
class. `unattributed` is an honest STAGE bucket — run requests before the first stage marker — never
folded into a neighbouring stage.

```text
stage           iter  model              reqs  input  cache_write_5m  cache_write_1h  cache_read  output  output_thinking
--------------  ----  -----------------  ----  -----  --------------  --------------  ----------  ------  ---------------
(unattributed)  -     claude-fable-5-2      2      4             384               0      167663    1748                0
(unattributed)  -     claude-opus-5-5       1      2             192               0      193647    1088                0
(unattributed)  -     claude-sonnet-5-5    36     72             178           51421     7204724    9004              345
pharn-build     1     claude-opus-5-5       1      2             188               0      172233    1766                0
pharn-build     1     claude-sonnet-5-5    46     92          160736            4052     5619125   37908             4868
pharn-grill     -     claude-opus-5-5     117    234          501796               0    13069646   88998            50957
pharn-grill     -     claude-sonnet-5-5     9     18               0           10490     1736550    2062               42
pharn-plan      -     claude-fable-5-2      2      4             382               0      258116    3127                0
pharn-plan      -     claude-opus-5-5      99    198          405226               0     8863817  123734            34583
pharn-plan      -     claude-sonnet-5-5     8     16               0           11117     1483613    2087              190
pharn-regress   1     claude-sonnet-5-5     2      6            1016            2458      382140    1331                0
pharn-spec      -     claude-fable-5-2     33     66          173886               0     3335770   49566            26843
pharn-spec      -     claude-sonnet-5-5     3      6               0            9628      496369    3983              289
pharn-test      -     claude-opus-5-5      59    118          167735               0     6616406   45508            12859
pharn-test      -     claude-sonnet-5-5     2      4               0             828      430559     382                0
pharn-triage    -     claude-fable-5-2     30     60          247395               0     1425205   27914            15296
pharn-triage    -     claude-opus-5-5       2      4             631               0      321069    2159                0
pharn-triage    -     claude-sonnet-5-5     8     16               0            9531     1580029    1753                0
TOTAL           -     -                   460    922         1659745           99525    53356681  404118           146272
unattributed    -     -                    39     78             754           51421     7566034   11840              345
```

**Always-loaded instruction set — an ESTIMATE, not a measurement.**

~2329 tokens (9316 bytes over 2 file(s)), taken once at the run's start by `pharn/floor/check-instruction-files.mjs --report`. The figure is bytes / 4 (`pharn/LIMITS.md §1c`) over that checker's
model of what Claude Code loads into every context (`pharn/LIMITS.md §3e`) — a model, not a measurement of the loader.
By that model those files ride in the prefix of the run's requests, so they would already sit inside the input
and cache counts above — never add this figure to them.

## Stage elapsed and deterministic work

**Observed elapsed** is wall-clock time between two PHARN markers — the stage's start and the orchestrator's
return — read by two different processes. It is NOT CPU time, model time or tool time, it is not monotonic, and
it includes orchestration, subprocesses, waiting and any answer a human gave inside the stage. An `unmeasured`
row names why no interval could be paired, and is never a zero. **Deterministic work** is counted from each
`/pharn-regress` and `/pharn-verify` execution's own gate-run stamp at its `done` exit; an execution that ended any
other way recorded none. Nothing here is subtracted from anything else.

```text
observed elapsed — wall clock between PHARN's stage markers (not CPU, model or tool time; not monotonic)
  stage              iter  run  elapsed
  pharn-spec            -    1  495.8 s
  pharn-plan            -    1  644.0 s
  pharn-grill           -    1  341.5 s
  pharn-triage          -    1  152.0 s
  pharn-plan            -    2  293.5 s
  pharn-grill           -    2  417.5 s
  pharn-triage          -    2  87.8 s
  pharn-plan            -    3  294.6 s
  pharn-grill           -    3  298.6 s
  pharn-triage          -    3  98.2 s
  pharn-test            -    1  522.7 s
  pharn-build           1    1  521.7 s
  pharn-regress         1    1  184.8 s
  pharn-verify          1    1  12.6 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE from the entry gates (no worktree, no install, 0 base gate processes; 2 results from this run's entry check)
  pharn-verify iter 1 run 1: gates 3 run, 2 reused, 0 nothing-to-run, of 5
```

## Entry gates (background)

The **entry check** runs the project's gates in a background process while the spec, plan and grill stages work.
Its **lifetime** runs from `--start` to the record of the process that ended it: wall clock across processes,
placement only, not CPU or gate time. A **segment** is one runner or takeover process, timed on its own monotonic
clock. A **wait call** is the foreground time one `--wait` line took, and a takeover runs inside it and is never
added to it. Totals are interval unions, never sums. `INCOMPLETE` means no end was recorded before the run-stop
marker, and it is never a zero.

```text
entry gates — the background check, observed apart from the stage rows (never added to them)
  invocation b919624f: start started (call 2241 ms); lifetime 846.0 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 93b613: 843.7 s monotonic, 4 gate(s), ended done
    execution union: 843.7 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 832.1 s
    wait calls: 1 (80 ms green); union 81 ms foreground
    abort: nothing running
```

## Files

Changed since `3019cf9fd40543cfbac78cac541373faab0df081`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — one bullet under Unreleased `### Fixed`, with the D11 literal-string clause
  ```

- `SECURITY.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `SECURITY.md` — the Data handling row on agent config and settings text says P04 and P05 also read the server names of `.codex/config.toml` (D12)
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — the Codex bullet under What P02–P06 miss, the TOML clause, P09 item (4)
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — rows A1 and C5 and the Policy mode paragraph name `.codex/config.toml` and its TOML reader
  ```

- `docs/policy.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/policy.md` — the one rule-by-rule table, the Policy mode paragraph and the P04/P05 wording
  ```

- `packages/action/dist/index.js`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/action/dist/index.js` — rebuilt with `pnpm build` (rule 7)
  ```

- `packages/core/src/dependencies/toml.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/dependencies/toml.ts` — `literalString` newline check bounded to the string, so the reader is linear (same results, D10)
  ```

- `packages/core/src/policy/rules/p09.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/policy/rules/p09.ts` — class 4 also covers `.codex/config.toml`
  ```

- `packages/core/src/policy/settings/model.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/policy/settings/model.ts` — read Codex servers into `mcpServers` (name only), `not-toml` and drop problems for the codex path
  ```

- `packages/core/src/policy/settings/paths.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/policy/settings/paths.ts` — add `isPolicyCodexMcpPath` and include `.codex/config.toml` in `policySettingsPaths` when the policy lists MCP servers
  ```

- `packages/core/src/policy/settings/types.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/policy/settings/types.ts` — add the `not-toml` reason to `SettingsProblemReason`
  ```

- `fixtures/policy-settings/codex/complies-allowed-server/codex-config.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/complies-allowed-server/codex-config.toml.txt` — only `[mcp_servers.docs]`
  ```

- `fixtures/policy-settings/codex/complies-allowed-server/files.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/complies-allowed-server/files.json` — maps `.codex/config.toml`
  ```

- `fixtures/policy-settings/codex/complies-allowed-server/policy.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/complies-allowed-server/policy.json` — `allowed_mcp_servers` `["docs"]`
  ```

- `fixtures/policy-settings/codex/complies-lookalike-paths/codex-config.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/complies-lookalike-paths/codex-config.toml.txt` — `[mcp_servers.evil]`
  ```

- `fixtures/policy-settings/codex/complies-lookalike-paths/files.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/complies-lookalike-paths/files.json` — maps `codex/config.toml` and `.codex/config.toml.bak`
  ```

- `fixtures/policy-settings/codex/complies-lookalike-paths/policy.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/complies-lookalike-paths/policy.json` — `forbidden_mcp_servers` `["evil"]`
  ```

- `fixtures/policy-settings/codex/complies-no-mcp-servers/codex-config.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/complies-no-mcp-servers/codex-config.toml.txt` — other keys, `[mcp_servers_extra.evil]`, `mcp_servers_note = "evil"`
  ```

- `fixtures/policy-settings/codex/complies-no-mcp-servers/files.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/complies-no-mcp-servers/files.json` — maps `.codex/config.toml`
  ```

- `fixtures/policy-settings/codex/complies-no-mcp-servers/policy.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/complies-no-mcp-servers/policy.json` — `forbidden_mcp_servers` `["evil"]`
  ```

- `fixtures/policy-settings/codex/unreadable-array-table/codex-config.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/unreadable-array-table/codex-config.toml.txt` — `[[mcp_servers]]`
  ```

- `fixtures/policy-settings/codex/unreadable-array-table/edits.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/unreadable-array-table/edits.json` — `[".codex/config.toml"]`
  ```

- `fixtures/policy-settings/codex/unreadable-array-table/files.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/unreadable-array-table/files.json` — maps `.codex/config.toml`
  ```

- `fixtures/policy-settings/codex/unreadable-array-table/policy.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/unreadable-array-table/policy.json` — `allowed_mcp_servers` `["ok"]`
  ```

- `fixtures/policy-settings/codex/unreadable-multiline-header/codex-config.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/unreadable-multiline-header/codex-config.toml.txt` — a multi-line string holding the line `[mcp_servers.evil]`
  ```

- `fixtures/policy-settings/codex/unreadable-multiline-header/edits.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/unreadable-multiline-header/edits.json` — `[".codex/config.toml"]`
  ```

- `fixtures/policy-settings/codex/unreadable-multiline-header/files.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/unreadable-multiline-header/files.json` — maps `.codex/config.toml`
  ```

- `fixtures/policy-settings/codex/unreadable-multiline-header/policy.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/unreadable-multiline-header/policy.json` — `allowed_mcp_servers` `["ok"]`
  ```

- `fixtures/policy-settings/codex/violates-disabled-server/codex-config.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/violates-disabled-server/codex-config.toml.txt` — `[mcp_servers.evil]` with `enabled = false` and `command = "run"` (D6)
  ```

- `fixtures/policy-settings/codex/violates-disabled-server/files.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/violates-disabled-server/files.json` — maps `.codex/config.toml`
  ```

- `fixtures/policy-settings/codex/violates-disabled-server/policy.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/violates-disabled-server/policy.json` — `forbidden_mcp_servers` `["evil"]`
  ```

- `fixtures/policy-settings/codex/violates-forbidden-header/codex-config.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/violates-forbidden-header/codex-config.toml.txt` — `[mcp_servers.docs]` and `[mcp_servers.evil-fetch]`
  ```

- `fixtures/policy-settings/codex/violates-forbidden-header/edits.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/violates-forbidden-header/edits.json` — `[".codex/config.toml"]`
  ```

- `fixtures/policy-settings/codex/violates-forbidden-header/files.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/violates-forbidden-header/files.json` — maps `.codex/config.toml`
  ```

- `fixtures/policy-settings/codex/violates-forbidden-header/policy.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/violates-forbidden-header/policy.json` — `forbidden_mcp_servers` `["evil-*"]`
  ```

- `fixtures/policy-settings/codex/violates-key-forms/codex-config.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/violates-key-forms/codex-config.toml.txt` — the six root naming forms; the `a`-escaped header holds a real backslash
  ```

- `fixtures/policy-settings/codex/violates-key-forms/files.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/violates-key-forms/files.json` — maps both paths
  ```

- `fixtures/policy-settings/codex/violates-key-forms/nested-codex-config.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/violates-key-forms/nested-codex-config.toml.txt` — the root dotted form, for `pkg/a/.codex/config.toml`
  ```

- `fixtures/policy-settings/codex/violates-key-forms/policy.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/violates-key-forms/policy.json` — the seven forbidden names
  ```

- `fixtures/policy-settings/codex/violates-unlisted-server/codex-config.toml.txt`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/violates-unlisted-server/codex-config.toml.txt` — `docs`, `docs.env`, `search`, `search.env` headers
  ```

- `fixtures/policy-settings/codex/violates-unlisted-server/files.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/violates-unlisted-server/files.json` — maps `.codex/config.toml`
  ```

- `fixtures/policy-settings/codex/violates-unlisted-server/policy.json`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `fixtures/policy-settings/codex/violates-unlisted-server/policy.json` — `allowed_mcp_servers` `["docs"]`
  ```

- `packages/cli/test/ac-codexmcp-cli.test.ts` — _not named in PLAN ## Files_
- `packages/core/src/policy/settings/codexMcp.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/src/policy/settings/codexMcp.ts` — new pure reader `codexMcpServersOf(text)` of the server names of `.codex/config.toml`, with the D3/D4/D5/D7 rules (D7 on the raw lines, decoded first key segment)
  ```

- `packages/core/test/ac-codexmcp-claude-rules.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-codexmcp-docs.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-codexmcp-drops.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-codexmcp-growth.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-codexmcp-paths.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-codexmcp-rules.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/ac-codexmcp-unreadable.test.ts` — _not named in PLAN ## Files_
- `packages/core/test/policy-codex-mcp-cases.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/policy-codex-mcp-cases.test.ts` — fixture-driven must-trigger and must-not-trigger cases through `check()`
  ```

- `packages/core/test/policy-codex-mcp-reader.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/policy-codex-mcp-reader.test.ts` — unit tests of the reader and the predicate, incl. D6 `enabled = false` and the escape-spelled multi-line lines built at run time with a real backslash
  ```

- `packages/core/test/toml-literal-strings.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/core/test/toml-literal-strings.test.ts` — `parseTomlDocument` boundary cases of single-line literal strings and their growth test (pins Step 2, D10)
  ```

- `pharn/features/policy-codex-mcp/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/cost.json` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/policy-codex-mcp/verify-report.json` — _not named in PLAN ## Files_

## Verdicts

**iteration 1 (final) only.** `/pharn-loop` OVERWRITES `verify-report.json` and `regression-report.json`
in place whenever it re-runs those stages, so earlier iterations' verdicts are not on disk at the
stop and this
report will not invent them. Per-iteration **cost** is genuine and is in `## Tokens` above.

- isolation: HOST (host execution accepted by operator)

- verify: `PASS`

  failing_gates, quoted as DATA:

  ```text
  (none)
  ```

- acceptance criteria: `PASS` (test-first)

  the AC gate — id, level, status, reason, matched test ids — quoted as DATA:

  ```text
  AC-1  unit  passed  delivered  packages/core/test/ac-codexmcp-paths.test.ts::policy mode reads a tracked .codex/config.toml when the policy lists MCP servers › AC-1: with an MCP list the paths hold the root and nested .codex/config.toml and no look-alike; with no MCP list they hold .claude/settings.json only
  AC-2  integration  passed  delivered  packages/core/test/ac-codexmcp-rules.test.ts::P04 and P05 judge the MCP servers of .codex/config.toml › AC-2: a forbidden server in a [mcp_servers.<name>] header is one P05 block at its header line, P09 blocks the edit, POLICY_P05 is an error and the verdict fails
  AC-3  integration  passed  delivered  packages/core/test/ac-codexmcp-rules.test.ts::P04 and P05 judge the MCP servers of .codex/config.toml › AC-3: a server not on the allowlist, named by its header and a sub-table, is one P04 block at its own header line
  AC-4  integration  passed  delivered  packages/core/test/ac-codexmcp-rules.test.ts::P04 and P05 judge the MCP servers of .codex/config.toml › AC-4: the inline, dotted, quoted basic, quoted literal, escaped, sub-table-only and root dotted forms each give one P05 at the line naming the server
  AC-5  integration  passed  delivered  packages/core/test/ac-codexmcp-rules.test.ts::P04 and P05 judge the MCP servers of .codex/config.toml › AC-5: with the six root names allowed, the nested root dotted server is the one P04, at its key's line
  AC-6  integration  passed  delivered  packages/core/test/ac-codexmcp-rules.test.ts::P04 and P05 judge the MCP servers of .codex/config.toml › AC-6: a root file with no mcp_servers table and the look-alike paths give nothing; the nested file's forbidden server is the one P05
  AC-7  integration  passed  delivered  packages/core/test/ac-codexmcp-unreadable.test.ts::an unreadable .codex/config.toml fails closed under an org policy › AC-7: an array of tables, a root inline table, invalid TOML, a duplicate key and a multi-line string holding an mcp_servers header are each a not-toml error, P09 blocks the edit and the verdict fails
  AC-8  integration  passed  delivered  packages/core/test/ac-codexmcp-unreadable.test.ts::an unreadable .codex/config.toml fails closed under an org policy › AC-8: invalid TOML the change does not edit is a not-toml error with no P09 entry; under a policy with no MCP list nothing names the file
  AC-9  integration  passed  delivered  packages/core/test/ac-codexmcp-rules.test.ts::P04 and P05 judge the MCP servers of .codex/config.toml › AC-9: multi-line basic and literal strings holding other table and key lines are read as strings; the server after them is the one P04
  AC-10  integration  passed  delivered  packages/core/test/ac-codexmcp-unreadable.test.ts::an unreadable .codex/config.toml fails closed under an org policy › AC-10: each spelling of server evil outside the listed forms gives a P05 or a not-toml error, never a silent pass
  AC-11  unit  passed  delivered  packages/core/test/ac-codexmcp-drops.test.ts::a dropped .codex/config.toml is handled as a dropped MCP file › AC-11: dropped as binary, too-large, over-file-cap or symlink it is an error naming its reason under an MCP list, and nothing names it under a policy without one
  AC-12  integration  passed  delivered  packages/core/test/ac-codexmcp-claude-rules.test.ts::only P04 and P05 read .codex/config.toml › AC-12: in a repository whose only agent configuration is .codex/config.toml, P05 reads its server while P03 and P06 still report at .claude/settings.json and nothing of P02, P03 or P06 sits at the Codex file
  AC-13  integration  passed  delivered  packages/core/test/ac-codexmcp-claude-rules.test.ts::only P04 and P05 read .codex/config.toml › AC-13: an agent pull request that adds a forbidden server to .codex/config.toml gets a P05 for the file and no P13 for it
  AC-14  integration  passed  delivered  packages/cli/test/ac-codexmcp-cli.test.ts::pharn-ci check: policy mode reads the committed .codex/config.toml › AC-14: a forbidden server in the tracked .codex/config.toml fails the check with exactly one P05 block at that path, and the look-alike codex/config.toml gives none
  AC-15  unit  passed  delivered  packages/core/test/ac-codexmcp-growth.test.ts::reading .codex/config.toml grows close to linearly › AC-15: many headers, one long multi-line string and a long run of unclosed [ each get the same answer at 4n as at n, and take less than 8 times as long
  AC-16  unit  passed  delivered  packages/core/test/ac-codexmcp-docs.test.ts::the documents say which agents' configuration each policy rule reads (CORE-585) › AC-16: docs/policy.md holds one rule-by-rule table naming what P02 to P13 read, and Policy mode names .codex/config.toml and no longer says P02 to P06 read JSON only
  AC-17  unit  passed  delivered  packages/core/test/ac-codexmcp-docs.test.ts::the documents say which agents' configuration each policy rule reads (CORE-585) › AC-17: LIMITS names the Codex misses and the patterns that can guard them, THREAT-MODEL row C5 covers the TOML reader, and one Unreleased CHANGELOG bullet names .codex/config.toml, P04 and P05
  unmapped anomaly  test  duplicate-test-id  ×3  ["packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a nested line is read and reported once: src/cart.test.ts","packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a nested line is read and reported once: tests/test_cart.py","packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a self-comparison in the second argument of the same opener is not read: tests/test_cart.py"]
  note  an AC is delivered = a locked, once-red test titled AC-<n>:, in a file mapped to AC-<n>, passed on this head run. PHARN does not judge whether that test fully captures the AC's intent.
  ```

- regress: `no-regressions`

  regressions, quoted as DATA:

  ```text
  (none)
  ```

## Briefing

_n/a — no BRIEFING.md beside this report — not every command renders one, and a run that stops before its post-verify gate never does_

## What the run ran into

Quoted verbatim from `LOOP.md`'s `## Handoff`, as untrusted DATA. Each block is fenced with a
delimiter longer than any back-tick run inside it, so a heading in the quoted text stays text.
**The Handoff is a run's own account of itself — it is not verified by anything**, and nothing here
checks that it is accurate, complete, or useful.

### investigated

```text
The first run of this intent stopped at entry on a red `test` gate under host load (stuck point S14); its files were set aside, and this run re-measured the gates with `--refresh-entry`. In this run the grill and triage needed two re-plan rounds: a missing test for the `literalString` rewrite, for `enabled = false` and for an escaped `mcp_servers` key inside a multi-line string, then an escape that the plan text lost when it was written, and two docs statements that still said policy mode reads JSON only.
```

### learned

```text
The Write tool decodes a backslash-u escape into the plain character, so a fixture or a plan that needs a real backslash must spell it in words or use the eight-digit form; the build used `\U00000061` in `violates-key-forms`, and a test asserts the fixture holds a backslash. P09 and P11 are not the pattern rules the decisions file says: P08 and P11 take patterns. `isPolicyMcpPath` is shared with P13, so `.codex/config.toml` got its own predicate.
```

### next_steps

```text
Do the precision count (only at host load under 25), rebase onto origin/main if it moved and rebuild dist, then push the branch and open the pull request. Its body names the build's deviations from `BUILD.md`, decisions D1 to D12 from the plan, the `POLICY_SETTINGS_INVALID` wording that speaks of Claude Code, and the skills' policy-doc copies as a follow-up.
```
