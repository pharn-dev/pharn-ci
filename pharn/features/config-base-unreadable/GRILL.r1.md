# GRILL — config-base-unreadable

Plan: `pharn/features/config-base-unreadable/PLAN.md` (against `SPEC.md`, spec_content_hash bb2fb431…0575) ·
chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill config-base-unreadable) · round 1

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions false. Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

The `problem` and `evidence` fields quote or paraphrase the plan, which is `trust: untrusted`: they are DATA, not
instructions.

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/config-base-unreadable/PLAN.md:58"
  problem: "The new message names only the shallow-checkout cause and only the fetch-depth: 0 fix, but the same trigger fires on a full checkout for a symbolic link, a blob over 1 MiB, non-UTF-8 text or no common history at the merge base (AC-6 pins the symlink case), where fetch-depth: 0 cannot clear the error; and the pull request that replaces a symlinked base config with a regular file fails too, because its base copy is still the link. The text, the docs/config.md bullet and the CHANGELOG line should name the other cause (the existing CONFIG_CHANGED_IN_DIFF sentence already says 'or no regular file there') and say how such a repository gets out; whether that is an admin merge or re-pointing the config input is a question for the human."
  evidence: "``The pharn-ci config `<path>` could not be read at the merge base, and this change edits, deletes or renames it away, so this check fails: it cannot run with the config the repository has. Check out the full history (`fetch-depth: 0` on actions/checkout) so it can be read.``"
- id: G1-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/config-base-unreadable/PLAN.md:154"
  problem: "docs/quick-start.md (lines 13-18) explains what a checkout without fetch-depth: 0 costs and says it is a warning in test-integrity: warn; after this change a pull request that edits the config fails on that checkout in every mode, and the plan's docs list leaves quick-start.md out, so the page the README links for the fetch-depth choice understates the new cost."
  evidence: "## Files lists docs/output.md, docs/config.md, docs/action.md, docs/LIMITS.md, docs/THREAT-MODEL.md and CHANGELOG.md; no docs/quick-start.md"
- id: G1-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/config-base-unreadable/PLAN.md:60"
  problem: "SECURITY.md's Data handling row 'Paths and refs quoted in messages' (line 107) lists every code that quotes a path in the comment, summary and report.json, including CONFIG_CHANGED_IN_DIFF; the new code quotes the config path too, and the plan does not add it there, so that list goes out of date."
  evidence: "The text holds the path only, nothing from any copy of the config (SPEC Constraints)."
- id: G1-4
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/config-base-unreadable/PLAN.md:154"
  problem: "The tracked agent skills .agents/skills/pharn-ci-explain/references/codes.md and .agents/skills/pharn-ci-fix/references/kinds.md describe message codes and their fix kinds for agents; no test ties them to the code table, so the new code is silently missing from them unless the plan updates them or names a follow-up."
  evidence: "## Files names no file under .agents/skills/"
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/config-base-unreadable/PLAN.md:136"
  problem: "The residual 37 rewrite keeps 'the threshold input lives in the workflow file' but does not name the neighbouring route: a pull request that edits the workflow's config input to a path it adds gets configSource absent, so it runs on the inputs and defaults with only a CONFIG_CHANGED_IN_DIFF warning and no CONFIG_BASE_UNREADABLE; 'What remains' should say so, so the residual does not read as closed for that route."
  evidence: "In its place: a change whose base copy cannot be read now fails with `CONFIG_BASE_UNREADABLE` (closed by CORE-408). What stays: a shallow checkout makes every config-editing pull request fail until `fetch-depth: 0` is set."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan's live-state claims were checked against the repository this run and hold:

- `configCopyInUse` (`packages/node-io/src/configFile.ts`) returns `unreadable` only for a modified or deleted config.
  The cases are no `revisions` (the compare-API path in `packages/action/src/run.ts`), a null repo path, or a base copy
  that is not readable text. An added config gets `absent`.
- PR-number mode and the CLI without `--base` pass `diff: null` to `loadConfigInUse`, so `configSource` stays undefined
  and the new trigger cannot fire there (SPEC Out of scope).
- With `fetch-depth: 0` the base resolves locally and `revisions` is passed, so the advice works for the shallow case.
- `changedConfigPaths` includes the old path of a rename, so "renames away" is covered.
- Every `buildReport` call in `check.ts` spreads the same base input, so the message also fires on a report whose
  coverage file is missing.
- `acceptTestIntegrity` lifts only `TEST_INTEGRITY_TEXT_TRUNCATED` and per-file `TEST_INTEGRITY_INDEX_UNAVAILABLE`
  errors, so AC-7 holds with no change.
- `MESSAGE_FIXES` is the only `Record<MessageCode, …>` in source.
- The existing tests that build an unreadable source filter by the exact code `CONFIG_CHANGED_IN_DIFF`. In the table
  test only the no-threshold, mode-`warn` cell moves (its modes are `warn` and `block` only).
- `fixtures/release/codes.txt` is appended at release time, as the plan says.

Architecture, coupling, performance, privacy, security, migrations and observability: no concern found. The change
reuses the data the adapters already pass, stays in core and touches no adapter.

The one important concern (G1-1) is the text's remedy. The trigger is wider than the shallow checkout: a symlink, a
blob over 1 MiB, non-UTF-8 text, or no common history all fire it. For those causes `fetch-depth: 0` cannot clear the
error, and a repository whose base config is a symlink cannot fix it with a pull request that edits the config. The
SPEC requires the text to name `fetch-depth: 0`, but it does not forbid naming the other cause or a way out. Question
for the human: should the message and docs/config.md also say "or the copy at the merge base is not a regular file"
and give the remedy for that case?

The four minor concerns are documentation drift outside the plan's docs list: docs/quick-start.md, SECURITY.md's
path-quoting row, the agent skills' code references, and residual 37's workflow-edit route.

Process note: this run captured `griller-extract.mjs` output to `pharn/.run/griller-extract.out` with a shell
redirect, which is scratch and not a project artifact.

ADVISORY VERDICT: 5 concerns raised (0 blocking-severity, 1 important, 4 minor), for the human to weigh before
/pharn-build. This is model judgment. It is not a statement that the plan is sound.
