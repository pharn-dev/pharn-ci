# GRILL — ti03-const-alias (round 2)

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
- id: G2-1
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti03-const-alias/PLAN.md:531"
  problem: "The bound-exactly-once rule is applied to each side on its own, so an edit that only adds or removes another binding of the alias name elsewhere in the file (a helper `function helper(d)` removed at head) makes the alias readable on one side and not the other. With the base voided and the head read, the base test `a` sits at path [a] with no skip and the head test at [all, a] under a skipped `describe`; Phase 1 pairs them by equal body hash, and the pair pass reports an `existing` block at line 3 for a skip that was already in the base. The reverse edit moves every test of the file under a new path in `report.testIntegrity.changes`. The Risks section names only the refused-base case, Step 9's LIMITS text does not name this one, and no fixture pins the chosen behavior: name it in Risks and LIMITS with a fixture, or ask the human whether a compared pair should read the alias only when both sides read it, which the SPEC's per-side rule does not allow as written."
  evidence: "When a JS/TS base is refused, the head still records its map, and the line pass reads added lines through it. The base reads literally, so an aliased skip that is only respelled can read as added: an extra finding, never a lost one."
- id: G2-2
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti03-const-alias/PLAN.md:83"
  problem: "`ts.isAssignmentOperator` exists at run time in typescript 5.9.3 but is not in its public `lib/typescript.d.ts` (checked this run), so a strict typecheck of `constAliases.ts` fails on it; the public way is a range test on `SyntaxKind.FirstAssignment` to `SyntaxKind.LastAssignment` (64 to 79) for the operator token."
  evidence: "the identifier left operand of any assignment operator (`ts.isAssignmentOperator`, compound ones included), the"
```
<!-- GRILL-FINDINGS:END -->

## Summary of concerns (advisory)

Round 2 grills the re-plan made from `PLAN.r1.md` and the eight round-1 findings, all triaged `replan` in
`grill-triage.r1.json`. I re-read the live code this run: `testLines.ts`, `blocks.ts`, `walk.ts`,
`indexTestFile.ts`, `runnerNames.ts`, `ti03Aliases.ts`, `ti03Pairs.ts`, `ti04.ts`, `testPairs.ts`, `ti01.ts`,
`check.ts` and `testMatch.ts` (its rule list). The plan describes today's code accurately.

**Round-1 findings, re-checked against the re-plan.**

- **G1-1.** Fixed. Alias names exclude every word the index tables read (`isIndexBlockWord`), and `blockCall` looks up
  its word tables before the map. The fixture `block-const-name-suite-kept` and the unit cases pin it.
- **G1-2.** Fixed. Candidates are capped at three members and 64 characters, and the plan gives the reason: every
  runner spelling the index knows fits.
- **G1-3.** Handled as the triage asked: a neutral root module, `jsTestNames.ts`. The plan leaves the layering choice
  to the supervisor in Risks, because the SPEC says the grammar is "imported from the line reader". That question is
  still open for the human.
- **G1-4 and G1-5.** Fixed. The fixtures `block-const-name-skipif-flipped`, `pass-const-name-skipif-respelled` and
  `warn-const-name-moved-skipif` fail without the `jsConstant` edit, and without the deleted file's map. I traced
  each one through `modifierState`, `siteOf` and the moved-file rule.
- **G1-6, G1-7 and G1-8.** Fixed. There is a new sentence in `docs/checks/test-integrity.md`, escaped names are
  refused in the index, and every `ts.` value is read inside a function, checked by `ac-bundle-size-lazy.test.ts`.

**New concerns.**

- **G2-1, the main one.** The SPEC's rule that the name is bound once is applied to each side separately. So a change
  that only adds or removes an unrelated binding of the same short name can make the alias readable on one side and
  not on the other.
  - I traced this case through `walkTestFile`, `testMatch.ts` Phase 1 and `detectTI03Pairs`. The head removes
    `function helper(d)` from a file whose base also holds `const d = describe.skip` and `d("all", …)`.
  - The result is a false `existing` block at the test's line, on a PR that added no skip.
  - It does not break the SPEC's "never remove a reading" constraint, but the plan does not name it. Its "extra
    finding" residual covers only a refused base.
  - Either LIMITS names it and a fixture pins it, or the human decides whether a compared pair should need both sides
    to read the alias. That would be a change to the SPEC.
- **G2-2, a build snag.** `ts.isAssignmentOperator` is missing from the public typings of the pinned TypeScript, so
  the typecheck fails. Use the public `SyntaxKind` range instead.

**Checked with no finding.**

- **Architecture and coupling.** The new root module fits the existing layering: `testIndex` still imports only root
  modules, and `signals` reads the index. Alias data flows out explicitly through `TouchedTests.jsAliases` and
  `IndexedDeletedFiles.jsAliases`, with no shared mutable state. `check.ts` builds `ti03AliasMaps` earlier, an order
  the plan states.
- **Performance.** The binding walk adds one linear pass, only for files with a candidate, and reuses the existing
  parse. The caps bound the per-line and per-call additions.
- **Trust (P2), security and privacy.** Alias names and spellings come from untrusted test text, but they stay inside
  `Map`s in core and never reach a signal, message or the report. The scanners are clean. THREAT-MODEL stays
  unchanged: the same text goes through the same parse.
- **Error handling.** A refused or unavailable side records no map, and the depth cap returns an empty map. Both give
  only misses, and LIMITS names them.
- **Tests and fixtures.** The planned test texts for AC-1 to AC-10 in `AC-TESTS.md` match the plan's Step 9
  substrings and fixture shapes. No directory-enumerating regression test covers TI03 or TI04 case directories,
  except the Python-only `-alias-` filter and the node-io Python parity test. The plan's names avoid both.
- **Documentation and comprehension.** LIMITS, `docs/checks/test-integrity.md`, CHANGELOG and the doc comments are
  declared. The rationale for the caps and the no-escape rule is written down.
- **Observability.** Nothing applies: this is a pure function with no production runtime of its own.

ADVISORY VERDICT: 2 concerns raised (0 blocking-severity, 2 advisory: 1 important, 1 minor), plus the open G1-3
layering question the plan itself leaves to the supervisor — for the human to weigh before /pharn-build. This is not a
statement that the plan is sound.
