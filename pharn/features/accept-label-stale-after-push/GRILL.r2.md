# GRILL — accept-label-stale-after-push (round 2)

Plan `pharn/features/accept-label-stale-after-push/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full · round: 2 (re-plan from r1; `grill-round.mjs current` → `{"round":2,"archived":1,"replan_from":"r1"}`)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

```yaml
- type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:201"
  problem: "a PII-shaped pattern appears in the plan (scan-plan-pii, privacy griller's deterministic half)"
  evidence: "scan-plan-pii matched kind email-literal on line 201"
```

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 39 (logging), 143 (logging), 340 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:201"
  problem: "a PII-shaped pattern appears in the plan (scan-plan-pii, privacy griller's deterministic half)"
  evidence: "scan-plan-pii matched kind email-literal on line 201"
- id: G2-2
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:78"
  problem: "The plan says to add 'the first three fraction digits' but not that a shorter fraction is padded on the right (.5 is 500 ms, not 5 ms), and the test list names only 'a fraction', so a build that reads .5 as 5 ms would order 12:00:00.5Z before 12:00:00.10Z and pass every planned test."
  evidence: "plus the first three fraction digits (more digits are cut, never rounded: two times in the same millisecond compare equal, which reads as stale,"
- id: G2-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:294"
  problem: "The new LIMITS sentence says such a push run 'ignores the label for that run as unreadable' on the no-finding path too, but the plan's sweep path never changes the report or logs a reason, and 'a request that still fails after its one retry' fits only a 5xx, network error or rate limit, while a 403 or 404 on the pull request or events read is final with no retry; the docs would describe behaviour the build does not have."
  evidence: "push run that reaches the label but cannot read what it needs — the pull request or its issue events (a request that still fails after its one retry), ... ignores the label for that run as unreadable and does not remove it, on the block path and on the no-finding path alike"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

This round re-checked the two round-1 findings triaged `replan` and interrogated the plan again on every axis.

- **G1-3 (the existing parser), addressed.** Checked this run: `packages/core/src/dependencies/registry.ts` holds a
  private `daysFromCivil` and the lax `parseIsoTime`, as the plan's live-state list now says. The plan chooses to
  keep a separate strict parser, gives the reason (the lax forms would fail open), and moves only `daysFromCivil` into
  `isoInstant.ts`, with `registry.ts` declared in `## Files`. The move fits how the code is already arranged:
  `dependencies/lookup.ts` already imports `../text.js` the same way. `parseIsoTime` and `daysFromCivil` have no
  other callers in `packages/` outside the two named tests (grep this run). No architecture or coupling concern.
- **G1-4 (a push run that cannot read what it needs), addressed in substance.** The new LIMITS sentence names the
  case, and the exclusions it gives are right: the existing "Over 1,000 events are not read" entry is already in
  `docs/LIMITS.md` (line 1397, read this run), and an unreadable force-push time is read by every later run as well.
  G2-3 is about wording only: the sentence says the run "ignores the label as unreadable" on the no-finding path,
  where the plan's sweep path changes nothing in the report and logs no reason, and the retry clause covers only some
  failures. Rewording the sentence to say the label is kept (not removed) on both paths, and that a read fails "after
  any retry", fixes it.
- **G2-2 (new): short fractions.** The time parser rule and the test list leave open how a one- or two-digit fraction
  becomes milliseconds. GitHub's REST payloads usually carry no fraction, so the practical risk is small, but a
  wrong reading reorders two times and the planned tests would not catch it. One sentence (pad on the right to three
  digits) and one test case (`.5` → 500 ms, and `.5` later than `.10`) close it.
- **G2-1 is the scanner hit** on the commit trailer line, the same kind of hit as G1-1, which round 1 triaged
  `proceed` (a vendor no-reply address the SPEC's Constraints require).
- **Fit recognized on the other axes.** The plan names an error path for every new request (`removeStale()` catches
  every failure and logs one fixed line; the sweep path returns the report unchanged on every unreadable read). The
  request count stays bounded (one pull request read, at most 10 event pages, one removal), and the plan names its
  log lines. The docs cover every public change (LIMITS, action, output, safety, THREAT-MODEL D1/D5, SECURITY,
  CHANGELOG), and every AC maps to a test or a doc check. Trust: the removal names only the configured label, and
  every new log line is a fixed sentence. No further security or privacy concern beyond the round-1 dispositions
  (G1-9 stays as triaged). The round-1 `proceed` items (G1-2, G1-5 to G1-10) are not raised again.

ADVISORY VERDICT: 3 concerns raised (0 blocking-severity, 3 advisory: 1 important scanner hit, 2 minor) — for the human to weigh before /pharn-build. The two floor results in the header are this run's only grill guarantees; the concerns above are model judgment and gate nothing.
