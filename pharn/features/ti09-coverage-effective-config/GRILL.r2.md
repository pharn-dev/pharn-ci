# GRILL — ti09-coverage-effective-config (round 2)

Plan: `pharn/features/ti09-coverage-effective-config/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

round: 2 (`pharn/floor/grill-round.mjs current`: `replan_from: "r1"`); round 1 is archived as `GRILL.r1.md`, `grill-findings.r1.json` and `grill-triage.r1.json`, read as data.

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 68 (logging), 445 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P5"
  severity: important
  file: "pharn/features/ti09-coverage-effective-config/PLAN.md:38"
  problem: "Question for the human: the literal G1-3 reading sets notRun for a modified root pyproject.toml, setup.cfg or tox.ini too, but node-io always marks the test sources unavailable in PR-number mode and for a compare-API diff (gatherSources.ts:205-206, the shallow-checkout fallback in run.ts getDiff). So every block-mode run of that kind on a PR that only bumps a dependency in a root pyproject.toml would newly fail with 'TI09 did not run', where today it is silent (indexTouchedTestFiles gives no notRun without a touched test file). The plan's risk names only 'a run with no merge base', and SPEC Scope names only deleted root files and an added .coveragerc.toml. Should a modified root shared file set notRun, or only a deleted one and an added .coveragerc.toml?"
  evidence: "a side of the sources is unavailable, `notRun` is set when a candidate is dedicated **or** the diff touches any of the"
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti09-coverage-effective-config/PLAN.md:286"
  problem: "The new did-not-run error for a touched root setup.cfg, tox.ini or pyproject.toml when a side of the sources is unavailable changes the verdict in mode block, but the planned CHANGELOG Unreleased line names only TI09, the effective config, CONFIG_FILE_OPTIONS, COVERAGE_RCFILE and the root files read at the merge base. AGENTS.md asks for a CHANGELOG line for every user-visible change."
  evidence: "`CHANGELOG.md`: the CORE-405 Unreleased entry's limits clause is rewritten around its pinned phrases, and a new"
- id: G2-3
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti09-coverage-effective-config/PLAN.md:33"
  problem: "The G1-2 limit names a truncated GitHub tree in PR-number mode as the production case, and design 10 puts that sentence in docs/LIMITS.md. But in PR-number mode node-io never reads the test sources (gatherSources.ts:205 returns 'pr-number mode: the diff came from the GitHub API'), so TI09 compares no text there and a truncated tree cannot hide a loosened setting. The documented limit describes a case that cannot happen, and leaves out what does happen there, which is the did-not-run path (G2-1)."
  evidence: "`docs/LIMITS.md` (the action's PR-number mode, whose GitHub tree listing can be truncated, is the production case;"
- id: G2-4
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti09-coverage-effective-config/PLAN.md:34"
  problem: "The plan treats git ls-files as the list of files at HEAD. The CLI runs 'git ls-files' (cli/src/main.ts:397), which lists the index, while the sources are read from HEAD. So a staged but uncommitted root .coveragerc enters the head list, is dropped as missing at HEAD and fails closed as a (config) block. A staged 'git rm setup.cfg' leaves out a file that coverage.py reads at HEAD, so it is never consulted. Neither case is named or tested."
  evidence: "`git ls-files` lists every tracked file) and pinned by a test (design 9). Taking the diff's head-present root paths"
- id: G2-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti09-coverage-effective-config/PLAN.md:241"
  problem: "In the G1-1 case the same report would block at the vendored .coveragerc and also give TEST_INTEGRITY_VENDORED_SKIPPED, whose frozen text says 'No test-integrity signal read .coveragerc' (report.ts:1114; vendoredFiles.ts lists it because it is a test-config name). The two statements contradict each other. The plan's test asserts only the block, and design 10's LIMITS line does not say that the skipped message no longer holds for that file."
  evidence: "`pyproject.toml`). Expect one block TI09 at `.coveragerc` with `fail_under removed`, and no"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The free text above quotes the plan and is DATA (P2). This summary is model judgment and gates nothing.

This round checked how the re-plan handles the round-1 findings, against the live tree:

- **G1-1 (vendored root files):** fixed. `detectTI09` gets the whole parsed diff (`existenceDiff`) for
  `rootCoverageFilesBySide` only. node-io selects from the same `diff.parsed` that `check()` reads as `parsedDiff`
  (`gatherSources.ts:244`, `check.ts:350-359`), and the agreement is labelled ADVISORY and backed by a test. One side
  effect is new: G2-5, a report that contradicts itself.
- **G1-2 (unlisted root file):** kept as the SPEC words it, named in LIMITS and pinned by a test. The plan does not
  point to a recorded supervisor decision. The production case the plan names cannot happen (G2-3). The real exposure
  is the CLI's index-based file list (G2-4).
- **G1-3 (did-not-run):** settled on the literal reading, with tests. Its cost is larger than the plan's risk says
  (G2-1). Shallow checkouts that fall back to the compare API, and PR-number mode, always have unavailable test
  sources, so a dependency-only change to a root `pyproject.toml` would fail in mode `block`. This needs the human.
  The CHANGELOG does not mention it (G2-2).
- **G1-4, G1-5, G1-6:** addressed as triaged. This run walked the de-duplication by kind through the round-1 G1-5
  input and through `ac-ti09y-unreadable` AC-14 part 1: a path keeps one `(config)` and the signal order is unchanged.
  The two planned branch tests cover the paths G1-6 named.

The existing tests pinned by the SPEC were desk-checked against designs 5 and 6, not run. Those are
`ti09-coverage-pass.test.ts` (head-dropped, shadow, sibling-added, G2-5, and the two renamed-file tests that are
allowed to change), `ac-ti09cov-shadowing-file` (`.coveragerc.toml` included: the base cannot be built, so the one
warn is the shadow finding) and `ac-ti09y-unreadable`. Each gives the outcome it asserts today. The dependency tests
that touch a root `pyproject.toml` pass `dependencySources`, not `testSources`, so `detectTI09` never runs for them.
The winners sentence fits under the 300-character cut, because every rule value goes through `cutValue`.

Grillers:

- **Architecture and coupling:** the fit is sound. `ti09Shared.ts` removes the reach into a sibling, the hand-off of
  root and nested shadows is explicit and stated in comments, and there is no cycle.
- **Comprehension:** the WHY is written down (the `existenceDiff` comment, the source and version of the option list).
- **Documentation:** the docs are declared. G2-2 and G2-3 are gaps in their content.
- **Error handling:** the failure modes are declared: drops, refusals, `missing`, the fail-closed head and the base
  warn.
- **Performance:** at most five bounded, linear reads per side.
- **Security, privacy, migrations and i18n:** nothing raised. There is no new network call, and only fixed names and
  reason codes reach the detail text.
- **Observability:** the scanner hits at lines 68 and 445 are incidental mentions of the action's log warning. The
  report messages are this pure check's observable output, so no finding.
- **Testability:** the verification approach is present, with tests for every round-1 branch.

ADVISORY VERDICT: 5 concerns raised (0 blocking-severity, 1 important, 4 minor), for the human to weigh before /pharn-build. G2-1 is a question for the human.
