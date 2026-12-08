# GRILL — ti10-pipe-after-run-and-quotes-2

Plan: `pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill ti10-pipe-after-run-and-quotes-2), round 1

skills: mode=none (no-skills); read=[]

grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

```yaml
- type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:561"
  problem: "a PII-shaped pattern appears in the plan (scan-plan-pii, privacy griller's deterministic half)"
  evidence: "scan-plan-pii matched kind email-literal on line 561"
```

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 49 (logging), 52 (logging), 129 (logging), 133 (logging), 293 (logging), 360 (logging), 373 (logging), 384 (logging), 399 (logging), 401 (logging), 402 (logging), 403 (logging), 407 (logging), 410 (logging), 411 (logging), 413 (logging), 417 (logging), 428 (logging), 474 (logging), 529 (logging), 569 (alerting), 591 (logging), 659 (logging), 702 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G1-1
  type: FINDING
  rule_id: "P7"
  severity: important
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:292"
  problem: "The plan's list of what gets looser, and its LIMITS Quotes bullet, name only a pipe, `;` or `&` inside a quoted command string, but the quote reading also stops counting a named flag, `-t`, `|| true` or `echo` written inside one (`sh -c 'vitest run --exclude dist'`, `eval '...'`, `concurrently \"vitest run --passWithNoTests\"`), each of which today's whitespace split counts; the SPEC accepts this as a word break inside balanced quotes, but neither the plan nor the planned docs say it, so the recall loss is unlabeled (the corpus run measures false blocks, not misses). Question for the human: name it in docs/LIMITS.md, or keep the old reading's named-flag kinds in the head reading so only operators and word breaks get looser."
  evidence: "A command string handed to a shell is one quoted word (`sh -c 'vitest run | tee log'`). ... Text inside balanced quotes is one word, so the quote reading leaves unread a command string handed to a shell (`sh -c 'vitest run | tee log'`): a pipe, `;` or `&` there is not counted."
- id: G1-2
  type: FINDING
  rule_id: "P6"
  severity: important
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:543"
  problem: "The corpus baseline is the N1 re-run at commit 4d4e37a (PR 315), which predates three TI10 changes with no corpus record (PR 318 and PR 319 coverage-narrowed, PR 338 CORE-590 dashed flags), so a TI10 row the CORE-591 run finds and the baseline lacks may come from those changes and be misattributed to this one in docs/precision/core-591/TI10.md and the PRECISION.md old/new split; the plan should also run the corpus at the parent commit 3019cf9f (or otherwise attribute each new row) before calling a row new."
  evidence: "Compare every TI10 row with the TI10 rows of `docs/precision/n1-rerun/review-ts.csv` and `review-py.csv` (today one: the `honojs/hono#5433` positional false block); a row there that is gone is a removed finding, a row not there is new"
- id: G1-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:492"
  problem: "The planned LIMITS list of honest pipes that still block omits two plausible shapes the rules block: a command between the run and the upload (`vitest run && tsc && cat coverage/lcov.info | coveralls`, or `istanbul cover _mocha && cat ... | coveralls`, where `_mocha` is no listed runner) and an unquoted control word used as plain text (`... | coveralls && echo done`); the exception sentence implies them, but naming them would save a maintainer a confused accept label."
  evidence: "Every other single `|` counts, an honest one too, and those are false blocks: a pipe after `;`, after `||` or after a line feed (`vitest run; cat coverage/lcov.info | coveralls`), a second upload pipeline"
- id: G1-4
  type: FINDING
  rule_id: "P3"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:109"
  problem: "The plan adds a third, module-private quote reader to the same script value beside the ones in scriptPositionals.ts and ti10Coverage.ts, and the readers already disagree on one value (`'--exclude=src/a.test.ts'` is a positional to one and a flag to the other, AC-7), so a maintainer changing one has no pointer to the others; the doc comment of `quoteModel` should name the other two readers and how they differ, or the plan should record a follow-up to unify them."
  evidence: "A new module-private function `quoteModel(value: string): { shellForms: boolean } | null` reads the value once, left to right. ... The positional reading (`scriptPositionals.ts`) and the coverage-flag reading (`ti10Coverage.ts`) already group quoted words in their own way and are not touched."
- id: G1-5
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:526"
  problem: "The escape check of step 8 runs before step 9 writes docs/PRECISION.md and docs/precision/core-591/, and its file lists (the five tracked files, untracked files under fixtures/test-integrity/TI10 and packages/core/test) cover none of them, so the decision-10 check never reads the precision files this change adds."
  evidence: "const tracked=[\"packages/core/src/signals/ti10.ts\",\"packages/core/test/ti10-case-fixtures.test.ts\",\"docs/LIMITS.md\",\"docs/checks/test-integrity.md\",\"CHANGELOG.md\"]; ... \"--\",\"fixtures/test-integrity/TI10\",\"packages/core/test\"]"
- id: G1-6
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:342"
  problem: "The plan has the build run `rmdir` on a plan-named path through Bash, which is neither a line of the build stage nor a project tool, while apply-plan-deletions.mjs exists so that no plan path rides a shell line; the plan should say that the rmdir runs after apply-plan-deletions.mjs in the build's Step 3 and what the build does if it is refused (AC-1 and ti10-case-fixtures.test.ts then fail locally only, since git tracks no empty directory)."
  evidence: "`pharn/floor/apply-plan-deletions.mjs` removes only the file, so the build then removes the emptied directory with `rmdir fixtures/test-integrity/TI10/block-pipe-after-and-upload`"
- id: G1-7
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:126"
  problem: "Some of the plan's own stricter choices have no pinning test: `$'` inside double quotes, `$[` outside quotes, `<<<`, a `#` comment after `<` or `>`, an empty quoted run counting as no word and a quoted `'mocha'` no longer suspending `-t`; the keeps test pins only `$'` outside quotes, `\"$[1]\"`, `${F}`, a backtick and `$(date)` inside double quotes, so a later edit could drop the others silently."
  evidence: "`$[` and `$'` inside double quotes are this plan's additions, each only stricter."
- id: G1-8
  type: FINDING
  rule_id: "P2"
  severity: important
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:561"
  problem: "a PII-shaped pattern appears in the plan (scan-plan-pii, privacy griller's deterministic half)"
  evidence: "scan-plan-pii matched kind email-literal on line 561"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The interrogation went after the class of defect that stopped the first run: a spelling that a shell reads
differently from the plan, so that a real loss of the run's status would pass. It traced the Rule 1 mechanics
(steps 1 to 8 of `endCommand`) against `>|`, `|&`, `&>`, a line feed after `&&`, `|` and `||`, a list sent to the
background after an excused pipeline, a test command reached from `|`, `||` or `&`, and the trailing-`&` rule. It
traced the Rule 2 pre-pass against `$"…"`, a backslash inside double quotes before a non-special character, `\$(`
inside double quotes, `$((`, `<<<`, `#` after a closing quote, a carriage return, `{`/`}` glued to `;`, and quoted
reserved words. It also checked the two-reading base formula: if today reports a kind, the new rule reports it
unless the head's quote-and-pipe reading lacks it. No disagreement with `sh` that excuses a real lost status was
found. That is the limit of one model's reading, not a proof.

The concerns that remain are about honesty and attribution, not about the rule:

- **G1-1** is the substantive one. The quote reading makes TI10 miss weakening flags, `-t`, `|| true` and `echo`
  written inside a quoted command string. These are `sh -c '…'`, `eval '…'`, and `concurrently "…"`-style launchers,
  which are common in test scripts. Today's whitespace split catches all of them. The SPEC accepts this as "a word
  break inside balanced quotes". But the plan's list of what gets looser, and the planned LIMITS text, name only
  operators, so the recall loss is unlabeled, and the corpus run, which counts false blocks, cannot see it. This is
  a question for the human: document it, or keep the old reading's named-flag kinds so that only operators and word
  breaks get looser. Doing that breaks no criterion, since no AC-6 value holds a named flag.
- **G1-2:** the precision baseline (`n1-rerun`, commit 4d4e37a) predates three TI10 changes that have no corpus
  record: coverage-narrowed in PR 318 and PR 319, and the dashed flags of CORE-590 in PR 338. So the "new row"
  attribution in `docs/precision/core-591/TI10.md` and in PRECISION.md can credit CORE-591 with findings it did not
  cause.
- **G1-3 to G1-7** are minor gaps in docs, structure and process:
  - G1-3: the LIMITS list of honest blocks leaves out two shapes the rules still block.
  - G1-4: a third quote reader is added without a pointer to the other two.
  - G1-5: the escape check runs before the precision files exist.
  - G1-6: the `rmdir` is a Bash act on a path named in the plan, with no fallback.
  - G1-7: some of the plan's own stricter choices have no pinning test.
- **G1-8** is the scanner's email-literal hit on line 561. It is the co-author trailer address that the shared brief
  prescribes. It is copied unchanged as the check requires, and it is not a privacy concern about what the change
  builds.

Griller notes, in prose: architecture raised one point, G1-4. The plan otherwise fits the existing layout: it is
core-only and pure, has no new export, and routes everything through `check()`. Coupling found no shared mutable
state across modules. Documentation and comprehension found that the plan declares the LIMITS, CHANGELOG,
signal-table and doc-comment updates and states the reason for its non-obvious choices. Their remaining gaps are
G1-1 and G1-3. Error handling: every unreadable spelling falls back to today's reading (`null`), which is the
plan's declared failure path. Observability is not needed for a pure scanner. Performance: linear passes are
pinned by a `measureGrowth` test, and no fixed wall-clock budget is used. Security: the same untrusted script value
is read, no value reaches a signal, and no new input, write target or API call is added. Privacy: only G1-8.
Testability: there is a verification approach for every AC, and its gaps are in G1-7.

ADVISORY VERDICT: 8 concerns raised (0 blocking-severity, 3 important, 5 minor), for the human to weigh before /pharn-build. This verdict is model judgment and makes no claim that the plan is sound.
