# GRILL — accept-label-stale-after-push

Plan: `pharn/features/accept-label-stale-after-push/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill accept-label-stale-after-push), round 1

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

```yaml
- type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:169"
  problem: "a PII-shaped pattern appears in the plan (scan-plan-pii, privacy griller's deterministic half)"
  evidence: "scan-plan-pii matched kind email-literal on line 169"
```

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 26 (logging), 116 (logging), 296 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:169"
  problem: "a PII-shaped pattern appears in the plan (scan-plan-pii, privacy griller's deterministic half)"
  evidence: "scan-plan-pii matched kind email-literal on line 169"
- id: G1-2
  type: FINDING
  rule_id: "P6"
  severity: important
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:311"
  problem: "The whole push rule rests on GitHub behaviour nobody has observed (that a synchronize payload's pull_request.updated_at is never earlier than a labeling event made before the push); one recorded payload from a scratch pull request (label, then push) would turn the assumption into evidence before the build relies on it."
  evidence: "The push rule rests on `pull_request.updated_at` of a `synchronize` payload never being earlier than a labeling event made before the push; GitHub documents only its type."
- id: G1-3
  type: FINDING
  rule_id: "P3"
  severity: important
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:42"
  problem: "Core already has an ISO-8601 parser and Hinnant's daysFromCivil (parseIsoTime in packages/core/src/dependencies/registry.ts); the plan adds a second of each without naming the existing one or saying why it is not reused or shared (it is laxer: date-only, offsets, any day up to 31)."
  evidence: "1. **A strict time parser in a new module `packages/core/src/isoInstant.ts`**: `parseIsoInstant(value: unknown):"
- id: G1-4
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:255"
  problem: "A push run that reaches the decision but finds a time, the pull request or the events unreadable (including over 1,000 events) never removes the label, so a later run no push started honours it for the new commits; the planned LIMITS wording names only a read-only token and a run that never reached the removal."
  evidence: "removed, because the token is read-only (a fork pull request) or because no run the push started reached the"
- id: G1-5
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:116"
  problem: "On a synchronize run with no block finding, the sweep path leaves no log trace when it reads the label and finds it unreadable (so keeps it), which is the case that later lets a non-push run honour it; a fixed info line would make that visible."
  evidence: "logs nothing but the removal line**."
- id: G1-6
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:90"
  problem: "On a 5xx or rate-limited removal the request policy logs its own retry line, which carries the API's error message, so the run logs more than the one fixed info line the plan claims for a failed removal; the plan does not name this line."
  evidence: "(the request policy of `index.ts` still applies: a 5xx, network error or rate limit is retried once, as for every"
- id: G1-7
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:259"
  problem: "The planned docs/action.md bullet says the label stops counting after a push but not that synchronize also fires when the head branch is updated from the base (the Update branch button), so that action also makes the label stale and removes it, which a reviewer may not expect."
  evidence: "the label\") with a bullet saying the label stops counting after a push (a `synchronize` run counts it only when it"
- id: G1-8
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:161"
  problem: "The parseIsoInstant test list leaves out the century leap rule (29 February 1900 or 2100 refused, 2000 accepted) and a 31st in a 30-day month, although the approach implements both checks."
  evidence: "fraction, the epoch, a leap day, and refusals: 30 February, 29 February 2025, hour 24, second 60, an offset,"
- id: G1-9
  type: FINDING
  rule_id: "P2"
  severity: minor
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:96"
  problem: "The new write's target in pr-number mode is the pr-number input, which in a workflow_run comes from an artifact the pull request controls and is bound only by head-sha; the plan's trust audit does not say so (bounded: only a label already stale on that pull request is removed)."
  evidence: "runs get no push. `applyAcceptLabel(deps, checked, label, { pullNumber: signoffNumber, push })`."
- id: G1-10
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:126"
  problem: "The deps type keeps the name Reads although applyAcceptLabel now also writes on GitHub through it, which misleads the next reader about what the function may do."
  evidence: "- `Reads` becomes `Pick<ActionDeps, \"api\" | \"info\">` as today (the removal uses `api` and `info` only)."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan reads the live code accurately where I checked it this run: `decideAcceptLabel`, `applyAcceptLabel`, the
`signoffNumber` line in `run.ts`, the request policy (a plain 403 and a 404 are final; 5xx, network errors and rate
limits are retried once), and the test harness's `partialApi` cast. Because of that cast, adding a required
`removeLabel` to `GitHubApi` breaks no existing test's typecheck. No existing test or fixture sends a `synchronize`
payload or a `head_ref_force_pushed` event. Every acceptance criterion AC-1 to AC-13 maps to an approach step, and
`AC-TESTS.md` already names a test file for each.

The concerns, in order of weight:

- **The push rule's premise is still unobserved (G1-2).** The SPEC and the plan both record it honestly as an
  assumption. A plausible reason it holds is that applying a label itself bumps the pull request's `updated_at`, so any
  later push's payload would carry a time no earlier than the label. That reason is unverified too. One captured
  `synchronize` payload from a scratch pull request would settle it.
- **A second ISO parser (G1-3).** `packages/core/src/dependencies/registry.ts` already holds `parseIsoTime` and
  `daysFromCivil`. A separate strict parser is defensible, because the registry one accepts date-only values, offsets
  and a 31 February, which the fail-closed rule must refuse. The plan should say so. Sharing `daysFromCivil` would touch
  `registry.ts`, which is not in `## Files`.
- **Unreadable means "kept", and the docs do not say what follows (G1-4, G1-5).** An unreadable time or event list on a
  push run leaves the label in place, which is on the fail-closed side for that run. A later `labeled`, `opened` or
  `pr-number` run then has no push time and honours the label for the new commits. The planned LIMITS wording does not
  cover this case, and the sweep path logs nothing when it happens.
- Smaller points: the request policy's retry line on a 5xx removal carries API text (G1-6); "Update branch" also counts
  as a push (G1-7); the leap-year century rule is untested (G1-8); in `pr-number` mode the removal targets an
  artifact-supplied number, bounded by `head-sha` and by the label already being stale there (G1-9); the `Reads` name
  (G1-10).
- G1-1 is the scanner's hit on line 169. It is the `Co-Authored-By` trailer's `noreply` address, which the project's
  commit rules require: the scanner found the pattern, and on my reading it is not personal data. It is kept as the
  scanner emitted it.

No finding concerns P5. Every branch in the plan is an equality or membership test: the payload `action`, the event
kind, `>=` on parsed instants, and a closed set of reasons. P0 also gets no finding: the plan opens with an
`ADVISORY` label and makes no floor claim beyond the checkers it cites.

ADVISORY VERDICT: 10 concerns raised (0 blocking-severity, 10 advisory: 4 important, 6 minor). They are for the human
to weigh before /pharn-build. This grill-log is not a statement that the plan is sound.
