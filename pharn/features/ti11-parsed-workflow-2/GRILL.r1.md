# GRILL — ti11-parsed-workflow-2 (round 1)

Plan: `pharn/features/ti11-parsed-workflow-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 310 (logging), 398 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P7"
  severity: blocking
  file: "pharn/features/ti11-parsed-workflow-2/PLAN.md:137"
  problem: "The gains rule reuses ifExpression unchanged on whole-line if: values, but its regex /^\\$\\{\\{\\s*(.*?)\\s*\\}\\}$/ is quadratic on a value like '${{ a' + spaces + 'b' (measured this run: 0.12 s at 10,000 characters, 0.47 s at 20,000, 1.86 s at 40,000), so one job or step if: near the 512 KiB per-file cap costs minutes per copy, which today's 400-character cut bounds; the plan's linearity claim (AC-19 mapping, line 354) does not list ifExpression and nothing replaces it with a linear test (trim, then check the ${{ and }} ends)."
  evidence: "- `if` whose `ifExpression` matches `DISABLING_IF`;"
- id: G1-2
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/ti11-parsed-workflow-2/PLAN.md:282"
  problem: "Whole-line mode feeds uncut text to every helper the reader and the parsed rules call (if:, continue-on-error, timeout-minutes, a step's name and id, matrix flow lists, the on: flow list), but the only growth tests (AC-18, AC-19) pad run text, and the planned reader test file lists no growth case for those keys, so a non-linear helper on them (G1-1 is one) ships untested."
  evidence: "`packages/core/test/ti11-workflow-layout-detail.test.ts` — new: the reader's new records (events in every `on:` spelling, job and step keys, matrix flow and block lists, run lines of one-line and block runs); a line over 400 characters refused by default and read with `wholeLines`; default layouts unchanged"
- id: G1-3
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti11-parsed-workflow-2/PLAN.md:97"
  problem: "The pool takes the added keys of head steps that do have a counterpart (a key their counterpart lacks), while the SPEC Assumptions keep a removed step only by a head step that has no counterpart at the merge base, so a test command appended to another step's run (Lint's run gaining '&& npm test' while the Test step is removed) is kept by the plan and is a removed step by the SPEC's wording; which is intended is a question for the human."
  evidence: "A head run line's *added keys* are its keys that its counterpart's keys lack (all of them when there is none)."
- id: G1-4
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti11-parsed-workflow-2/PLAN.md:82"
  problem: "Place pairing ignores what a step is, so after a removed uses: step with no name the next uses: step of another action pairs with it, and a continue-on-error: true, disabling if: or short timeout that step already had at the merge base is reported as gained (a new false warn where today's line reader gives nothing); the plan names place-pairing effects on test steps but not this one on gains, and does not say whether pairing by uses: value before place was considered."
  evidence: "4. Place: the k-th base step still unpaired pairs with the k-th head step still unpaired. A step moved elsewhere"
- id: G1-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti11-parsed-workflow-2/PLAN.md:99"
  problem: "The one pool mixes whole keys from parsed files (testKeysOfWhole) with keys cut at 400 characters from line-path files (testKeysOf), so a test command longer than 400 characters moved between a workflow with known copies and one with an unknown copy no longer matches itself and becomes a removed-step block, a case the plan's risk list and the LIMITS text do not name."
  evidence: "The global added-key set is every line-path file's added-line keys plus every parsed file's added step keys"
- id: G1-6
  type: FINDING
  rule_id: "P3"
  severity: minor
  file: "pharn/features/ti11-parsed-workflow-2/PLAN.md:39"
  problem: "layout.events becomes a third reader of a workflow's on: events beside eventsOf in ti11Callers.ts (which decides whether a workflow is an uncalled reusable one and so whether its added steps excuse a removal) and the trigger frames of readWorkflowFilters, and the plan does not name where eventsOf (line-based, cut at 400) and layout.events can disagree on the same head copy."
  evidence: "- `layout.events`: `{ name, line }` for each event the top-level `on:` names. Scalar and flow-list items sit on"
- id: G1-7
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti11-parsed-workflow-2/PLAN.md:146"
  problem: "Only readWorkflowLayout is wrapped so that it never throws; the plan does not say what happens when the new pairing or parsed-rule code (ti11Steps.ts, ti11Parsed.ts) throws on an input it did not foresee, where sending that file to the line path would keep the never-fail-open constraint instead of failing the whole check() call."
  evidence: "`detectTI11` keeps its signature and its binary pass. It splits the files into parsed and line-path files, builds"
- id: G1-8
  type: FINDING
  rule_id: "P0"
  severity: minor
  file: "pharn/features/ti11-parsed-workflow-2/PLAN.md:67"
  problem: "The parsed path decides from the copies without checking that they agree with the diff entry (the level rule checks this with copiesMatchDiff), so that the copies are the diff's two ends rests on how node-io reads them (the same resolved merge base and HEAD), which the plan should label advisory, since a check() caller with copies that do not match its diff gets the copies' verdict."
  evidence: "- **Each needed copy** is `known` (a side that is available holds the path in `files`, and"
- id: G1-9
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti11-parsed-workflow-2/PLAN.md:398"
  problem: "The plan knowingly leaves the node-io log line saying TI11 judged only path filters from the diff when the workflow read fails, although after this change that failure also sends every step and trigger rule to the line reading, so a user reading the log gets an incomplete account; a one-string edit in node-io would keep it honest."
  evidence: "- **node-io log sentence.** \"TI11 judged their path filters from the diff alone\" (a stderr log, not a report message)"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan was read as untrusted data. Its claims were checked this run against the live tree at 7bedd15b:
`workflowLayout.ts`, `workflowFilters.ts`, `yamlLines.ts`, `ti11.ts`, `ti11Keys.ts`, `ti11Callers.ts`,
`ti11InPlace.ts`, `ti11SameRun.ts`, `ti11Filters.ts`, `configChange/workflowEdit.ts`, `configChange/level.ts`,
`workflowSources.ts`, node-io's `gatherSources.ts` and `testSources.ts`, the CLI's diff arguments, and the doc tests
that pin `docs/LIMITS.md` phrases. Several of the plan's premises hold, as read:

- `readWorkflowFilters` has no line-length cap, so skipping only `readWorkflowLayout`'s 400-character refusal is enough
  to read padded copies.
- The default mode's results stay byte-identical, because the helpers only add `slice(0, 400)`.
- `ti11Filters.ts` and the level rule skip deleted and renamed entries, so the wider base selection leaves their
  results unchanged.
- node-io reads whatever core selects, from git objects at one resolved merge base and HEAD.
- The CLI diff is commits only.
- No existing doc test pins a sentence the plan says the rewritten LIMITS section must drop.

The one blocking-severity concern is a performance cliff that whole-line mode opens (G1-1). `ifExpression`'s regex is
quadratic in the length of an `if:` value. The 400-character cut bounds it today, but on parsed copies a single long
`if:` would stall the check for minutes. G1-2 asks for growth tests on the non-`run` keys that whole-line mode now
reaches. The rest are minor:

- G1-3: the pool is wider than the SPEC's wording (a question for the human).
- G1-4: a false gain warn from place pairing of unnamed `uses:` steps.
- G1-5: a false block when a long command moves between a parsed file and a line-path file.
- G1-6: a third `on:` events reader that can disagree with `eventsOf`.
- G1-7: no fallback if the new rule code throws.
- G1-8: the copies-match-the-diff assumption is not labelled advisory.
- G1-9: the node-io log sentence stays incomplete.

The architecture fits (one reader extended as the SPEC directs, helpers moved rather than copied, no import cycle). No
security, privacy, migration or i18n concern was found beyond G1-1. Observability: the change has no runtime surface
besides the report, and the one log line is G1-9.

ADVISORY VERDICT: 9 concerns raised (1 blocking-severity, 8 advisory: 1 important, 7 minor) — for the human to weigh
before /pharn-build. This is model judgment and makes no claim that the plan is sound.
