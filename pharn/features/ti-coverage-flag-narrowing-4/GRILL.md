# GRILL — ti-coverage-flag-narrowing-4

Plan: `pharn/features/ti-coverage-flag-narrowing-4/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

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
- id: G1-1
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti-coverage-flag-narrowing-4/PLAN.md:440"
  problem: "The kept forms let PR-controlled flag text excuse a removed TI11 step that blocks today (a removed include or a bare --cov where the config names a narrower scope still passes), which is a new excuse route that docs/THREAT-MODEL.md residual 14 does not list; AGENTS.md asks a change that adds parsing of untrusted input to update THREAT-MODEL in the same PR, and the SPEC's non-goal says it does not. Question for the human: keep the non-goal, or add one sentence to residual 14 (and 16 for TI10)?"
  evidence: "`docs/THREAT-MODEL.md` — SPEC non-goal: the existing splitters are reused and no new parser of untrusted input is added"
- id: G1-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti-coverage-flag-narrowing-4/PLAN.md:285"
  problem: "The docs step leaves out the repository's copy of the pharn-ci-explain skill (.agents/skills/pharn-ci-explain/references/codes.md), whose TEST_INTEGRITY_TI11 entry lists only a removed test command or trigger as a block and whose TI10 entry lists the weakening kinds, so after the build it no longer describes the narrowed-scope block; the SPEC does not scope it, so this is a question for the human: a follow-up in pharn-dev/skills, or out of scope?"
  evidence: "### 10. Docs"
- id: G1-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti-coverage-flag-narrowing-4/PLAN.md:181"
  problem: "The plan sets a new bound of 16 readings on the TI10 diff-line fallback but gives no reason for the number (for example that it matches MAX_FLAG_CANDIDATES and MAX_POSITIONALS, and that one package.json key only has several removed lines in an unusual diff), so the next maintainer cannot tell what would justify changing it; the docblock step should say why."
  evidence: "Add `const MAX_COVERAGE_READINGS = 16`."
- id: G1-4
  type: FINDING
  rule_id: "P3"
  severity: minor
  file: "pharn/features/ti-coverage-flag-narrowing-4/PLAN.md:156"
  problem: "The plan does not name the unquote helper TI10's reader uses: core already has yamlLines.ts unquote (which also trims white space inside the quotes, so a quoted value with a space at its edge would turn plain) and the quote step of normalisePositional, so the build may add a third helper or reuse one with different text semantics; the plan should name one."
  evidence: "`v = unquote(cw.value)`, where `unquote` removes one pair of matching `'` or `\"` around the value."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The plan was read against today's tree (`ti10.ts`, `ti11.ts`, `ti11Keys.ts`, `scriptPositionals.ts`,
`yamlLines.ts`, the three digest tests, every test that lists the TI10 and TI11 fixture folders, `docs/LIMITS.md`,
`docs/THREAT-MODEL.md`, `CHANGELOG.md`). Every criterion was traced through the planned rules by hand. Each pair of
AC-3 to AC-9 and AC-11 to AC-14 lands on the side its criterion asks for, given `keptBy` as it stands, `keyOf`'s
handling of launchers and of the package manager's `--`, and the positional reader's `--cov` branch. The plan's own
claims hold where they were checked: the three digest exclusion sets exist under the names it gives, the CHANGELOG
already has `### Changed` under Unreleased, the coverage fixture tracks only `src/app.ts`, and the other tests that
list the folders read only named cases or case directories. By construction TI11 classifies only a key that today's
`keptBy` loses, and the named-files warn is gated more tightly, so an edit that gives no TI11 signal today still gives
none. TI10's new kind only adds findings.

What remains for the human:

- **G1-1 (important, P2).** The kept forms are the first place where PR-controlled text excuses a TI11 removal that
  blocks today, beyond a matching key. The SPEC's non-goal leaves `docs/THREAT-MODEL.md` alone, while AGENTS.md asks
  for an update when parsing of untrusted input is added. This is a decision, not a plan defect: keep the non-goal, or
  re-spec with one sentence in residual 14.
- **G1-2 to G1-4 (minor).** A skill copy that goes stale (outside the SPEC's scope), a bound with no stated reason,
  and an unnamed unquote helper whose choice changes value text.
- Already in the plan's Risks and not repeated as findings: the `TEST_INTEGRITY_TI11` message and the TI10 hint in
  `registry.ts` do not mention a narrowed coverage scope, and a kept step that runs named test files gets the false
  `warn` where today it gets a block. A file can now give both a removed-step block and a narrowed-scope block, which
  follows from the SPEC's per-file rule.

Griller notes, where no finding was raised. Architecture and coupling: the new modules are reached as the existing
signals reach `scriptPositionals.ts`, through immutable data and no shared mutable state, so the fit was recognized
apart from G1-4. Testability: AC-TESTS.md maps all eighteen criteria, so presence was recognized. Error handling:
every uncertain reading falls back to today's rule or to the reporting side, so the declaration was recognized.
Performance: both readers are linear and both comparisons have a stated bound, with growth criteria. Observability:
this is a pure library with no runtime operation, so none is needed. Security and privacy: the scanners found
nothing, and the only security concern is G1-1. Documentation: covered in step 10, apart from G1-2. Comprehension:
the design choices carry their reasons, apart from G1-3.

ADVISORY VERDICT: 4 concerns raised (0 blocking-severity, 4 advisory: 1 important, 3 minor) — for the human to weigh before /pharn-build
