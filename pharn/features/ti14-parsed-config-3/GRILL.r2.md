# GRILL — ti14-parsed-config-3 (round 2)

Plan: `pharn/features/ti14-parsed-config-3/PLAN.md` · chain: GREEN (verified by pharn/floor/check-plan-spec-agree.mjs) · lessons: GREEN (verified by pharn/floor/check-plan-lessons.mjs)

mode: full (/pharn-grill ti14-parsed-config-3) · round: 2 (grill-round.mjs current: archived 1, replan_from r1)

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
- id: G2-1
  type: FINDING
  rule_id: "P2"
  severity: blocking
  file: "pharn/features/ti14-parsed-config-3/PLAN.md:32"
  problem: "A head commit that replaces the config's directory with a committed symbolic link (`.pharn -> conf`, where `conf/ci.yml` adds `src/**` to coverage.exclude and is too unlike the old file for rename detection) makes readConfigFileAt return `absent` (the folder is a blob) while the diff says deleted, so the plan sends a known head copy of `null`, the copies decide, and TI14 is silent; today's tree gives one TI14 exclusion finding (line null, from the CORE-406 comparison with the working tree read through the link), and the next pull request's check reads the widened config through that link. Reproduced this run with the built CLI over a real temporary repository (base config with no threshold); `git cat-file --batch-check` at HEAD prints `blob 4` for `.pharn` and `missing` for `.pharn/ci.yml`. The SPEC's never-fail-open constraint counts 'a path that is not a regular file' as an unknown copy, so this run should stay on the fallback. Possible fixes for the planner: send `head: null` only when the working tree also has no file at the config path (`headText === null`, which can only send a run to the fallback), or have the head read tell 'a directory on the way is not a tree' apart from 'no entry' and treat the former as unknown; either way add this case (a symbolic link on the way to the config at HEAD) to ti14-committed-fallback.test.ts with today's literal signal."
  evidence: "`copy.source === \"merge-base\"`, when the head read gives `text`: base `copy.text`, head is that text. When the head read gives `absent` and `configDiffState(...)` is `\"deleted\"`: base `copy.text`, head `null`."
- id: G2-2
  type: FINDING
  rule_id: "P7"
  severity: minor
  file: "pharn/features/ti14-parsed-config-3/PLAN.md:284"
  problem: "Step 9 widens THREAT-MODEL row C10 to 'at the merge base and at HEAD' and adds the head read's bounds, but two sentences of today's row become false and the step does not say to correct them: the first cell says the read happens 'only when the change modifies, deletes or renames away the config in use', while the plan also reads the head copy when the change adds the config (the `absent` branch); and the third cell counts 'one `cat-file --batch-check` and two `cat-file --batch` reads', which the head read doubles."
  evidence: "`docs/THREAT-MODEL.md` row C10: widen the first cell to \"at the merge base and at HEAD\". Add that the copy at HEAD is read for TI14 alone by the same reader with the same bounds"
```
<!-- GRILL-FINDINGS:END -->

## Summary (advisory)

The round-2 plan addresses the four round-1 replan findings: the mixed exclusion line is settled from the SPEC's
location Assumption and pinned by tests (G1-1), the emptied threshold is named, documented and tested with and
without the copies (G1-2), the symbolic link at HEAD, the non-UTF-8 head copy and the missing head object now have
end-to-end tests with literal signals (G1-3), and `plainDecimal` keeps exponent form out of a detail, with the
remaining precision bound stated (G1-5). Checked against the live tree this run: `readConfigFileAt`,
`loadConfigInUse`, `configDiffState`, `parseConfig`'s threshold and exclude handling, `detectTI14`, the Action's diff
source (a compare-API diff carries no revisions, so it stays on the fallback), `GIT_NO_LAZY_FETCH` on the batch
reads, the table-test fake, and the tests that count or forbid `cat-file` calls (none of them touch the config).

One new gap (G2-1, blocking-severity, advisory). The plan's rule that a head read of `absent` plus a diff that says
deleted is a known `null` copy is too wide: `readConfigFileAt` also returns `absent` when a directory on the way to
the config is not a tree, which is what a committed symbolic link to another directory looks like in git. Git shows
that change as a deleted config, so the copies decide and see no exclusion list, while today's tree reports the
widened exclusion through its working-tree comparison and every later run reads the config through the link. This
was reproduced on today's tree with the built CLI. Silence needs a base config with no threshold (with one, the
copies still report "removed"), so the case is narrow, but it is a fail-open the SPEC's never-fail-open constraint
covers ("a path that is not a regular file" is an unknown copy). The finding names two fixes for the planner.

One minor documentation gap (G2-2): two existing sentences of THREAT-MODEL row C10 (when the read happens, and the
count of git calls) become false with the head read, and Step 9 does not say to correct them.

The other axes found nothing: core stays pure and the I/O stays in node-io (architecture and coupling: clean seams);
only the two threshold numbers reach the report (trust); every new git read is bounded and never throws (error
handling); a few extra batch calls per config-touching run (performance: no risk); no production runtime to observe;
docs, CHANGELOG and doc comments are declared; and the WHY of `plainDecimal`, the absent-head rule and the mixed-line
choice is written down.

ADVISORY VERDICT: 2 concerns raised (1 blocking-severity, 1 advisory) — for the human to weigh before /pharn-build. This verdict makes no claim about the plan's quality.
