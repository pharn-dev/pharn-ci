# GRILL — ti11-changed-in-place (round 2)

Plan: `pharn/features/ti11-changed-in-place/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 180 (logging), 185 (instrumentation), 414 (logging), 415 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti11-changed-in-place/PLAN.md:64"
  problem: "Bare `pnpm <x>` and `yarn <x>` run a package.json script named `<x>` before a binary of that name, so stripping them as launchers lets `npm test` replaced in place by `pnpm vitest run`, plus a PR-added script `vitest: echo ok` (a name TI10 does not watch), be excused where it blocks today (keyOf gives `run test` against `vitest run`); the plan already holds the head script table but neither refuses this form when the table is missing or holds a script named after the runner, nor names it in the G1-3 docs residuals."
  evidence: "The JS launchers are `npx`, `bunx`, `yarn`, `pnpm`, `pnpm exec`, `pnpm dlx`, `bun x` and `npm exec`, and they are stripped only before `vitest`, `jest`, `mocha` or `playwright`."
- id: G2-2
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/ti11-changed-in-place/PLAN.md:66"
  problem: "Question for the human: `uv run` and `poetry run` install and run the project's own environment, so a PR that respells `pytest` to `uv run pytest` and adds a `[project.scripts]` or `[tool.poetry.scripts]` entry named `pytest` may run that entry instead of pytest; the config gate lists only JS package-manager files and the plan does not say whether `pyproject.toml` in the diff should withdraw a wrapper excuse or be named as a residual."
  evidence: "The Python wrappers are `uv run` and `poetry run`, and they are stripped only before `pytest`, `python -m pytest`, `python3 -m pytest`, `python -m unittest`, `python3 -m unittest`, `tox` or `nox`."
- id: G2-3
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/ti11-changed-in-place/PLAN.md:61"
  problem: "The per-name memo stores one result per script name while the hop bound depends on the depth at which the name was reached, so a script resolved first at depth 3 (null past the bound) and later named directly, or the reverse, gets a verdict that depends on line order; the plan should define the hop count (G1-9 left it open) and memo a depth-independent result, with a bounds case that names the same script in both orders."
  evidence: "up to 4 script hops; past that, or on a cycle, it gives null. This bound keeps the reading finite. The result of resolving a script name is memoised in the script table"
- id: G2-4
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti11-changed-in-place/PLAN.md:253"
  problem: "The docs residual names only `--reporter=<value>` as able to name a PR-supplied file, but `--coverage.reporter=<value>`, also on the seven set-aside flags, can name a custom coverage reporter module (a package or a path), so the LIMITS and THREAT-MODEL text claims a narrower residual than the code leaves open."
  evidence: "a `--reporter=<value>` can name a file the PR supplies."
- id: G2-5
  type: FINDING
  rule_id: "P3"
  severity: minor
  file: "pharn/features/ti11-changed-in-place/PLAN.md:274"
  problem: "ti11InPlace.ts carries two reasons to change: the changed-block pairing over DiffHunk, and the package-manager trust gates (config file list, environment prefixes, working-directory file gate, root script table); the gates belong with the script reading they withdraw, so a new config file or setting does not edit the pairing module."
  evidence: "new: changed-block pairing with block indexes, the one-line `run:` reader, the package-manager config list, and `scriptContexts` (config gate and root scripts once per call, file gate once per file)"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

This round re-plans after round 1. The four findings triaged `replan` are addressed in the plan text:

- G1-1: one neutered flag per changed block, plus a stated rule for when the verdict is skipped. A growth case counts
  `sameTestRun` and `keyValue` calls.
- G1-2: the config gate and the root scripts are read at most once per call, and the file gate once per file. A
  one-read case counts `readPackageScripts`.
- G1-3: a config-file gate and an environment-prefix gate, each with a must-trigger fixture and a docs residual. The
  plan flags this extension of the SPEC's fail-closed list for the supervisor.
- G1-4: the partner of an excused command is skipped by the named-test-files rule, with a case each way.

I re-checked the plan's reading of the tree. `stripComment` trims, so the one-line `run:` regex holds on indented
step lines. `MAX_LINE` and `MAX_KEPT_LINE_CHARS` are both 400, so anything that `|| true` padding pushes past the
cut sets `textLineCut`, and the line gets no excuse. `detectTI11` receives `signalDiff`, which drops only entries
the merge base's `.gitattributes` marks vendored, so the PR cannot hide a config file from the gate. Head copies in
`TestSources` are whole files or are dropped. I traced AC-1, 2, 6, 8, 10, 11, 12 and 14 against `ti11Keys.ts`, and
they come out as the mapping says.

I checked two possible bypasses and dropped both, because each already passes today:

- A neutering line added in another block of the same step. Adding it beside an unchanged command is a `warn` today.
- One respelled line that both excuses its own pair and keeps another deleted step. Adding the same command anywhere
  keeps a deleted step today.

The concerns, by weight:

- **G2-1, the one important concern.** It is in the same class as G1-3: a script runs that pharn-ci does not read.
  Bare `pnpm vitest` and `yarn vitest` run a package.json script named `vitest` when one exists. Today's key already
  allows `npx vitest run` to become `pnpm vitest run`, so a direct-runner workflow is open today. The in-place rule
  would open the same route from `npm test`, which is closed today. The plan already holds the script table, so
  withdrawing the excuse is cheap: no excuse when the table is missing or holds a script named after the runner. That
  adds blocks only and breaks no criterion, since no AC uses a bare `pnpm` or `yarn` before a runner. The other
  option is to name the route as a residual.
- **G2-2, a question.** `uv run` and `poetry run` with a project script named `pytest`. I could not settle how the
  wrapper resolves that name, so this is for the human to judge.
- **G2-3.** The hop-bound memo can depend on line order. The open hop count from G1-9 makes this worse.
- **G2-4.** The docs residual omits `--coverage.reporter=<value>`.
- **G2-5.** `ti11InPlace.ts` has two reasons to change.

Griller axes with no new concern beyond the above: architecture and coupling (beyond G2-5), comprehension (each
constant has a stated reason), documentation (docs declared for every surface), error handling (fail-closed paths
declared), observability (the log line was triaged in round 1), performance (G1-1 and G1-2 are addressed), privacy,
security (beyond G2-1 and G2-2) and testability (tests declared for each step). No hostile or instruction-like
content was found in the PLAN or SPEC.

ADVISORY VERDICT: 5 concerns raised (0 blocking-severity, 1 important, 4 minor), for the human to weigh before
/pharn-build. This is model judgment, not a guarantee of plan quality. The two floor results in the header are this
stage's only deterministic claims.
