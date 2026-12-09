# RUN REPORT — npm-pkg-base-fallback

Every line below is derived by `pharn/floor/render-run-report.mjs` from artifacts this run already
produced. No line is authored by a model.

**Trust split (P2).** The values this report reads from deterministic tool output — verdicts, exit
codes, token counts, paths — are the enum-gated / floor-verifiable class. Everything shown inside a
fenced block is **free text that inherits its source's untrusted tag** and is rendered as DATA:
quoted for a person to read, never executed, and never an instruction to any later stage.

**This report ANNOTATES a run and gates nothing.** No proceed/stop anywhere reads it. It is not a
judgment that the change is good, correct, or worth its cost.

## Outcome

The `decision` below is copied verbatim from `LOOP.md`'s frontmatter by the ledger; this report
introduces no second source of truth for it.

```text
decision         STOP_GREEN
iterations       1
blocked          none
base             053e136f3c1a3dfd955b8b13a6f6da5df2aa5f03
command          /pharn-loop
skills_version   7.33.2
ledger coverage  partial
run membership   bounded
```

## Needs a person

None — the SPEC has no single `## Needs a person` section.

## Known risk

None — no finding was carried past an escalation in this run.

## SPEC amendment

None — the SPEC was not amended in this run.

## Tokens — stage x iteration x model

**Measured population: the RUN'S OWN CONTEXTS inside its window** (`run-window/2`) — only requests of the
selected session that fall inside the window below AND come from the context that printed the run's
markers or an agent that context tree spawned during the run. Earlier and later activity in that session,
and other contexts working inside the window (a concurrent run, its agents, the main thread), are excluded
and counted, never summed. This is NOT a feature's lifetime cost, other sessions' requests are not
collected, and the request that opened the window falls just before it. A floor on this run's spend,
never the total.

```text
status             bounded
method             run-window/2
window start       2026-12-09T08:35:42.840Z
window end         2026-12-09T09:52:56.596Z
selected session   35ce0eee-f894-4e1f-a3cc-862fc9dc9eac
run context        main
run contexts       agent:a0ee1914b166e80ec, agent:a0fd4c9694a2d956d, agent:a1a4daea225c44f40, agent:a2e09aa117ee89bc9, agent:a3fb4096d9e9d7db6, agent:a5b80c812e8694379, agent:a5d5ee6b50afe2e38, agent:a669ad717350aca9a, agent:a869cfff09971ae26, agent:ac44959e14ac46680, agent:ac9685b75ab54c362, agent:afcb054fe6665e2eb, main
excluded requests  479
```

Copied from `cost.json`'s stored views, never recomputed here — `check-cost-ledger.mjs` already
holds those views to a recompute from `requests[]`, so this is one number with one owner.

**TOKENS ONLY.** There is no price table here or in `cost.json`; money is the reader's own
multiplication against their own list, and `output_thinking` is a SUBSET of `output`, not a seventh
class. `unattributed` is an honest STAGE bucket — run requests before the first stage marker — never
folded into a neighbouring stage.

```text
stage           iter  model              reqs  input  cache_write_5m  cache_write_1h  cache_read  output  output_thinking
--------------  ----  -----------------  ----  -----  --------------  --------------  ----------  ------  ---------------
(unattributed)  -     claude-fable-5-2      2      4             394               0      139558    1666                0
(unattributed)  -     claude-sonnet-5-5    28     56               0           15398     7899293    9051              455
pharn-build     1     claude-opus-5-5       1      2             193               0      123978    1524                0
pharn-build     1     claude-sonnet-5-5    63    126          128589            4189     6822052   30970             4725
pharn-grill     -     claude-opus-5-5      81    162          380012               0     7342040   60517            27583
pharn-grill     -     claude-sonnet-5-5     9     18               0           12072     2442729    2522               24
pharn-plan      -     claude-fable-5-2      2      4             394               0      195590    2631                0
pharn-plan      -     claude-opus-5-5      79    158          334473               0     6586309   83921            24809
pharn-plan      -     claude-sonnet-5-5     7     14               0            9675     1860338    1835                0
pharn-regress   1     claude-sonnet-5-5     4     10            1092            3182      857323    2876              192
pharn-spec      -     claude-fable-5-2     25     50          128196               0     2033858   22678             8165
pharn-spec      -     claude-sonnet-5-5     2      4               0            3218      500827    2658                0
pharn-test      -     claude-opus-5-5      43     86          119480               0     3750845   34891            13748
pharn-test      -     claude-sonnet-5-5     2      4               0            2715      583695     494                0
pharn-triage    -     claude-fable-5-2     24     48          206952               0      850485   22816            13351
pharn-triage    -     claude-opus-5-5       3      6             583               0      392613    3018                0
pharn-triage    -     claude-sonnet-5-5     6     12               0            8735     1654701    1731               47
TOTAL           -     -                   381    764         1300358           59184    44036234  285799            93099
unattributed    -     -                    30     60             394           15398     8038851   10717              455
```

**Always-loaded instruction set — an ESTIMATE, not a measurement.**

~2329 tokens (9316 bytes over 2 file(s)), taken once at the run's start by `pharn/floor/check-instruction-files.mjs --report`. The figure is bytes / 4 (`pharn/LIMITS.md §1c`) over that checker's
model of what Claude Code loads into every context (`pharn/LIMITS.md §3e`) — a model, not a measurement of the loader.
By that model those files ride in the prefix of the run's requests, so they would already sit inside the input
and cache counts above — never add this figure to them.

## Stage elapsed and deterministic work

**Observed elapsed** is wall-clock time between two PHARN markers — the stage's start and the orchestrator's
return — read by two different processes. It is NOT CPU time, model time or tool time, it is not monotonic, and
it includes orchestration, subprocesses, waiting and any answer a human gave inside the stage. An `unmeasured`
row names why no interval could be paired, and is never a zero. **Deterministic work** is counted from each
`/pharn-regress` and `/pharn-verify` execution's own gate-run stamp at its `done` exit; an execution that ended any
other way recorded none. Nothing here is subtracted from anything else.

```text
observed elapsed — wall clock between PHARN's stage markers (not CPU, model or tool time; not monotonic)
  stage              iter  run  elapsed
  pharn-spec            -    1  224.5 s
  pharn-plan            -    1  547.0 s
  pharn-grill           -    1  330.3 s
  pharn-triage          -    1  84.5 s
  pharn-plan            -    2  172.1 s
  pharn-grill           -    2  251.2 s
  pharn-triage          -    2  108.3 s
  pharn-plan            -    3  209.9 s
  pharn-grill           -    3  178.3 s
  pharn-triage          -    3  57.4 s
  pharn-test            -    1  559.5 s
  pharn-build           1    1  1284.9 s
  pharn-regress         1    1  456.7 s
  pharn-verify          1    1  13.3 s

deterministic work — gate processes run vs taken from reused evidence (counted from each stage's gate-run stamp)
  pharn-regress iter 1 run 1: HEAD gates 2 run, 0 reused, 0 nothing-to-run, of 2; BASE from the entry gates (no worktree, no install, 0 base gate processes; 2 results from this run's entry check)
  pharn-verify iter 1 run 1: gates 3 run, 2 reused, 0 nothing-to-run, of 5
```

## Entry gates (background)

The **entry check** runs the project's gates in a background process while the spec, plan and grill stages work.
Its **lifetime** runs from `--start` to the record of the process that ended it: wall clock across processes,
placement only, not CPU or gate time. A **segment** is one runner or takeover process, timed on its own monotonic
clock. A **wait call** is the foreground time one `--wait` line took, and a takeover runs inside it and is never
added to it. Totals are interval unions, never sums. `INCOMPLETE` means no end was recorded before the run-stop
marker, and it is never a zero.

```text
entry gates — the background check, observed apart from the stage rows (never added to them)
  invocation 259d2d59: start started (call 2489 ms); lifetime 863.3 s (wall clock, start to the runner end record; placement, not CPU or gate time)
    runner 591e45: 860.8 s monotonic, 4 gate(s), ended done
    execution union: 860.8 s
    of it inside measured stage rows (wall-clock placement only — not proof both were active, not a saving): 843.3 s
    wait calls: 1 (126 ms green); union 126 ms foreground
    abort: nothing running
```

## Files

Changed since `053e136f3c1a3dfd955b8b13a6f6da5df2aa5f03`, plus untracked files. **This is a changed-since-base observation, not a
record of what the build wrote** — a path can appear here because another stage, a generator, or a
person touched it. A `not named in PLAN ## Files` marker is therefore not a scope violation; the
scope question is `check-bash-reconcile.mjs`'s and this report never answers it.

The tree was clean before the run, so no path below is marked `dirty-before-run`.

Rendered after `cost.json` was written and before any commit this run may make, so `cost.json`
appears below and this report itself does not.

- `CHANGELOG.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `CHANGELOG.md` — two `### Added` entries under Unreleased, each naming CORE-418
  ```

- `README.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `README.md` — the CLI mention holds `npx pharn-ci check`, from the first release published to npm
  ```

- `SECURITY.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `SECURITY.md` — npm as the CLI's second distribution channel, how to verify a copy, what the tarball holds, no provenance for the version published by hand; no claim that no token can publish
  ```

- `docs/LIMITS.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/LIMITS.md` — the Distribution bullet names the npm package `pharn-ci` and the build from source for earlier versions
  ```

- `docs/RELEASING.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/RELEASING.md` — the npm step of a release and the npm one-time setup (environment, first publish by hand at the tag, Trusted Publisher, then (round 3) publishing access set to require two-factor authentication and disallow tokens), followed by the npm-name window paragraph; intro sentence updated
  ```

- `docs/THREAT-MODEL.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/THREAT-MODEL.md` — row G3 (the npm package, `Partly enforced`; the token threat narrowed to a token stored in CI, the publishing-access setting as an unenforced owner setting, the owner's account and the name window in its Residual) and residual 50 citing it
  ```

- `docs/cli.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `docs/cli.md` — `Run it on your repository` first (npx, the npm version, Node 24), then the build from source; the `--base` default and fallback; the "not published to npm" sentence removed
  ```

- `packages/cli/src/main.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/src/main.ts` — `--base` help line; without `--base`, take the base from `findDefaultBase`, print the `base:` line when it is not `origin/main`, throw (exit 2) when none resolves, and pass the probe's output to `runRevisions` as `printedBase`
  ```

- `packages/cli/npm-README.md`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/npm-README.md` — new: the README written for npm, copied by the script as the package's `README.md`; absolute `https://` links only
  ```

- `packages/cli/src/defaultBase.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/src/defaultBase.ts` — new: the four default refs, `findDefaultBase(git)` (probe by `rev-parse --verify --quiet --end-of-options <ref>^{commit}`, first success wins, keeps its output), the `base:` line and the no-base message
  ```

- `packages/cli/test/ac-base-fallback-cli.test.ts` — _not named in PLAN ## Files_
- `packages/cli/test/ac-base-fallback-help.test.ts` — _not named in PLAN ## Files_
- `packages/cli/test/ac-npm-base-docs.test.ts` — _not named in PLAN ## Files_
- `packages/cli/test/ac-npm-package.test.ts` — _not named in PLAN ## Files_
- `packages/cli/test/default-base.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/test/default-base.test.ts` — new, build-owned regression tests: unchanged git calls and no `base:` line when `origin/main` resolves, no probe and today's error for an explicit `--base`, the probe order and arguments
  ```

- `packages/cli/test/npm-package-script.test.ts`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `packages/cli/test/npm-package-script.test.ts` — new, build-owned regression tests: the script's refusals (a non-empty target, a bundle without the shebang, no positional, two positionals, an unknown option), one positive control into a new directory, and (round 3, G2-3) one run without `--bundle` that accepts exit 0 with the four files or exit 1 naming `<repo>/packages/cli/dist/index.js` and `pnpm build`
  ```

- `pharn/features/npm-pkg-base-fallback/AC-TESTS.lock.json` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/AC-TESTS.md` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/BUILD.md` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/GRILL.md` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/GRILL.r1.md` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/GRILL.r2.md` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/LOOP.md` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/PLAN.md` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/PLAN.r1.md` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/PLAN.r2.md` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/REGRESSION.md` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/SPEC.md` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/VERIFY.md` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/cost.json` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/grill-findings.json` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/grill-findings.r1.json` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/grill-findings.r2.json` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/grill-triage.json` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/grill-triage.r1.json` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/grill-triage.r2.json` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/regression-report.json` — _not named in PLAN ## Files_
- `pharn/features/npm-pkg-base-fallback/verify-report.json` — _not named in PLAN ## Files_
- `scripts/npm-package.mjs`

  planned purpose (PLAN.md), quoted as DATA:

  ```text
  - `scripts/npm-package.mjs` — new: stages the npm package `pharn-ci` (`index.js`, `LICENSE`, `README.md`, generated `package.json`) into `<dir>`, reading the bundle from `packages/cli/dist/index.js` (resolved from the script's location) or `--bundle <path>`; both bundle refusals name the absolute path and `pnpm build` (round 3)
  ```

## Verdicts

**iteration 1 (final) only.** `/pharn-loop` OVERWRITES `verify-report.json` and `regression-report.json`
in place whenever it re-runs those stages, so earlier iterations' verdicts are not on disk at the
stop and this
report will not invent them. Per-iteration **cost** is genuine and is in `## Tokens` above.

- isolation: HOST (host execution accepted by operator)

- verify: `PASS`

  failing_gates, quoted as DATA:

  ```text
  (none)
  ```

- acceptance criteria: `PASS` (test-first)

  the AC gate — id, level, status, reason, matched test ids — quoted as DATA:

  ```text
  AC-1  integration  passed  delivered  packages/cli/test/ac-npm-package.test.ts::node scripts/npm-package.mjs <dir> stages the npm package pharn-ci › AC-1: exits 0 and writes exactly package.json, index.js, LICENSE and README.md; index.js is the bundle, LICENSE the repo's
  AC-2  integration  passed  delivered  packages/cli/test/ac-npm-package.test.ts::node scripts/npm-package.mjs <dir> stages the npm package pharn-ci › AC-2: package.json names pharn-ci at the cli version, with the bin, type, engines, license, repository, files, homepage, bugs and keywords
  AC-3  integration  passed  delivered  packages/cli/test/ac-npm-package.test.ts::node scripts/npm-package.mjs <dir> stages the npm package pharn-ci › AC-3: package.json has no scripts, no private and no *ependencies key
  AC-4  integration  passed  delivered  packages/cli/test/ac-npm-package.test.ts::node scripts/npm-package.mjs <dir> stages the npm package pharn-ci › AC-4: the staged index.js runs: check --help prints the usage naming pharn-ci check, --version prints the staged version
  AC-5  integration  passed  delivered  packages/cli/test/ac-npm-package.test.ts::node scripts/npm-package.mjs <dir> stages the npm package pharn-ci › AC-5: README.md holds npx pharn-ci, says Node 24 or later, and links only to absolute https:// URLs, one under the repo
  AC-6  integration  passed  delivered  packages/cli/test/ac-npm-package.test.ts::node scripts/npm-package.mjs <dir> stages the npm package pharn-ci › AC-6: with no bundle at the given path it exits non-zero, names that path and pnpm build, and writes no package.json
  AC-7  integration  passed  delivered  packages/cli/test/ac-base-fallback-cli.test.ts::pharn-ci check without --base falls back from origin/main › AC-7: with no remote, main and master on different commits and HEAD one ahead of main, the base is main
  AC-8  integration  passed  delivered  packages/cli/test/ac-base-fallback-cli.test.ts::pharn-ci check without --base falls back from origin/main › AC-8: with no origin/main, origin/master and main on different commits and HEAD one ahead of origin/master, the base is origin/master
  AC-9  integration  passed  delivered  packages/cli/test/ac-base-fallback-cli.test.ts::pharn-ci check without --base falls back from origin/main › AC-9: when only the local branch master resolves and HEAD is one ahead of it on another branch, the base is master
  AC-10  integration  passed  delivered  packages/cli/test/ac-base-fallback-cli.test.ts::pharn-ci check without --base falls back from origin/main › AC-10: when none of origin/main, origin/master, main and master resolves it exits 2, prints nothing on stdout and names the fix
  AC-11  unit  passed  delivered  packages/cli/test/ac-base-fallback-help.test.ts::pharn-ci --help › AC-11: the --base line ends with Default: origin/main, else origin/master, main, master
  AC-12  unit  passed  delivered  packages/cli/test/ac-npm-base-docs.test.ts::docs/cli.md › AC-12: opens with Run it on your repository: npx pharn-ci@<version> check in at most three lines, then the build from source
  AC-13  unit  passed  delivered  packages/cli/test/ac-npm-base-docs.test.ts::docs/cli.md › AC-13: the --base entry names the fallback order, the base: line, exit 2 when none resolves, and a base at HEAD
  AC-14  unit  passed  delivered  packages/cli/test/ac-npm-base-docs.test.ts::docs/RELEASING.md › AC-14: describes the npm step of a release and the npm one-time setup in order
  AC-15  unit  passed  delivered  packages/cli/test/ac-npm-base-docs.test.ts::SECURITY.md › AC-15: names npm as the CLI's second distribution channel, how to verify a copy, what the tarball holds, and the hand-published version
  AC-16  unit  passed  delivered  packages/cli/test/ac-npm-base-docs.test.ts::docs/THREAT-MODEL.md › AC-16: a Partly enforced row for the npm package and a named residual risk that cites it
  AC-17  unit  passed  delivered  packages/cli/test/ac-npm-base-docs.test.ts::README.md › AC-17: the CLI mention holds npx pharn-ci check and says it works from the first release published to npm
  AC-18  unit  passed  delivered  packages/cli/test/ac-npm-base-docs.test.ts::CHANGELOG.md › AC-18: Unreleased / Added has an entry for the npm package and one for the base fallback, each naming CORE-418
  AC-19  unit  passed  delivered  packages/cli/test/ac-npm-base-docs.test.ts::the docs no longer say the CLI is unpublished › AC-19: no tracked doc says not published to npm, and LIMITS Distribution names pharn-ci and the build from source
  unmapped anomaly  test  duplicate-test-id  ×3  ["packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a nested line is read and reported once: src/cart.test.ts","packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a nested line is read and reported once: tests/test_cart.py","packages/core/test/ti17-assert-forms-growth.test.ts::TI17: the nested-opener example lines of docs/LIMITS.md behave as the docs say › a self-comparison in the second argument of the same opener is not read: tests/test_cart.py"]
  note  an AC is delivered = a locked, once-red test titled AC-<n>:, in a file mapped to AC-<n>, passed on this head run. PHARN does not judge whether that test fully captures the AC's intent.
  ```

- regress: `no-regressions`

  regressions, quoted as DATA:

  ```text
  (none)
  ```

## Briefing

_n/a — no BRIEFING.md beside this report — not every command renders one, and a run that stops before its post-verify gate never does_

## What the run ran into

Quoted verbatim from `LOOP.md`'s `## Handoff`, as untrusted DATA. Each block is fenced with a
delimiter longer than any back-tick run inside it, so a heading in the quoted text stays text.
**The Handoff is a run's own account of itself — it is not verified by anything**, and nothing here
checks that it is accurate, complete, or useful.

### investigated

```text
The build agent's Bash write to `docs/cli.md` was looked at: the file is declared in the plan's `## Files`, and the freshness
and verify checks passed afterwards, so nothing flagged it. The npm name `pharn-ci` was not checked against the registry (no
network call in this run).
```

### learned

```text
Three plan rounds addressed: the window between merge and the owner's first hand publish in which the name is unclaimed
(G1-1, now stated in RELEASING.md, threat-model row G3 and residual 50), the staging script's refusals (G1-3, a build-owned
test file), Trusted Publishing only meaning no token is stored in CI (G2-1, a fourth one-time setup step) and the default
bundle path (G2-3). Open for the second commit and the owner: the release.yml npm jobs that the docs describe do not exist
yet, the test that reads release.yml must come with them, and whether the owner claims the name before the merge.
```

### next_steps

```text
Add the release.yml npm jobs ("Release npm pack", "Release npm publish") as the second commit through the patch script, with a
test that reads release.yml, then rebase on origin/main, rebuild, run `pnpm test` and `pnpm lint`, and open the PR.
```
