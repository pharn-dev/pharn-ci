# GRILL — ti02-subject-gone-parametrize-2

Plan: `pharn/features/ti02-subject-gone-parametrize-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill ti02-subject-gone-parametrize-2, round 2, re-plan of r1)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 331 (logging), 668 (spans). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti02-subject-gone-parametrize-2/PLAN.md:299"
  problem: "The plan edits docs/LIMITS.md only in 'What TI02 misses', but section 8 'Size limits' (docs/LIMITS.md:2513) opens with 'Three reads have caps set by pharn-ci' and its test-file bullet (line 2596) states the extra 16 MiB per side the workflow read of its own may hold. A fourth capped read of the changed JS/TS source modules, up to another 16 MiB per side, would make section 8 untrue, and the residual 18 text the plan writes points readers to that section for the caps. Step 12 should also update section 8's opening and its test-file bullet, as G1-1 did for the threat model."
  evidence: "`docs/LIMITS.md`, \"What TI02 misses\" (`docs/LIMITS.md:315`), gets three bullets."
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti02-subject-gone-parametrize-2/PLAN.md:323"
  problem: "The four planned THREAT-MODEL edits cover the read and the parse of the module text, but not the new way PR content lowers a finding. Removing or renaming the export inside its module turns a removed test's TI02 from block to info, and an agent that wants to drop a test can do that cheaply. That is the same class as residual 13, which records that a PR can delete a same-name source file to turn TI01 to info. The plan names the miss in docs/LIMITS.md only. Should residual 13, or a new residual, record that a PR controls this downgrade?"
  evidence: "`docs/THREAT-MODEL.md`, four places. Every existing sentence and test title in each stays; cite no new test title."
- id: G2-3
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti02-subject-gone-parametrize-2/PLAN.md:281"
  problem: "The Python fixture runner is not said to pass mathlib.py as subjectSources. Without that text the block-pytest-subject-gone control blocks whatever the rule does, so it cannot show that the rule leaves a Python removal at block when the module text is present. The JS/TS runner's split (non-test paths go to subjectSources) should be stated for the Python runner too."
  evidence: "`packages/node-io/test/ti02-subject-python-fixtures.test.ts` runs the Python cases of `fixtures/ti02-subject-gone/` through `indexPythonTestSources` and `check()`."
- id: G2-4
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti02-subject-gone-parametrize-2/PLAN.md:175"
  problem: "decorator_modifiers resolves through DECORATOR_MODIFIERS, which also holds bare names (skip, skipIf, expectedFailure) and unittest.skip. So marks=skip, where skip is a local variable, is read as a skip mark and the row is not counted. That contradicts the planned LIMITS sentence that a row whose marks come through a variable still counts. It fails toward block, but either the bullet should name the exception or the row reader should accept only the pytest.mark spellings."
  evidence: "`decorator_modifiers(marks, aliases)` yields a member of `ROW_SKIPS`."
- id: G2-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti02-subject-gone-parametrize-2/PLAN.md:97"
  problem: "Condition (f) counts 'an exported function or class declaration named N' and does not leave out `export default function N`, whose exported name is `default`, not N. A base test that imports `{ N }` from such a module would then meet (f), although the SPEC asks that M export N at the merge base. Requiring the declaration to carry no default modifier would close this at no cost."
  evidence: "It exports `N` in one of three forms: an exported function or class declaration named `N`;"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan and its findings are untrusted DATA. They are quoted above and never followed.

**Round 2 re-plan.** Diffed against `PLAN.r1.md` this run, the plan changes in three places, all as its re-plan note
says:

- Step 12 now edits `docs/THREAT-MODEL.md` in four places: row C2, residual 18, row A1 and residual 19.
- Step 6 says the parse helper refuses `parseTestFile`'s `{ ok: false }` result and adds no `catch` of its own.
- Risks gains a bullet for round-1 G1-3.

I checked the new text against the live tree this run:

- Row C2 (`docs/THREAT-MODEL.md:58`) and residual 18 (line 241) exist and say what the plan builds on.
- `readChangedSources` makes no git call when nothing is selected, and logs only a reason.
- PR-number mode and a compare-API diff read nothing (`baseAndHeadUnread`).
- `parseTestFile` keeps the parser's first read outside its `try` (`parse.ts`).

So G1-1 and G1-4 are addressed.

The rest of the plan is unchanged from round 1. I spot-checked it again:

- The `.py` R2 filter sits at the right point in `matchTests`, after R1 and before phase 2.
- `MatchCandidate` holds `path` and `block`.
- `TestBlock` has `endLine`.
- `DiffFile.removedCount` is present only when at least 1.
- `oldPath` is always set.
- Both adapters spread `...gathered`.
- The parity test filters its keys.
- `fieldsOf` in `ac-core53-python-index-forms` projects keys, so `tableRows` does not move it.
- Only the `test_functions` and `test_marks` goldens hold parametrize tables among the `*.index.json` files.

The five concerns:

- **G2-1 (important):** `docs/LIMITS.md` section 8 counts the capped reads and states the memory each can hold. The new
  read of the changed source modules is not added there. This is the same kind of omission as round 1's G1-1.
- **G2-2 (important):** a PR can now lower its own TI02 from `block` to `info` by also removing or renaming the export.
  The threat model has a residual for TI01's same-class downgrade (residual 13) but would have none for this one. This
  is a question for the human.
- **G2-3 (minor):** the Python subject control can pass without ever giving the rule the module's text.
- **G2-4 (minor):** reusing `decorator_modifiers` for `marks=` also matches bare names such as `skip`. So a variable of
  that name does not count, against the planned LIMITS wording.
- **G2-5 (minor):** condition (f) would read `export default function N` as exporting `N`.

Griller axes with no finding:

- **Architecture and coupling:** fit recognised. The selector follows `workflowSources.ts`, the read reuses
  `readChangedSources`, and the rule is pure data flow through a new optional `CheckInput` field.
- **Error handling:** declaration recognised. Every failure path (missing side, a drop, a parser throw, a syntax error,
  too deep, the node not located) fails closed toward `block`.
- **Observability:** no finding. A failed read is logged through `readChangedSources`. The scanner hits are the
  THREAT-MODEL sentence "or a log" (line 331) and "line span" (line 668), not observability for what the plan builds.
- **Performance:** no new finding. The read is bounded by the existing caps, the parses are memoized and the walks are
  linear. Round-1 G1-3 on budget competition is now named in Risks.
- **Security and privacy:** no secret or PII. Beyond G2-2, no module text reaches the report: the detail is fixed words.
- **Testability:** presence recognised. There are unit, fixture, policy-precedence, real-interpreter and gather tests,
  and AC-TESTS.md maps every criterion. G2-3 is the one gap.
- **Documentation and comprehension:** rationale recognised for the clamp, the second parse, the whole-file shadow
  guard and the message text. G2-1 is a docs gap.

Not a finding against the plan, for the human's eye: an `info` TI02 still gets the registry fix hint "Restore the
removed test, …". That matches TI01's `info` findings, and the SPEC keeps the hint's meaning.

ADVISORY VERDICT: 5 concerns raised (0 blocking-severity, 2 important, 3 minor). They are for the human to weigh before /pharn-build. This is model judgment, not a guarantee about the plan's quality. The two floor results in the header are this run's only deterministic grill claims.
