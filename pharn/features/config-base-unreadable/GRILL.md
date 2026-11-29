# GRILL — config-base-unreadable (round 2)

Plan: `pharn/features/config-base-unreadable/PLAN.md` against `pharn/features/config-base-unreadable/SPEC.md` ·
chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions false. Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/config-base-unreadable/PLAN.md:280"
  problem: "The plan keeps CONFIG_CHANGED_IN_DIFF's unreadable sentence unchanged (as the SPEC requires), but that sentence now says something untrue next to the new error: its warn form says the check ran on the inputs and the defaults and does not mention a failure, and its error form says 'With a threshold or test-integrity mode block in force, this fails the check', which reads as conditional while the run now fails under every input (report.ts configSourceText). Risks names only the repetition of fetch-depth: 0, not this conflict. The human should decide whether to accept it as stable-API cost or amend the SPEC so the build may reword that one sentence."
  evidence: "Both `CONFIG_CHANGED_IN_DIFF` (with its own `fetch-depth: 0` sentence) and `CONFIG_BASE_UNREADABLE` appear on such a run. That repetition is intended (SPEC Assumptions: message codes are stable API)."
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/config-base-unreadable/PLAN.md:269"
  problem: "The availability cost and the 'merged past the failing check' way out are written for pull requests only, but a merge_group run on the default shallow checkout also takes the compare-API path (run.ts getDiff: base merge_group.base_sha does not resolve, so no revisions) and fails the same config change, and for a base copy that is not a regular file the queue run fails too; docs/quick-start.md already tells users to add merge_group, so the LIMITS, config.md and CHANGELOG text should say the merge queue run fails the same way and also has to be bypassed or given fetch-depth: 0."
  evidence: "Availability cost (SPEC Assumptions): every repository on a depth-1 checkout now fails any pull request that edits `.pharn/ci.yml`, even one whose inputs already fix every setting."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Round 2 re-plans the five round-1 findings (G1-1 to G1-5, all triaged `replan`). Each one is addressed in the plan:
the message, hint and docs now name the non-shallow cause and say only what is true about getting out of it (G1-1);
`docs/quick-start.md` (G1-2) and `SECURITY.md` (G1-3) are in Files and Steps; the vendored skills are left alone with
a named upstream follow-up (G1-4); and residual 37 names the workflow-edit route (G1-5).

The plan's claims about the live repository were checked against the code this run and hold: `buildReport`'s trigger
(`report.ts` 680-691, `source` set only when the config in use is in `changedConfigPaths`); `configCopyInUse` giving
`unreadable` with no revisions and for any non-text copy at the merge base; `isLiftableUnreadableError` accepting only
the two test-integrity codes, so the accept label leaves the new error alone; the `OPERATIONAL` list and
`MESSAGE_FIXES` pins; the table test's `expected()` (only the no-threshold, mode-`warn` unreadable cell moves from
`warn` to `fail`); the other tests that build an unreadable source filter by the exact code `CONFIG_CHANGED_IN_DIFF`;
and the hint is 182 characters and holds none of the banned words. The AC test file names the THREAT-MODEL step cites
match `AC-TESTS.md`.

Two minor concerns remain, both about honest scope in text, not about the code change:

- G2-1: next to the new error, `CONFIG_CHANGED_IN_DIFF`'s unchanged unreadable sentence now reads as if the failure
  were conditional (error form) or as if the run went on normally (warn form). The SPEC forbids rewording it, so this
  is a question for the human: accept it as the cost of a stable message, or amend the SPEC.
- G2-2: the docs and CHANGELOG describe the availability cost for pull requests only. A `merge_group` run on the
  default shallow checkout fails the same change, and for a base copy that is not a regular file the queue run fails
  too, so the "merged past the failing check" way out also means getting past the queue.

Axes with nothing to report: architecture and coupling (the change stays in core, uses the existing `configSource`
input, and adds no new path between modules); security and privacy (scanners clean; the message names only the config
path; no new network or git call); error handling (fail-closed is what the change is for); testability (every AC is
mapped to a planned test file, and the table test's changed cell is named with its reason); performance and
observability (no runtime cost; the outcome shows up as a report message).

ADVISORY VERDICT: 2 concerns raised (0 blocking-severity, 2 advisory) — for the human to weigh before /pharn-build
