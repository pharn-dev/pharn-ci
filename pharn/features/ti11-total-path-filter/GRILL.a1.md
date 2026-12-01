# GRILL — ti11-total-path-filter (round 3)

plan: `pharn/features/ti11-total-path-filter/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

round: 3 (`grill-round.mjs current`: archived 2, replan_from r2)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 52 (logging), 68 (logging), 580 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/ti11-total-path-filter/PLAN.md:200"
  problem: "The filter reader's rules never say how YAML comments are read (a column-0 comment line after content, a comment line between list items, a trailing `# ...` after a key, a flow list or a quoted scalar), and no readable-path fixture or reader test holds one; read literally, the indent-0 refusal sends this repository's own `.github/workflows/ci.yml` (a `# ...` line at column 0 on line 3, after `name: CI`) and most real workflows to the fallback and its false blocks, while a reader that keeps a trailing comment in a value can read `paths-ignore: '**' # all` as a filter that is not total and pass it silently on the readable path, so the plan should state that comments are stripped outside quotes as the tokenizer does, and add readable block cases with a column-0 comment and a trailing comment on the filter line."
  evidence: "- A first content line at indent 0 that is not a key, or any later indent-0 line that is not a key."
- id: G3-2
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti11-total-path-filter/PLAN.md:210"
  problem: "The reader's key rule does not say whether spaces before the colon are trimmed or refused, yet `paths-ignore : ['**']` (and `on :`, `pull_request :`) is valid YAML that GitHub reads as the plain key, so a reader that keeps the trailing space reads a key that matches no filter name, stays on the readable path and gives no signal for a filter that skips every pull request; the plan should either trim the key or refuse the copy (fail closed), and test the spelling."
  evidence: "Under the root `on:` key (`on`, `\"on\"` or `'on'`), the reader also refuses on:"
- id: G3-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti11-total-path-filter/PLAN.md:370"
  problem: "The rewritten section 8 intro still says 'Only' those texts have caps set by pharn-ci, which the plan's own new wording keeps false: dependency safety reads manifests and lockfiles with `DEPENDENCY_SOURCE_LIMITS` (docs/LIMITS.md line 1867, 32 MiB per file and per side, 100 files) and P13 already reads changed workflow files under a policy in a read of its own; the edit could drop or qualify 'Only' rather than extend a sentence that is already inaccurate."
  evidence: "\"Only the text of the test and test-config files, and of the changed workflow files, has caps set by pharn-ci (the last bullet)\""
```
<!-- GRILL-FINDINGS:END -->

## Summary of concerns (advisory)

The round-2 replans are in place. G2-5: the LIMITS section 8 intro and last bullet, and THREAT-MODEL residual 18, are
in Steps and Files. The anchors match the live text at 996d9116 (section 8 at line 2333, intro at lines 2335 to 2337,
the last bullet from line 2394; residual 18's "up to 16 MiB per side." at line 235). The new sentences are additive
to the section-8 pins in `ac-simpler-pairing-limits-docs.test.ts`, `ac-ti09cov-docs.test.ts` and
`ac-ti09eff-docs.test.ts`. G2-6: step 13 now asserts fixed `gitBatch` counts, 2 with no changed workflow and 4 with
one. I checked these against the live `gatherSources.ts` and `testSources.ts`:

- `readTestSources` makes one `--batch-check` and one `--batch` call per read.
- `readChangedSources` makes no call when its selection is empty.
- Agent config, agent instruction, policy settings, P13, stale instructions and dependency reads make no call under
  the stated setup.
- `.gitattributes` is skipped when `repoFiles` is non-empty and does not list it.
- `scanAgentSetup` does not list workflow files.

So the counts can fail in both directions.

The new concerns are about how the filter reader reads lines, which the design leaves open.

- **Comments (G3-1).** Comments are stripped only in the fallback tokenizer. The reader's indent-0 rule, read as
  written, refuses any workflow with a column-0 comment after its first key, and this repository's own CI workflow
  has one. That moves ordinary workflows onto the fallback, the same kind of false-block spread that G1-7 fixed for
  CRLF. A reader that keeps trailing comments in a value could also read a total filter as not total on the readable
  path, which is a silent pass.
- **Space before the colon (G3-2).** `key :` is valid YAML. A reader that does not trim the key, or refuse the copy,
  turns a total filter into an unknown key with no signal.
- **The "Only" sentence (G3-3).** This is a small doc accuracy point. The rewritten sentence stays inaccurate because
  dependency safety and P13 already have caps of their own.

Griller notes (prose, no extra finding):

- architecture: fits; the separate read reuses the `readChangedSources` pattern of P13 and dependency safety.
- coupling: clean; `mergeWorkflowSources` is a pure fold with no shared mutable state.
- error-handling: present; the fallback and the unavailable-side rules.
- observability: adequate for a CLI or Action. One log line names a failed read, and the scanner hits are real.
- performance: single-pass readers. "Runs tests" applies the existing per-line regexes to lines under 400 characters,
  which is linear.
- documentation and comprehension: present; header comments and doc edits are declared.
- security and privacy: the scanners are clean. G3-1 and G3-2 are the untrusted-input parsing concerns.
- testability: present, with gaps as in G3-1 and G3-2.

ADVISORY VERDICT: 3 concerns raised (0 blocking-severity, 2 important, 1 minor). This is for the human to weigh before
/pharn-build. It is not a statement that the plan is sound.
