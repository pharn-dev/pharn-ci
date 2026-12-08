# GRILL — accept-label-stale-after-push (round 3)

Plan `pharn/features/accept-label-stale-after-push/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full · round: 3 (re-plan from r2; `grill-round.mjs current` → `{"round":3,"archived":2,"replan_from":"r2"}`)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

```yaml
- type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:211"
  problem: "a PII-shaped pattern appears in the plan (scan-plan-pii, privacy griller's deterministic half)"
  evidence: "scan-plan-pii matched kind email-literal on line 211"
```

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 42 (logging), 151 (logging), 309 (logging), 353 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:211"
  problem: "a PII-shaped pattern appears in the plan (scan-plan-pii, privacy griller's deterministic half)"
  evidence: "scan-plan-pii matched kind email-literal on line 211"
- id: G3-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/accept-label-stale-after-push/PLAN.md:308"
  problem: "The reworded LIMITS sentence says only a push run with a block finding reports the label as unreadable, but the block path is acceptLabelApplies, which also runs on a block-mode report whose only trigger is one of the two liftable unreadable errors (TEST_INTEGRITY_INDEX_UNAVAILABLE, TEST_INTEGRITY_TEXT_TRUNCATED) that the Accept label section of docs/action.md already names next to a block finding; the sentence would understate when the report says it."
  evidence: "this holds whether or not the push run has a block finding, and only a push run with a block finding also says in its report that the label was ignored as unreadable."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

This round re-checked the two round-2 findings triaged `replan` and interrogated the plan again on every axis.

- **G2-2 (short fractions), addressed.** Core step 1 now says the fraction digits are a decimal fraction of a second,
  padded on the right to three digits and then cut, with worked values (`.5` → 500 ms, `.05` → 50 ms, `.10` → 100 ms,
  `.123999` → 123 ms), and says why the other reading can fail open. The `iso-instant.test.ts` list pins it
  (`.5` is 500 ms after the whole second and later than `.10`). A build that reads the digits as whole milliseconds
  now fails a planned test.
- **G2-3 (the LIMITS sentence), addressed in substance.** The sentence now says the label is not removed on either
  path, that only the block path reports it, and that a read fails "whether or not the Action retried it"; it also
  forbids the two claims round 2 flagged. Checked this run against `packages/action/src/request-policy.ts` as
  described in the plan's live-state list. G3-2 is a smaller wording point in the same sentence: the block path
  (`acceptLabelApplies`, read this run at `packages/core/src/acceptLabel.ts:168`) also runs on a block-mode report
  whose only trigger is a liftable unreadable error, which `docs/action.md` line 59 already names next to a block
  finding ("with at least one block finding, or one of those two errors"). Writing "a block finding, or one of the
  two errors the Accept label section names" in that sentence, and in the "When it is looked at" addition (plan line
  319), keeps the docs consistent. It changes no code and no test.
- **G3-1 is the scanner hit** on the commit trailer line (the plan grew, so it is now line 211), the same hit as G1-1
  and G2-1, both triaged `proceed` (a vendor no-reply address the SPEC's Constraints require).
- **Live claims re-checked this run.** `registry.ts` still holds the private `daysFromCivil` (line 60), `ISO_TIME`
  and the exported `parseIsoTime`, as the plan says. No existing test pins the doc text the plan rewrites ("a later
  push keeps the label", "The label stays after a later push", "Not tied to a commit"): searched `packages/*/test`.
  No test lists the files of `fixtures/accept-label/`, so the three new fixtures break no directory-shape pin.
  `report.testIntegrity` is a required field, so the sweep path's `labelled.testIntegrity.mode` read is type-safe.
- **Fit recognized on the other axes (no finding).** Architecture and coupling: the strict parser lives in its own
  core module, shares only the pure calendar arithmetic, and the Action reaches core through its public functions;
  no shared mutable state. Error handling: every new read and the removal have a named failure path (the sweep
  returns the report unchanged; `removeStale()` catches every failure with one fixed line). Performance: at most one
  pull request read, ten event pages and one removal per run. Security and privacy: the removal names only the
  configured label; every new log line is a fixed sentence; no payload or API text reaches a message. Testability:
  every AC maps to a planned test or doc check. Observability: the two new info lines name the outcome of the one
  write. Comprehension: the two non-obvious choices (a separate strict parser; `>=` for the same second) carry their
  reasons. One stylistic note, not a finding: the new `events-reviewer-noon.json` is `events-human.json` with the
  sign-off moved from 10:00 to 12:00 (the time the SPEC's criteria use); the build may say so in the fixture's test.
- The round-1 and round-2 `proceed` items (G1-2, G1-5 to G1-10, G2-1) are not raised again.

ADVISORY VERDICT: 2 concerns raised (0 blocking-severity, 2 advisory: 1 important scanner hit, 1 minor) — for the human to weigh before /pharn-build. The two floor results in the header are this run's only grill guarantees; the concerns above are model judgment and gate nothing.
