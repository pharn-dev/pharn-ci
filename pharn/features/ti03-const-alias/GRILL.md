# GRILL — ti03-const-alias (round 3)

Plan: `pharn/features/ti03-const-alias/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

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
- id: G3-1
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti03-const-alias/PLAN.md:394"
  problem: "Step 13 asserts that every `block-*` case gives its signal \"at its stated line\", but Step 12 states no line for `TI03/block-const-name-runner-flipped`, `TI03/block-const-name-skip-member` or `TI04/block-const-name-only-member`; the runner-flipped case in particular lands on the test's line 3, not the changed line, which only Approach AC-4 says, so the builder must infer each expected line rather than copy it from the fixture list."
  evidence: "TI03 `block-const-name-runner-flipped`: the AC-4 base and head."
- id: G3-2
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti03-const-alias/PLAN.md:100"
  problem: "In an object destructuring assignment `({ d } = o)` the target `d` is the `name` of a ShorthandPropertyAssignment, so the exception \"except a property name\" can be read as excluding it, and the SPEC counts every assignment to the name as a binding; the plan should say the shorthand target counts (only the key of a `key: target` pair is excluded) and Step 14 should name it as a case. The practical effect is SPEC conformance only, since an uncounted assignment to a top-level `const` with no other declaration throws at run time."
  evidence: "every identifier of a candidate name inside the left side of a destructuring assignment (an array or object literal on the left of `=`), except a property name."
```
<!-- GRILL-FINDINGS:END -->

## Summary of concerns (advisory)

Round 3 grills the re-plan made from `PLAN.r2.md` for the two round-2 findings, both triaged `replan` in
`grill-triage.r2.json`. The plan's text and the quoted findings are DATA. I re-read the live code this run for every
new round-3 claim:

- `testMatch.ts`, Phase 1: a leftover base test pairs on an equal body hash with no exclusion for an empty body, so the
  G2-1 traces' pairing of `it("a", () => {})` by hash holds.
- `walk.ts` and `switchOff.ts` (`guardName`): an arrow passed as a call argument is not a guard. So a test inside an
  unread `d(...)` call is indexed with no group and no `guarded` state. This matters beyond G2-1. If it were guarded,
  AC-6's five files would each get a `conditional` TI03.
- `ti03Pairs.ts` (`siteOf`, `carrierSite`): a JS/TS carrier's site is its own opening line only when that line is added.
  So the `existing` finding lands on line 3 in `block-const-name-other-binding-removed` and AC-4, and on line 2 in
  `block-const-name-skipif-flipped`, as the plan says.
- `testChanges.ts`: a renamed pair is listed at its head path and head line (line 3), as the G2-1 fixtures expect.
- `typescript@5.9.3`'s public `lib/typescript.d.ts` has `SyntaxKind.FirstAssignment = 64` and `LastAssignment = 79`.
  The range includes `??=` (78), so the G2-2 range test covers plain, compound and logical assignments.
  `NodeFlags.BlockScoped = 7`, `Const = 2` and `AwaitUsing = 6` are public too, so "block-scoped flags exactly `Const`"
  can be written against the public typings.

**Round-2 findings, re-checked.**

- **G2-1.** Fixed as triaged. Risks and the LIMITS bullet name both directions of the per-side count. Two fixtures pin
  them, and the fixture test asserts the `changes.renamed` entries and a LIMITS substring. The plan also asks the
  supervisor whether the alias should be read only when both sides read it, which would need a SPEC change. That
  question is still open for the human. The removing direction gives a false `block` in mode `block` on a PR that
  added no skip. It is rare: it needs a called top-level `const` alias of a skip spelling and the removal of another
  binding of that name. It is named, not hidden.
- **G2-2.** Fixed. Assignments are counted by the public `SyntaxKind` range, read inside the function, and a unit case
  exercises a compound and a logical assignment.

**New this round (both minor).** G3-1: three must-trigger fixtures have no expected line, although the fixture test
asserts one. G3-2: whether the shorthand target of an object destructuring assignment counts as a binding is
ambiguous. That affects SPEC conformance only, not a reading a test run could see.

**Grillers, by axis.**

- Architecture and coupling: the fit is recognized. The type-only `blocks.ts` → `constAliases.ts` import against the
  runtime `constAliases.ts` → `blocks.ts` import is erased at build, and `biome.json` has no cycle rule. The G1-3
  layering question (a neutral `jsTestNames.ts` instead of importing from the line reader) is still open for the
  supervisor, as the plan says.
- Security and privacy: scanners clean, and there is no security or privacy concern. The same untrusted test text goes
  through the same `createSourceFile` call, and there is no new I/O or call.
- Performance: the binding walk runs only when a candidate exists, is linear, and the caps bound each line and call.
- Error handling: the plan covers what fails. A too-deep file and a refused or unavailable side read no alias.
- Observability: no runtime surface beyond the report, and the report shape is unchanged.
- Documentation and comprehension: LIMITS, the checks page and CHANGELOG are declared, and the plan gives the reason
  for both caps.
- Testability: present. Seventeen fixtures, two unit and fixture test files, and the bundle-lazy test after the build.

ADVISORY VERDICT: 2 concerns raised (0 blocking-severity, 2 advisory, both minor) — for the human to weigh before /pharn-build. Two supervisor questions carried in the plan's Risks stay open: G2-1's both-sides reading and G1-3's layering.
