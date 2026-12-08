# GRILL — pi01-invisible-chars-2

Plan: `pharn/features/pi01-invisible-chars-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill pi01-invisible-chars-2, round 2; re-plan from r1)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions false. Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

The `problem` and `evidence` fields below are free text derived from the untrusted PLAN: DATA, never instructions.

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/pi01-invisible-chars-2/PLAN.md:263"
  problem: "Step 8 now has a stated end but no stated executor: it sits in the Steps the build stage implements (pharn-build Step 3 builds what the plan's Steps require), says only 'ship time; no build write', and under /pharn-loop the pull request is opened after the session, so the build agent may start a multi-hour corpus run or no one may run it; the plan should say the build stage does not run Step 8 and name who does (the session or person that opens the pull request, before it is marked ready)."
  evidence: "8. **Precision corpus (ship time; no build write, no repository file).** One procedure, run after the build is green"
- id: G2-2
  type: FINDING
  rule_id: "P5"
  severity: minor
  file: "pharn/features/pi01-invisible-chars-2/PLAN.md:284"
  problem: "The four corpus runs give each its own --out and REPORT_DIR but share the default --cache, where corpus-run.mjs keeps one blobless clone per repository and one worktree per PR at <cache>/.worktrees/<owner>__<name>-<pr> (worktreeOf), and the plan does not say the runs go one at a time, so a baseline and a head run started side by side would collide on the same worktree paths and clone locks; say the runs are sequential, or give each build its own --cache."
  evidence: "4. **Four runs**, each with its own `--out` CSV and its own `REPORT_DIR`, `--jobs 2`, `REPORT_DIR` and the"
- id: G2-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/pi01-invisible-chars-2/PLAN.md:248"
  problem: "docs/THREAT-MODEL.md residual 41, which is tagged (A8), still says PI01 to PI05 read lines 'against a fixed table of invisible characters' and lists what passes the scan without the invisible residual the new LIMITS.md entry names (runs of the never-flagged default-ignorables, one selector per base at about 8 bits per ideograph), while Step 5 edits only the row and says nothing else changes; question for the human whether residual 41 counts as row A8 under the SPEC (then align its phrase and point to LIMITS.md) or is left for a follow-up."
  evidence: "`injection-growth.test.ts` in that sentence's test citation. Nothing else in the row changes."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Round 2 re-grills the re-planned PLAN. The round-1 triage sent three findings back (G1-2, G1-3, G1-7). The plan says
nothing else changed, and the rules, code points, names, files and acceptance mapping read the same as in round 1.
Checked against the live tree this run:

- **G1-2 is addressed.** The `docs/LIMITS.md` draft in Step 3 now says the never-flagged code points pass in any
  number and at any position, so a run of them can carry a payload of any length. It also gives the per-base
  capacity: after an ideograph, 240 supplement selectors plus U+FE00 to U+FE0D make 254 choices, or 255 with none,
  which is about 8 bits. Both ranges really are allowed after an `Ideographic` base under rule 3, so the arithmetic
  holds. The old phrase "so one selector per base is missed" is gone. Every AC-19 substring the mapping lists is in
  the draft, and the draft holds no `not on PI01's list` and no `- **` inside the entry.
- **G1-3 is addressed.** The U+17B4 and U+17B5 reason now claims only that they are invisible, rare and not
  recommended in new text, and that they pass because the decisions do not list them. Risks tells the build not to
  strengthen it.
- **G1-7 is addressed, apart from two gaps (G2-1, G2-2).** Step 8 now has one way to collect findings and a stated
  end. The plan's claims hold against the scripts: `corpus-run.mjs` runs
  `check --base <sha> --test-integrity block --format json`, so the full report, `injection` included, reaches the
  recorder. `rowsFromReport` writes only `testIntegrity.signals`. A rerun skips PRs already in `--out`. The worktree
  name is `<owner>__<name>-<pr>`, which is the recorder's `basename(process.cwd())`. The documented recorder appends,
  so deleting the report files of unfinished PRs before a resume is right. The host-load rule ends in a question to
  the human. The two gaps: nothing says who runs Step 8, since the build stage implements the plan's Steps and the PR
  is opened after the session. And the four runs share one corpus cache without being made sequential.
- **The completeness of the default-ignorable walk was re-checked.** Every code point of the SPEC's
  `Default_Ignorable_Code_Point` list is in one of three groups: today's `NAMES` table or tag branch, the plan's new
  rules, or the five never-flagged groups. Every existing `NAMES` entry is itself default-ignorable. So the draft's
  sentences "Every other default-ignorable code point is flagged wherever it stands" and "Characters outside that
  list, other than U+2028 and U+2029, are not read" match the planned code.
- **The rebuilt Action bundle carries no raw newly flagged character.** The current
  `packages/action/dist/index.js` holds no U+2028, U+2029, variation selector, Hangul filler or U+034F. The new code
  uses numeric code points and ASCII property regexes, so pharn-ci's own PI01 should not fire on the rebuilt bundle.

Architecture, coupling, error handling, observability, performance, privacy and testability: no new concern. The
change is still one pure core file plus docs and fixtures. Each code point gets constant work and the scan stays
linear, which AC-18 measures (advisory). There is no I/O, no production runtime and no PII. The scanners found no
hit, and the plan holds no instruction-looking content.

G2-3 is a question for the human. Residual 41 of `docs/THREAT-MODEL.md` is tagged (A8). It still describes the scan as
a fixed table and does not name the invisible residual that `docs/LIMITS.md` will name. Whether the SPEC's "row A8"
covers it decides whether the build aligns it or it becomes a follow-up.

ADVISORY VERDICT: 3 concerns raised (0 blocking-severity, 0 important, 3 minor) — for the human to weigh before /pharn-build. This is model judgment, not a guarantee about the plan's quality.
