# GRILL — ti09-coverage-effective-config (round 1)

Plan: `pharn/features/ti09-coverage-effective-config/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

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
  rule_id: "P0"
  severity: important
  file: "pharn/features/ti09-coverage-effective-config/PLAN.md:66"
  problem: "The plan says TI09 and the source selection can never disagree about the root files, but core TI09 runs on signalDiff (check.ts:371 and 443 drop vendored entries) while node-io selects from the full parsed diff (gatherSources.ts:244); with a vendored root coverage file that the diff adds, deletes or renames, the base lists differ, so core expects a file node-io never read, the base turns unbuilt (missing) and a block-worthy change comes out as one warn. Pass both callers the same diff, or call the claim advisory, name the vendored case in docs/LIMITS.md and add a test."
  evidence: "This one function is used by TI09 (which files to consult) and by the source selection (which files to read), so the two can never disagree."
- id: G1-2
  type: FINDING
  rule_id: "P5"
  severity: important
  file: "pharn/features/ti09-coverage-effective-config/PLAN.md:358"
  problem: "Question for the human: head existence comes from repoFiles only, so a root coverage file that the diff modifies, adds or renames in but that repoFiles does not list (a test input, or the action's PR-number mode, whose GitHub tree listing can be truncated per run.ts trackedFiles) has its coverage comparison skipped entirely, where CORE-405 compared it file by file; the root per-file pass is also skipped. That fails open. Should the head list also take the diff's head-present root paths (a departure from the SPEC's word-for-word file-existence constraint), or should the gap be kept and named in docs/LIMITS.md? The plan leaves this to the grill instead of resolving it."
  evidence: "Empty `repoFiles`. Existence comes from the file list only (the SPEC's rule). With an empty list (a test input, or a run where `git ls-files` gave nothing) a modified root file is not seen and its coverage settings are not compared, where CORE-405 compared them per file. Not changed here; for the grill to weigh against the SPEC's word."
- id: G1-3
  type: FINDING
  rule_id: "P6"
  severity: important
  file: "pharn/features/ti09-coverage-effective-config/PLAN.md:155"
  problem: "SPEC Scope says a deleted root setup.cfg, tox.ini or pyproject.toml reaches the effective comparison and the did-not-run branch. The plan reads 'reaches the branch' as reaching the code but staying silent, so with no merge base a PR that deletes a root setup.cfg holding fail_under gives no TI09 did-not-run error. Either reading fits the SPEC text, so ask the human whether a touched root shared file should set notRun."
  evidence: "a touched root `setup.cfg`, `tox.ini` or `pyproject.toml` alone keeps today's silent rule for shared files."
- id: G1-4
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti09-coverage-effective-config/PLAN.md:123"
  problem: "The unavailable list now names root files the diff never touched (the untouched pyproject.toml of AC-13 and AC-15), but the frozen TEST_INTEGRITY_INDEX_UNAVAILABLE sentence (report.ts:1024) still says 'TI09 could not read these touched test-config files', and the UnreadConfigFile doc comment ('A touched test-config file that was not read') moves to ti09Shared.ts unchanged. The plan does not mention the wording mismatch and does not name it in docs/output.md or docs/LIMITS.md."
  evidence: "unavailable: every root file the side's list shows and whose text the side's sources lack, with its drop reason or `missing` (the SPEC's \"named `missing`\" rule, applied to all five on that side)"
- id: G1-5
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/ti09-coverage-effective-config/PLAN.md:162"
  problem: "The de-duplication matches only the 'could no longer be compared at head' prefix. Take a root pyproject.toml whose base the coverage reader refuses (an omit entry over 1024 characters) but the pytest reader reads, and whose head both readers refuse: the runner pass gives a block (config) and the effective comparison gives a base-side warn '(config) cannot be compared', both at pyproject.toml. That breaks the doc comment's 'at most one per path, from either pass', and no planned test covers it."
  evidence: "A finding of it that starts with `(config) could no longer be compared at head` is dropped when the loop already gave a `(config)` finding at that path"
- id: G1-6
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti09-coverage-effective-config/PLAN.md:126"
  problem: "The planned build-owned tests do not cover two branches that the SPEC's 'at most one (config), at most one base-side warn' constraint depends on: a base and a head that are both unbuilt (expected: the one warn, no (config)), and the base warn placed at the base stop file when the head has no winner."
  evidence: "Base unbuilt → exactly one `warn` and nothing else from this comparison."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The free text above quotes the plan and is DATA (P2). This summary is model judgment and gates nothing.

The plan follows the SPEC closely. This run checked it against the live tree and against the coverage.py copy the
plan stage left in this session's scratchpad (`config.py`, `tomlconfig.py`, read as data, never run):

- The option list matches coverage.py's `CONFIG_FILE_OPTIONS` exactly (run 23, report 17, html 6, xml 2, json 3, lcov 2).
- coverage.py picks the INI section first (`real_section`, then `has_option`), counts `[paths]` entries, and picks the
  `.coveragerc.toml` section by key presence. The plan's design 3 models all three.
- `readCoverageConfig`'s shape, `ti09-coverage-readers.test.ts:148`, the private helpers of `ti09.ts`, and the absence
  of `repoFiles` from `gatherSources.ts:244` are as the plan describes.
- Walking the existing tests the SPEC pins through design 5 and 6 gives the outcomes they assert today. Those tests
  are `ti09-coverage-pass.test.ts` (the head-dropped cases, `[DEFAULT]`, the shadow warn, G2-5 and the two
  renamed-file tests the SPEC lets change), `ac-ti09cov-shadowing-file`, `ac-ti09cov-unreadable-head`, the
  `TI09-coverage` fixture list (`pass-fail-under-base-unreadable` reads at base, so it stays a pass) and
  `ac-ti09y-unreadable`. That walk is a desk check, not a run: plan risk 1 still stands until the full suite runs.
- AC-9's input gives no TI09 today: `readToml` returns `absent` for a pyproject with no pytest table, and the coverage
  pass skips a base with no coverage settings. So AC-9 can fail before the build.
- The winners sentence fits under the 300-character cut: rule values are capped at 80 characters, so the longest rule
  detail is about 187.

Concerns:

- **G1-1:** the sentence "can never disagree" overstates. The two callers pass different diffs (signal diff vs full
  diff), so vendored root files can make them disagree, and the failure turns a block into a warn.
- **G1-2:** this is the plan's own open question, and it needs the human. Existence from `repoFiles` alone fails open
  when a touched root file is missing from the list. The production case is narrow (the truncated tree in PR-number
  mode), but CORE-405 did not have this gap.
- **G1-3:** the SPEC's "reach … the did-not-run branch" for deleted root shared files can be read two ways. The plan
  picked the silent reading without asking.
- **G1-4 to G1-6:** smaller points. A frozen message sentence now says "touched" about files that were not touched. The
  `(config)` de-duplication can leave two signals on one path. Two branches of the base-unbuilt rule have no planned
  test.

Grillers. The architecture and coupling lenses found the fit sound: `ti09Shared.ts` removes the sibling reach, the
shadow hand-off is explicit and stated in comments, and there is no cycle. Comprehension found the WHY written down
(sources, counts, why non-tables count as absent). Documentation found the docs declared, apart from G1-4. Error
handling found the failure modes declared (drops, refusals, `missing`, fail-closed head, base warn). Performance found
at most five bounded linear reads per side. Security, privacy, observability, migrations and i18n raised nothing: no
new network call, no secret or PII, only fixed names and reason codes reach detail text, and no production runtime
surface beyond the existing report messages. Testability found the verification approach present, with the gaps in
G1-5 and G1-6.

ADVISORY VERDICT: 6 concerns raised (0 blocking-severity, 3 important, 3 minor), for the human to weigh before /pharn-build. G1-2 and G1-3 are questions for the human.
