# GRILL — ti10-pipe-after-run-and-quotes-2 (round 2)

Plan: `pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

skills: mode=none (no-skills); read=[]
grillers: 10 registered, 10 printed (pharn/floor/griller-extract.mjs) — 139039 B of griller files, 72251 B printed; deep omission: 10 pharn-owned, 0 other; left out where present: guarantee-audit (10), machine-readable-emission (10), two-layers (10), layer-1 (10), finding-output (10); kept whole: none

## Deterministic plan scans (`pharn/floor/grill-scan.mjs`)

Advisory: each finding below gates nothing. The scanners detect a pattern's presence on a line; a scanner finding
is not the griller's judgment.

Findings: none (no secrets, PII or i18n scanner hit).

- `scan-plan-migrations`: mentions false. Not a finding: whether the plan needs or adequately declares this is the migrations griller's judgment.
- `scan-plan-observability`: mentions true — lines 72 (logging), 75 (logging), 95 (logging), 125 (logging), 180 (logging), 184 (logging), 384 (logging), 472 (logging), 485 (logging), 497 (logging), 512 (logging), 514 (logging), 515 (logging), 516 (logging), 520 (logging), 523 (logging), 524 (logging), 526 (logging), 530 (logging), 532 (logging), 539 (logging), 563 (logging), 612 (logging), 676 (logging), 731 (alerting), 752 (logging), 823 (logging), 879 (logging). Not a finding: whether the plan needs or adequately declares this is the observability griller's judgment.

## Findings

<!-- GRILL-FINDINGS:BEGIN — rendered by pharn/floor/grill-findings.mjs from grill-findings.json; do not edit -->
```yaml
- id: G2-1
  type: FINDING
  rule_id: "P1"
  severity: important
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:199"
  problem: "Most of the 18 CONTROL_WORDS have no pin of their own, so the build can leave words out and every test still passes: only `!` (AC-4) and `done` (`... | coveralls && echo done`) are pinned alone, `{`/`}` and `while`/`do`/`done` are pinned only as groups, and the step-4 value `vitest run && if true; then cat a | coveralls; fi & wait` blocks with no control word at all (its pipeline comes after `;`), so it pins none of `if`, `then`, `fi`. Traced by hand from the plan's mechanics with `if`, `then` and `fi` left out, `vitest run && if cat a | coveralls; then echo; fi & wait` is excused, though `& wait` sends the whole list, test run included, to the background. Under a bash 4 or later `sh`, `coproc vitest run && cat a | coveralls` runs the tests in the background and is protected only by `coproc` being in the set. Each word could get one pin in the any-position form `vitest run && cat coverage/lcov.info | coveralls && echo <word>`, which gives exactly one pipe sentence only while that word is in the set."
  evidence: "`CONTROL_WORDS` is the set `!`, `{`, `}`, `if`, `then`, `elif`, `else`, `fi`, `for`, `while`, `until`, `do`, `done`, `case`, `esac`, `select`, `function` and `coproc` (18 words). ... step 4: `vitest run && if true; then cat a | coveralls; fi & wait`"
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:644"
  problem: "Step 6 keeps the end of the LIMITS bullet 'Forms that lose the exit status or skip files' unchanged, and that end says 'All of these are found only when added: an existing pipe or flag is excused by key.' After the change a pipe that is excused or quoted at base no longer excuses a pipe at head, so the sentence becomes partly false. The SPEC requires that the docs say nothing the change makes false. The sentence needs a qualifier or a pointer to the excused-by-key bullet that step 6 extends."
  evidence: "The rest of that bullet (from \"A single `&` counts when …\") stays."
- id: G2-3
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:790"
  problem: "The header doc comment of scriptPositionals.ts says 'The grouping applies here only; the weakening kinds of TI10 keep their own reading.' Once the weakening kinds get a quote reading of their own, that comment suggests the positional reading is the only place that groups quoted words. The plan lists the file as explicitly not touched and does not say whether this comment stays true. Question for the human: allow a comment-only edit there (the SPEC puts only the positional reading's behaviour out of scope), or accept the wording as it is."
  evidence: "`packages/core/src/signals/scriptPositionals.ts` — the positional reading groups quoted words its own way; unchanged"
- id: G2-4
  type: FINDING
  rule_id: "P2"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:155"
  problem: "The quote reading assumes POSIX `sh`, and the planned docs name only `cmd.exe` on Windows as a shell that reads quotes differently. But the pull request under review can choose the shell itself: a `script-shell` line in a committed `.npmrc` (npm and pnpm honour it), and yarn 2 and later, which runs scripts with its own shell. Before this change every `|` counted whatever the shell, so the choice of shell did not matter. After it, a shell whose quoting differs from the pre-pass could see a real pipe that TI10 reads as quoted text. Question for the human: should the LIMITS Quotes bullet name this gap next to `cmd.exe`?"
  evidence: "Quotes are read as a POSIX `sh` reads them, because npm runs scripts with `sh` on Linux and macOS, where CI runs."
- id: G2-5
  type: FINDING
  rule_id: "P6"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:694"
  problem: "Step 9 runs the parent CLI only on repositories where the build's TI10 rows differ from the 4d4e37a baseline. Suppose a later change (PR 338, for example) added a row after the baseline and CORE-591 removes it again. The build's rows then equal the baseline, so the parent CLI is never run on that repository and docs/precision/core-591/TI10.md misses a change CORE-591 made. The total rate is not affected. Either run the parent on those repositories too, or name this gap in the limits of the new PRECISION.md section."
  evidence: "For every repository with a TI10 row that differs from the baseline (a row there that is gone, or a row not there), run the parent CLI of step 0 on that repository alone"
- id: G2-6
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti10-pipe-after-run-and-quotes-2/PLAN.md:45"
  problem: "The plan states its no-backslash-before-u rule for every file of this change. But packages/action/dist/index.js is part of the change, is rebuilt by `pnpm build`, and already holds 132 backslash-u sequences (counted in this grill). So the rule cannot hold for it as written. Step 8's check does not read the dist, but a build that applies the rule literally could stop, or try to fix a generated file. The rule should say that it covers the authored files only."
  evidence: "A rule for every file of this change, this plan included: never write a backslash directly followed by the letter `u`."
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

This round's plan answers the four findings that round 1 sent back. G1-1 is answered by keeping the old reading's
named-flag kinds, and its `echo`, `true`, `:` and `exit 0` at the start of the value or after `||`. G1-2 gets a
parent-CLI attribution step. G1-6 gets an order and a fallback for the `rmdir`. G1-7 gets one pin per stricter
spelling. This grill re-ran the plan's two round-2 probes (`pharn/.run/plan-probe-r2/`). They confirm that the kept set
is empty for every value of AC-1, AC-2, AC-4, AC-5, AC-6 and AC-7. It holds only `or-true` for AC-3 and for the two
growth values. They also confirm today's result for every new pin. The quote pre-pass was checked by hand against
POSIX `sh`, dash and bash: run boundaries inside double quotes, JSON escapes the diff-line reading keeps as written,
`&>` under dash, comments after a redirection, here-strings, and words that hold a quoted run. No spelling was found
where the planned reading excuses a pipe that `sh` runs. The new base/head rule (`k in head.now and (k not in base.now
or (k in head.old and k not in base.old))`) never drops a kind that today reports for any reason other than Rule 1 or
Rule 2. Where it adds a report, it is the stricter case the SPEC allows.

The concerns left are about pins and wording. The most important is G2-1: the control-word set has 18 members, and
most of them can be dropped without any test failing. The pinned `if … fi & wait` value does not test `if`, `then` or
`fi` at all. G2-2 and G2-3 are two places where existing text becomes partly false after the change. G2-4 asks whether
docs/LIMITS.md should name a shell chosen by the pull request (`script-shell`, the yarn shell), since the quote reading
now depends on which shell runs the script. G2-5 is a blind spot in how the corpus rows are attributed. G2-6 is a rule
stated for every file that the rebuilt dist cannot meet.

Architecture, coupling, error-handling, observability, performance and privacy: no finding.

- Architecture and coupling: one module with explicit data flow and no new import between sibling modules. The third
  quote reader was accepted in round 1 (G1-4).
- Error handling: any spelling the plan does not model falls back to today's stricter reading.
- Observability: a pure core function whose output is the report itself. The rule against telemetry applies.
- Performance: one linear pre-pass and two linear scans, with a growth test that uses `measureGrowth`.
- Privacy: no personal data.
- Documentation and comprehension: the rationale is written down for each choice. G2-2 and G2-3 are the two places
  where text is left stale.

ADVISORY VERDICT: 6 concerns raised (0 blocking-severity, 1 important, 5 minor) — for the human to weigh before /pharn-build. Advisory only; the two floor results above are separate from this count, and nothing here is a guarantee of the plan's quality.
