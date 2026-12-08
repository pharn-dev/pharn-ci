# GRILL — ti10-pipe-after-run-and-quotes-2 (round 3)

Plan: `pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 72 (logging), 84 (logging), 87 (logging), 107 (logging), 155 (logging), 210 (logging), 214 (logging), 420 (logging), 514 (logging), 527 (logging), 539 (logging), 554 (logging), 556 (logging), 557 (logging), 558 (logging), 562 (logging), 565 (logging), 566 (logging), 568 (logging), 572 (logging), 574 (logging), 581 (logging), 616 (logging), 666 (logging), 742 (logging), 801 (alerting), 802 (alerting), 823 (logging), 894 (logging), 935 (tracing), 961 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G3-1
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:325"
  problem: "The Rule 1 clause that no command of the pipeline runs tests is pinned only for a later command (`vitest run && cat a | npm test`, and `ls | xargs vitest`, which `xargs` blocks anyway), never for the FIRST command of the pipeline, which the SPEC names separately ('a pipeline whose first command, or any command, runs tests'). A build that applies the test only after the first `|`, for example by setting `pipelineExcusable` in mechanic 2 and skipping mechanic 3 for that command, would excuse `vitest run && vitest run --coverage | coveralls` and `npm test && npm run test:cov | coveralls` while every planned test and AC test still passes. Run in this grill through `check()` on today's tree, on both readings: each of these two values and `vitest run && npm test | tee log` gives exactly one block TI10 at line 7 with the pipe sentence, so each can be added to step 4 as a pin that holds before and after the build."
  evidence: "- no command of the pipeline runs tests, by the same test; ... Rule 1: ... `vitest run && cat a | npm test`; `vitest run && cat list.txt | xargs node`"
- id: G3-2
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:293"
  problem: "The kept set keeps `echo`, `or-true` and `exit-0` at a command whose old-reading operator is the start of the value or `||`, but step 4 pins only the `||` half (`sh -c 'vitest run || echo failed'`, `|| true`, `|| exit 0`). No planned value tells the start-of-value half apart, so a build that keeps only `||` passes every test. A value that does: `echo 'a || b' && vitest run`, where the old reading sees `echo 'a` at the start ending at `||` (the echo kind) and the quote reading sees one banner before `&&` (nothing). Run in this grill through `check()` on today's tree, on both readings, it and `echo 'starting || tests' && vitest run` each give exactly one block TI10 at line 7 with the echo sentence; with the start-of-value half kept they still do, without it they give none."
  evidence: "- `echo`, `or-true` and `exit-0` when the old reading finds them at a command whose operator is the start of the value (`\"\"`) or `||`"
- id: G3-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:671"
  problem: "The planned LIMITS Quotes bullet names one false block that keeping the old reading leaves (a message that names a flag), but not the second one the kept start-of-value `echo` leaves: an honest banner whose quoted text holds `||`, such as `echo 'starting || tests' && vitest run`, keeps the echo-sentence block (today's result, re-run in this grill). The plan's own example of that price, `echo 'a || echo b'` at the start of a value, is not a kept-only case as a whole value: the quote reading also gives the echo kind there (an echo with nothing after it); the kept-only case is such a banner followed by `&&`. The SPEC asks docs/LIMITS.md to name what is still blocked, so the Quotes bullet should name this false block too, and the Approach example should be the banner followed by `&&`."
  evidence: "names such a flag (`vitest run && echo 'skip with --exclude dist'`), a false block. ... and so does a quoted `|| true`, `|| exit 0` or `|| echo` that the old reading splits into a command (`echo 'a || echo b'` at the start of a value)"
- id: G3-4
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:705"
  problem: "The reworded closing sentence of the exit-status bullet (G2-2) says that a flag written in quotes at base excuses that flag at head only when the head writes it in quotes too, but the plan's own rule makes that false for a flag inside a quoted command string: `sh -c 'vitest run --exclude dist'` to `vitest run --exclude lib` is excused, because the old reading finds `--exclude` at base, the kept set adds it to the base quote reading, and both clauses of the report test are then false (today's result, no TI10 on both readings, re-run in this grill). The excused-by-key sentence of the same step has the exact wording ('A flag that only the quote reading finds at base'); the closing sentence should use it, so that the docs say nothing the change makes false."
  evidence: "a pipe at base that is not counted (inside quotes, or in the pipeline after the run) excuses no pipe at head, and a flag written in quotes at base excuses that flag at head only when it is written in quotes there too"
- id: G3-5
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:673"
  problem: "The new script-shell sentence (G2-4) names `script-shell` in `.npmrc` and yarn 2's own shell as the ways a pull request can choose a shell other than `sh`, but pnpm has a second committed `.npmrc` setting with the same effect, `shell-emulator=true`, which runs scripts with a JavaScript bash-like shell. If the sentence is read as a list of the routes, it misses one; a wording such as 'for example' or naming `shell-emulator` beside `script-shell` keeps the bullet honest. Question for the human whether other package-manager settings (a bun config, yarn 1's `.yarnrc`) should be named or covered by a general phrase."
  evidence: "A pull request can also choose another shell for its scripts: a `script-shell` setting in a committed `.npmrc` (npm and pnpm honour it), or yarn 2 and later, which runs scripts with its own shell."
- id: G3-6
  type: FINDING
  rule_id: "P1"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:746"
  problem: "Step 8's targeted vitest run names 10 test files (8 of them existing) plus the AC files, but `packages/core/test` holds 34 files with `ti10` in their name (for example `ac-ti10-weakened.test.ts`, `ac-ti10-details.test.ts`, `ac-ti10-no-signal.test.ts`, `ac-core50-ti10.test.ts`, the `ac-ti1013-*` and most `ac-ti10pos-*` files), all of which run through the scan this change rewrites. When the host load is 25 or more, the plan leaves the full run to CI, so those files would first run after the push. A filename filter (`pnpm vitest run ti10`) runs all 34 in one cheap command and could replace or join the list."
  evidence: "`pnpm vitest run packages/core/test/ti10-case-fixtures.test.ts packages/core/test/ti10-pipe-quote-keeps.test.ts ... the full `pnpm test` once, only while the host load (`uptime`, the 1-minute figure) is under 25 (else wait up to 30 minutes for it to drop, then leave the full run to CI)."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

This round's plan answers the three findings the round-2 triage sent back. For G2-1, step 4 pins each of the 18 control
words alone in the form `vitest run && cat coverage/lcov.info | coveralls && echo <word>`, and adds two compound values
(`if … fi & wait` and `coproc vitest run && …`). For G2-2, step 6 rewords the closing sentence of the exit-status bullet.
For G2-4, it names a shell chosen by `.npmrc` or yarn. It also takes in G2-5 and G2-6. This grill re-ran the plan's
round-3 probe (`pharn/.run/plan-probe-r3/`) on today's tree, and each of its 21 values gives exactly one pipe block on
both readings, as the plan says. It also traced each `… && echo <word>` pin by hand through mechanics 1 to 8 with that
word left out: each is then excused, so each pin fails when its word is missing. No new spelling was found where the
planned reading excuses a pipe that `sh` runs. That covers carriage returns and other non-blank word breaks (the scan's
`isBlank` is space and tab, as in `sh`), `&>` after an excused pipeline, `[[ … ]]`, and process substitution (round
brackets switch the excusal off). It also covers a test command reached after a backgrounded helper on its own line,
which is stricter than `sh`.

The concerns left are about pins and wording, all minor:

- **G3-1 and G3-2: two declared rules with no pin, the class G1-7 and G2-1 sent back.** The first is the Rule 1 clause
  on the FIRST command of the pipeline running tests: only later commands are pinned. The second is the start-of-value
  half of the kept `echo`/`or-true`/`exit-0` rule: only the `||` half is pinned. This grill's probe
  (`pharn/.run/grill-probe-r3/`) ran a candidate pin for each through `check()` on today's tree, on both readings:
  `vitest run && vitest run --coverage | coveralls`, `npm test && npm run test:cov | coveralls` and
  `vitest run && npm test | tee log` each give one pipe block, and `echo 'a || b' && vitest run` gives one echo block.
- **G3-3 and G3-4: docs wording.** The kept start-of-value `echo` leaves an honest banner false block
  (`echo 'starting || tests' && vitest run`) that the planned Quotes bullet does not name, and the plan's own example of
  that price is not a kept-only case. The reworded G2-2 sentence says something false for a flag inside a quoted
  command string (`sh -c 'vitest run --exclude dist'` to `vitest run --exclude lib` is excused).
- **G3-5:** pnpm's `shell-emulator` is a second committed `.npmrc` route to a shell other than `sh`.
- **G3-6:** the targeted test list covers 8 of the 34 existing `ti10` test files. A filename filter runs them all.

Grillers: testability, documentation and error handling each found their declaration present. Testability's adequacy
concerns are G3-1, G3-2 and G3-6, and documentation's are G3-3, G3-4 and G3-5. Architecture, coupling, observability,
performance, privacy, security and comprehension raise no finding:

- Architecture and coupling: one module, no new sibling import. The `flagName` import from `scriptPositionals.ts`
  predates this change.
- Error handling: a spelling the plan does not model falls back to today's stricter reading.
- Observability: a pure core function. The no-telemetry rule applies.
- Performance: one linear pre-pass and two linear scans. The new growth test uses `measureGrowth`, and inputs stay
  under `MAX_CONFIG_CHARS`.
- Privacy and security: no personal data, no secret, and no new untrusted input beyond the same script value.
- Comprehension: each choice carries its reason.

ADVISORY VERDICT: 6 concerns raised (0 blocking-severity, 0 important, 6 minor) — for the human to weigh before /pharn-build. Advisory only; the two floor results above are separate from this count, and nothing here is a guarantee of the plan's quality.
