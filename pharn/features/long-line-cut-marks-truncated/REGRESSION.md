# REGRESSION — long-line-cut-marks-truncated

base: `33ebb9d574a3bd368042af90bc2daeae82264df2` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: taken from this run's ENTRY gates — the run marker, the entry offer, the pre-run snapshot, the entry stamp (sha256 `1e5984ef3f7c8b03d0774a8dc14132aae58e3f482d56801aaf634298e10d609a`) and its logs agree with this invocation's BASE slots at `33ebb9d574a3bd368042af90bc2daeae82264df2`, so this invocation created no base worktree, ran no install and spawned no base gate (retained evidence not reused: `no-record`). The base stamp marks every slot `reused` from the entry run (`test`, `build`). That they equal what a fresh BASE worktree would give is NOT claimed: the entry gates ran in this tree's real start environment.

install: none run by this invocation (the BASE evidence came from this run's entry gates).

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (33):

```text
CHANGELOG.md
docs/LIMITS.md
docs/checks/test-integrity.md
docs/output.md
packages/action/dist/index.js
packages/action/src/run.ts
packages/cli/src/main.ts
packages/core/src/check.ts
packages/core/src/diff/unified.ts
packages/core/src/report.ts
packages/core/src/signals/signalFiles.ts
packages/core/src/signals/ti01.ts
packages/core/src/signals/ti14.ts
packages/node-io/src/configFile.ts
packages/action/test/ac-long-line-cut-action.test.ts
packages/cli/test/ac-long-line-cut-cli.test.ts
packages/core/test/ac-long-line-cut-docs.test.ts
packages/core/test/ac-long-line-cut.test.ts
packages/core/test/diff-long-line-cut.test.ts
packages/core/test/ti14-exclude-copies.test.ts
packages/node-io/test/config-base-exclude.test.ts
pharn/features/long-line-cut-marks-truncated/AC-TESTS.lock.json
pharn/features/long-line-cut-marks-truncated/AC-TESTS.md
pharn/features/long-line-cut-marks-truncated/BUILD.md
pharn/features/long-line-cut-marks-truncated/GRILL.md
pharn/features/long-line-cut-marks-truncated/GRILL.r1.md
pharn/features/long-line-cut-marks-truncated/PLAN.md
pharn/features/long-line-cut-marks-truncated/PLAN.r1.md
pharn/features/long-line-cut-marks-truncated/SPEC.md
pharn/features/long-line-cut-marks-truncated/grill-findings.json
pharn/features/long-line-cut-marks-truncated/grill-findings.r1.json
pharn/features/long-line-cut-marks-truncated/grill-triage.json
pharn/features/long-line-cut-marks-truncated/grill-triage.r1.json
```

declared (21):

```text
packages/core/src/diff/unified.ts
packages/core/src/signals/signalFiles.ts
packages/core/src/signals/ti01.ts
packages/core/src/signals/ti14.ts
packages/core/src/check.ts
packages/core/src/report.ts
packages/node-io/src/configFile.ts
packages/cli/src/main.ts
packages/action/src/run.ts
packages/action/dist/index.js
packages/core/test/diff-long-line-cut.test.ts
packages/core/test/ti14-exclude-copies.test.ts
packages/node-io/test/config-base-exclude.test.ts
docs/LIMITS.md
docs/output.md
docs/checks/test-integrity.md
CHANGELOG.md
packages/core/test/ac-long-line-cut.test.ts
packages/core/test/ac-long-line-cut-docs.test.ts
packages/cli/test/ac-long-line-cut-cli.test.ts
packages/action/test/ac-long-line-cut-action.test.ts
```

escape-exempt (12) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/long-line-cut-marks-truncated/AC-TESTS.lock.json
pharn/features/long-line-cut-marks-truncated/AC-TESTS.md
pharn/features/long-line-cut-marks-truncated/BUILD.md
pharn/features/long-line-cut-marks-truncated/GRILL.md
pharn/features/long-line-cut-marks-truncated/GRILL.r1.md
pharn/features/long-line-cut-marks-truncated/PLAN.md
pharn/features/long-line-cut-marks-truncated/PLAN.r1.md
pharn/features/long-line-cut-marks-truncated/SPEC.md
pharn/features/long-line-cut-marks-truncated/grill-findings.json
pharn/features/long-line-cut-marks-truncated/grill-findings.r1.json
pharn/features/long-line-cut-marks-truncated/grill-triage.json
pharn/features/long-line-cut-marks-truncated/grill-triage.r1.json
```

pre-run snapshot: applied — no undeclared path was already changed when this run began.

## Gates

gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): build
gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): test

style gates were SKIPPED (config-touch rule: no shared style config changed in scope).

## Pre-existing and regressions

pre_existing (0): (none)
regressions (0): (none)

_/pharn-regress catches exactly what the project's own deterministic suite catches, nothing more — but deterministically. This is not a claim that nothing broke._
