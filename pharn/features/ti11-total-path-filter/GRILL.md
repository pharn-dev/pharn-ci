# GRILL — ti11-total-path-filter (round 3, attempt 2)

Plan: `pharn/features/ti11-total-path-filter/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 86 (logging), 706 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti11-total-path-filter/PLAN.md:32"
  problem: "The plan declines to correct the existing 'Moved steps' sentence because the SPEC's docs list names only the new bullet and the 'Triggers by token' bullet, yet the same plan already edits three docs places that list does not name (the 'What TI11 misses' intro clause, the last bullet of LIMITS section 8, and THREAT-MODEL residual 18), so the stated boundary is not the one the plan applies; the question for the human should give the real distinction (those edits keep the docs true about this change, while 'Moved steps' was already false) and say that leaving it ships two bullets in one section that contradict each other about a test job moved into an added local reusable workflow."
  evidence: "Fixing that sentence is outside the SPEC's docs scope (the SPEC names one new bullet and the \"Triggers by"
- id: G3-2
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti11-total-path-filter/PLAN.md:56"
  problem: "The live-state heading says only this feature's record is untracked, but git status this run also lists seventeen untracked .agents/skills/source-command-pharn-*/ directories (PHARN workflow tooling, not product), so the claim does not match the tree and the plan gives no word that the build and ship stages must leave those directories unstaged."
  evidence: "### Live state read this run (tree at 996d9116; only this feature's record is untracked)"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

Round 3 changes only the planned `docs/LIMITS.md` path-filter bullet, plus its Risks and mapping wording, to answer
round 2's G2-1 and G2-2. I checked both corrections against the live tree, and both hold:

- **G2-1.** `detectTI11` (`packages/core/src/signals/ti11.ts`, line 318) collects `addedKeys` from the added lines of
  every workflow file in the diff before it judges any removed command. `isWorkflowFile` holds only directly under
  `.github/workflows/`, which is the only place a local reusable workflow can live. So the two-pull-request route the
  bullet now describes blocks on neither pull request, as the bullet says. Done in one pull request, the filter blocks,
  because "runs tests" also reads the merge-base copy (the AC-8 shape).
- **G2-2.** Fallback hit (a) compares against the three exact total globs. The tokenizer decodes only `''` and `\"`.
  So `**/**/**` and an entry escaped with `\x2a` pass whether or not the workflow was read in full. A filter value
  written as a block scalar makes the reader refuse the copy, and on the fallback only a content line holding one of
  the three globs hits. That matches the bullet.

Spot checks of the carried design found nothing new:

- `runsTestCommand` goes through `commandText`, which calls `stripComment`, which cuts each line at 400 characters
  (`yamlLines.ts`). So reading whole workflow text from git adds no unbounded per-line regex cost. The trade-off is
  that a test command past column 400 is not seen.
- The line references in the live-state section match the tree (`ti11.ts` is 399 lines; `check.ts` lines 77 and 424;
  `docs/LIMITS.md` lines 171, 189, 233, 240, 242 and 2333; `docs/THREAT-MODEL.md` lines 63 and 180).

The two concerns above are both minor:

- **G3-1.** The plan's reason for leaving "Moved steps" alone is not the boundary it actually applies. The open
  question it hands to the human should be framed with the real reason. Left as it is, the shipped docs hold two
  contradicting sentences in one section.
- **G3-2.** The live-state claim misses seventeen untracked PHARN tooling directories, which later stages must not
  stage.

The plan already names the "Moved steps" question under Risks, so G3-1 only refines how that question is put. It does
not ask for a design change.

Grillers:

- **Architecture and coupling:** the fit was recognized in earlier rounds and is unchanged. The new core files are pure,
  and `mergeWorkflowSources` is a pure fold.
- **Documentation:** the docs edits are declared. G3-1 is about how one of them is scoped.
- **Error handling:** declared. The workflow fails closed when it cannot be read in full, and an unavailable side is
  handled.
- **Observability:** one node-io log line on a failed read, which is adequate for a CLI or Action.
- **Performance:** single-pass readers, with the per-line regex cost bounded by the 400-character cut.
- **Security:** parsing untrusted workflow text is new, fails closed, and is declared for `docs/THREAT-MODEL.md`.
- **Privacy:** the details are fixed sentences that quote nothing from the workflow.
- **Testability:** present, with fixtures, unit tests, a real-git test, and every AC mapped.
- **Comprehension:** the reader's "why separate" comments are declared.

ADVISORY VERDICT: 2 concerns raised (0 blocking-severity, 2 advisory: minor) — for the human to weigh before /pharn-build
