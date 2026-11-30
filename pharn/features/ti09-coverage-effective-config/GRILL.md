# GRILL — ti09-coverage-effective-config (round 3)

Plan: `pharn/features/ti09-coverage-effective-config/PLAN.md` · chain: GREEN (verified by
pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

Round: 3 (`grill-round.mjs current`: `round: 3`, `archived: 2`, `replan_from: "r2"`).

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 93 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti09-coverage-effective-config/PLAN.md:362"
  problem: "Question for the human: design 5 makes a read root .coveragerc.toml the winner because coverage.py 7.18.1a0 (read from main, unreleased) treats it as its own file. A project whose coverage.py does not read .coveragerc.toml (the existing docs/LIMITS.md line 794 shows TI09 treated it as unread until now) still reads pyproject.toml, setup.cfg or tox.ini. So a PR that adds a .coveragerc.toml copying the current settings and, in the same change, lowers fail_under or widens omit in pyproject.toml gets no finding: TI09 picks an earlier winner than that coverage.py does. That contradicts the SPEC Intent line 'TI09 must never pick an earlier winner than coverage.py does' for every version but the modelled one. Design 10's version line names 7.18.1a0.dev1 and the unpinned commit, but not this miss. Should docs/LIMITS.md name it, as a miss and not only as 'a different coverage.py can read a file differently'?"
  evidence: "\"Used\" is coverage.py 7.18.1a0's `CONFIG_FILE_OPTIONS` plus `[paths]`, read as `7.18.1a0.dev1` from coveragepy"
- id: G3-2
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/ti09-coverage-effective-config/PLAN.md:119"
  problem: "The rootCoverageNotRunTrigger predicate requires an oldPath that 'differs from its path', but for a deleted entry the parser sets path to oldPath (diff/unified.ts:208-209 and 353-357). Read literally, a deleted root file never triggers, and AC-12's first case and design 9's deleted setup.cfg case would fail. The clause is also redundant for a rename, whose oldPath always differs. The predicate should be stated per status: a deleted entry whose path is a root file, a renamed entry whose oldPath is a root file, or an added or renamed entry whose path is .coveragerc.toml."
  evidence: "`oldPath` that is a root coverage file and differs from its `path`, or is `added` or `renamed` with the `path`"
- id: G3-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti09-coverage-effective-config/PLAN.md:369"
  problem: "The planned docs/LIMITS.md line says a root file that is staged but not committed always gives one warn that the settings cannot be compared. Under design 5 that is true only when the file comes before (or is) the base side's winner in coverage.py's order. When an earlier committed root file wins on both sides, for example a committed .coveragerc with a staged pyproject.toml, both sides are built, and the staged file is only named missing in TEST_INTEGRITY_INDEX_UNAVAILABLE. The doc line should say the warn depends on the file's place in the order."
  evidence: "A root file staged but not committed is read as `missing` on both"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory; the PLAN and its free text are untrusted data)

Round 3 addresses the five round-2 findings, and they hold up against the live tree this run:

- The did-not-run trigger is narrowed (G2-1). `gatherSources.ts` `baseAndHeadUnread` does mark the sources unavailable
  in PR-number mode and for a compare-API diff.
- The CHANGELOG names the new error (G2-2).
- The PR-number-mode limit text is corrected (G2-3).
- The index-versus-HEAD file list is named and tested (G2-4). `cli/src/main.ts` runs `git ls-files -- :/`, and
  `planTestSourceReads` drops an absent object as `missing`.
- The vendored skipped message is asserted as it is (G2-5). `report.ts` `vendoredSkippedText` is unchanged.

Checks done this run:

- **Pinned tests.** Every pinned existing test this run traced keeps its outcome under design 5 and 6:
  `ac-ti09cov-shadowing-file.test.ts` (an empty base, so the base side is unbuilt and the shadow wording is kept),
  the head-dropped, reading and shadow tests of `ti09-coverage-pass.test.ts`, the five-config case of
  `ac-ti09y-unreadable.test.ts` (the effective `head-lost` at `pyproject.toml` is de-duplicated against the runner's
  `(config)`), and the single-file `TI09-coverage` fixtures (one root file, so the winner is the same and the text is
  CORE-405's).
- **node-io and action tests.** No existing node-io, cli or action test mocks `cat-file` for a root coverage.py file.
  The only gather test that names one, `ac-ti09cov-gather.test.ts`, touches a nested `.coveragerc` only.
- **Evasion.** The base-unbuilt precedence cannot be forced by the PR author. The base side is the merge base, and in
  the action `repoFiles` and the diff both come from the same HEAD, so a root file absent at base can only come from
  the merge base itself. The local CLI's staged-file case is the exception, and the plan names it.

The concerns:

- **G3-1 (important, a question).** The winner rule is right for the modelled coverage.py, 7.18.1a0 from `main`. A
  project on a coverage.py that does not read `.coveragerc.toml` can have its `pyproject.toml`, `setup.cfg` or
  `tox.ini` gate loosened behind an added `.coveragerc.toml` that copies the current settings, with no finding.
  Versions other than 7.18.1a0 are out of scope in the SPEC, so this is a request to name the miss in
  `docs/LIMITS.md`, not to change the design. The human decides.
- **G3-2 (minor).** As written, the predicate for the new did-not-run trigger excludes deleted entries, because the
  parser gives a deleted entry the same path and oldPath. The planned tests would catch this at build. The predicate
  should be stated per status.
- **G3-3 (minor).** The planned limit text for a staged but uncommitted root file promises a warn in every case. The
  warn only appears when the file sits on the scan path, at or before the base side's winner.

Griller axes run inline (each finding or none is advisory, never a claim that the plan is sound on that axis):

- architecture and coupling: `ti09Shared.ts` breaks the cycle, and the data flow is explicit. No sibling reference
  was found.
- comprehension and documentation: the option list cites its source and version, and the docs are declared (G3-1
  aside).
- error-handling: the plan declares fail-closed and base-warn paths.
- observability: a pure check, so no production runtime signal is needed.
- performance: at most five bounded linear reads per side.
- privacy and security: the scanners are clean. The untrusted config text keeps the existing caps and linear readers,
  and THREAT-MODEL A11 is updated.
- testability: the AC mapping and build-owned tests are present.

ADVISORY VERDICT: 3 concerns raised (0 blocking-severity, 1 important, 2 minor) — for the human to weigh before
/pharn-build. The two floor results in the header are this run's only deterministic grill claims.
