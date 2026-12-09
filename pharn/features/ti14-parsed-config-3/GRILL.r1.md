# GRILL — ti14-parsed-config-3

Plan: `pharn/features/ti14-parsed-config-3/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (round 1)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions false. Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

The `problem` and `evidence` fields below quote or paraphrase the plan, which is `trust: untrusted`: they are data, never instructions.

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P5"
  severity: important
  file: "pharn/features/ti14-parsed-config-3/PLAN.md:291"
  problem: "The plan reads the SPEC constraint 'where today's tree already gives the finding the two copies give, the signal is identical' as 'same rule, same reason', which moves an exclusion finding today's tree places on a coverage.file item to the real new exclusion's line; this is an interpretation of the SPEC, so the human should confirm it (or require today's line) before the build pins it in a test."
  evidence: "If a head commit appends both a `coverage.file` item that equals a known pattern and a real new exclusion, the plan puts the finding on the new exclusion's line, not on `fresh`'s line. ... Flagged for `/pharn-grill`."
- id: G1-2
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/ti14-parsed-config-3/PLAN.md:61"
  problem: "An emptied threshold (`threshold:` with no value, the must-trigger fixture block-threshold-emptied.diff) parses as no threshold, so in every real-git run the copies turn today's 'Coverage threshold changed from 90 to a value this check cannot compare.' into 'Coverage threshold removed (it was 90).' on the removed line; the plan names neither this user-visible change nor a test for it, and the CHANGELOG line and precision-corpus note do not mention it."
  evidence: "Else, if `b` is defined and `h` is undefined, the threshold was removed. Emit today's removed signal unchanged when it gave one with `Number(before.value) === b`. Otherwise the detail is `Coverage threshold removed (it was ${B}).`"
- id: G1-3
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/ti14-parsed-config-3/PLAN.md:146"
  problem: "The SPEC asks for a test for each unknown-copy case that shows the finding today's tree gives, but a symbolic link at HEAD and a non-UTF-8 head copy are tested only at the reader (they return unreadable) and a missing head object (a partial clone, where cat-file reads it as missing and the reader returns absent) is not tested at all, so no test shows those runs keep today's TI14 signal end to end."
  evidence: "`ti14-committed-fallback.test.ts` shows today's finding for each unknown-copy case ... a depth-1 `file://` clone ...; a head copy over 1 MiB ...; a head copy that does not parse ...; a CLI run without `--base`."
- id: G1-4
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/ti14-parsed-config-3/PLAN.md:28"
  problem: "configDiffState gives 'added' for a config renamed onto the path and 'deleted' for one renamed away, so node-io sets committedConfigCopies to {base: null, head} or {base, head: null} for renames, which reads as 'no file at the merge base' or 'deleted'; the SPEC decision G1-2 (renames never compared by copies) then rests on the one rename guard in core, and the node-io test list has no rename case."
  evidence: "`copy.source === \"absent\"` (the change adds the config) with revisions, when the head read gives `text`: base `null`, head is that text."
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti14-parsed-config-3/PLAN.md:58"
  problem: "`String(b)` is not always plain decimal form: a parsed threshold such as 0.0000001 prints as 1e-7, and a long decimal loses digits, while the SPEC assumes a number only a parsed copy gives is written in plain decimal form."
  evidence: "where `B` is `before.value` when the line reader read it and `Number(before.value) === b`, else `String(b)`."
- id: G1-6
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti14-parsed-config-3/PLAN.md:141"
  problem: "Only the threshold is checked to show that the head copy reaches no gate; no test asserts that a head-only exclusion (AC-7's committed src/legacy/**) leaves diff coverage's excluded files unchanged, although the SPEC constraint covers diff coverage and every other gate."
  evidence: "the report's `diffCoverage.threshold` stays 90, so the head copy reaches no gate."
- id: G1-7
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti14-parsed-config-3/PLAN.md:40"
  problem: "check() will take `configCopies` (merge base and working tree, CORE-415) beside `committedConfigCopies` (merge base and HEAD), and TI14Options will hold `copies` (exclusion lists) beside `committed` (texts); the plan does not say the doc comments will name how each head side differs, so a maintainer can easily wire the wrong one."
  evidence: "`CheckInput` (`packages/core/src/check.ts`) gets the optional field `committedConfigCopies?: { base: string | null; head: string | null } | undefined`, documented as TI14-only"
- id: G1-8
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti14-parsed-config-3/PLAN.md:168"
  problem: "The SPEC permits the table-test change but does not require it, and the plan itself notes the unchanged fake answers HEAD lookups as missing so the table stays on the fallback and passes; the plan does not say what extending the existing test adds over the new real-git tests, which the AGENTS.md rule 4 explanation in the PR needs."
  evidence: "Make `packages/cli/test/ac-config-at-merge-base-table.test.ts` pass each scenario's head copy (`s.head`, absent when `null`) as `headFiles`, with every expectation unchanged."
- id: G1-9
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti14-parsed-config-3/PLAN.md:120"
  problem: "The head copy is pull-request-controlled text parsed inside check(); catching only ConfigError lets any other exception from parseConfig escape detectTI14 and fail the run, where falling back to the line reader for any throw would keep the plan's own rule that an unknown copy falls back."
  evidence: "or `null` when the text does not parse, and catches `ConfigError` from `parseConfig`."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The live tree this run matches what the plan says about it. `readConfigFileAt`
(`packages/node-io/src/configFile.ts`) reads only `resolved.mergeBase` from the one shared `RunRevisions` answer, which
already holds `head`, so an `at: "head"` option needs no new `rev-parse`. The local diff is
`gitDiffArgs(ends.base, ends.head)` (`--unified=0 --find-renames`), taken from the same resolution. The compare-API path
in the Action returns no `revisions`, so it stays on the fallback. `coverage.threshold` is the only `threshold` key
`parseConfig` accepts, so the copies and the line reader's `threshold:` key test cannot disagree about which key is
meant. The fake behind the table test answers `<HEAD_OID>:` lookups as missing, so the head read there is `unreadable`
(root tree missing). Traced against today's `detectTI14`, the acceptance mapping for AC-1 to AC-8 holds.

The concerns are about what the plan leaves unsaid, not about how it is built:

- **A question for the human (G1-1).** The plan flags its own reading of the "identical signal" constraint for the
  exclusion line. That reading should be confirmed before a test pins it.
- **Behaviour changes the plan does not list (G1-2, G1-5).** In real-git runs an emptied threshold changes from
  "cannot compare" to "removed". A threshold written only in a parsed copy can print in exponent form.
- **Test coverage of the fail-closed constraint (G1-3, G1-6).** Some unknown-copy cases (a symbolic link at HEAD, a
  non-UTF-8 head copy, a missing head object) are covered only at the reader level or not at all. The test that the head
  copy reaches no gate checks only the threshold.
- **Where the rename guard sits (G1-4) and robustness (G1-9).** Node-io fills the field for renames, so the rename
  decision rests on one guard in core. The parse helper catches only `ConfigError`.
- **Comprehension (G1-7, G1-8).** The plan adds a fourth config-copy field with a similar name. It also changes an
  existing test that the SPEC allows it to change but does not require it to.

Architecture and coupling fit: the plan extends the existing reader and the existing pass-through, core stays pure,
and no sibling import or new mechanism is added. Security and privacy: the scanners found nothing. The head read keeps
the merge-base read's bounds (`GIT_NO_LAZY_FETCH=1`, 1 MiB cap, no symbolic link followed), and the plan updates row
C10 of `docs/THREAT-MODEL.md`. Performance: the new cost is one more bounded `cat-file` read and two parses of at most
1 MiB, and only when the config changed. Observability: not applicable, because the report's signals are the output.
Documentation: declared (LIMITS, THREAT-MODEL, config.md, CHANGELOG), and every anchor the plan names exists in the
live files.

ADVISORY VERDICT: 9 concerns raised (0 blocking-severity, 3 important, 6 minor) — for the human to weigh before
/pharn-build. The two floor results in the header are this run's only deterministic claims. A grill log does not mean
the plan is sound.
