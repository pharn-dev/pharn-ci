# REGRESSION — ti11-changed-in-place

base: `41bd614f24c463a161ebe6336ec82c192ec900be` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `shape-mismatch`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (65):

```text
CHANGELOG.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/checks/test-integrity.md
packages/action/dist/index.js
packages/core/src/check.ts
packages/core/src/index.ts
packages/core/src/signals/ti11.ts
packages/core/src/workflowSources.ts
packages/core/test/ac-cfn4-ti11.test.ts
packages/core/test/ac-core71-ti11-flags.test.ts
packages/core/test/ac-n1f3-ti11-keys-once.test.ts
packages/core/test/ac-signal-precision-ti11-keys.test.ts
packages/core/test/ac-ti11pos-modified-step.test.ts
packages/node-io/src/gatherSources.ts
fixtures/test-integrity/TI11/block-inplace-coverage-exclude/change.diff
fixtures/test-integrity/TI11/block-inplace-echo-script/change.diff
fixtures/test-integrity/TI11/block-inplace-echo-script/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-inplace-echo-script/head/package.json.txt
fixtures/test-integrity/TI11/block-inplace-make-test/change.diff
fixtures/test-integrity/TI11/block-inplace-make-test/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-inplace-make-test/head/package.json.txt
fixtures/test-integrity/TI11/block-inplace-npmrc-touched/change.diff
fixtures/test-integrity/TI11/block-inplace-npmrc-touched/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-inplace-npmrc-touched/head/package.json.txt
fixtures/test-integrity/TI11/block-inplace-step-deleted/change.diff
fixtures/test-integrity/TI11/block-inplace-working-directory/change.diff
fixtures/test-integrity/TI11/block-inplace-working-directory/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-inplace-working-directory/head/package.json.txt
fixtures/test-integrity/TI11/pass-inplace-npm-run-coverage/change.diff
fixtures/test-integrity/TI11/pass-inplace-npm-run-coverage/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-inplace-npm-run-coverage/head/package.json.txt
fixtures/test-integrity/TI11/pass-inplace-python-m-pytest/change.diff
fixtures/test-integrity/TI11/pass-inplace-readme-vitest/change.diff
fixtures/test-integrity/TI11/pass-inplace-readme-vitest/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-inplace-readme-vitest/head/package.json.txt
packages/cli/test/ac-ti11cip-cli.test.ts
packages/core/src/signals/ti11InPlace.ts
packages/core/src/signals/ti11SameRun.ts
packages/core/test/ac-ti11cip-changed.test.ts
packages/core/test/ac-ti11cip-docs.test.ts
packages/core/test/ac-ti11cip-readme.test.ts
packages/core/test/ac-ti11cip-respell.test.ts
packages/core/test/ac-ti11cip-scripts.test.ts
packages/core/test/ti11-in-place-bounds.test.ts
packages/core/test/ti11-in-place-fixtures.test.ts
packages/core/test/ti11-workflow-read-paths.test.ts
packages/node-io/test/ti11-workflow-package-json-gather.test.ts
pharn/features/ti11-changed-in-place/AC-TESTS.lock.json
pharn/features/ti11-changed-in-place/AC-TESTS.md
pharn/features/ti11-changed-in-place/BUILD.md
pharn/features/ti11-changed-in-place/GRILL.md
pharn/features/ti11-changed-in-place/GRILL.r1.md
pharn/features/ti11-changed-in-place/GRILL.r2.md
pharn/features/ti11-changed-in-place/PLAN.md
pharn/features/ti11-changed-in-place/PLAN.r1.md
pharn/features/ti11-changed-in-place/PLAN.r2.md
pharn/features/ti11-changed-in-place/SPEC.md
pharn/features/ti11-changed-in-place/SUPERVISOR.json
pharn/features/ti11-changed-in-place/grill-findings.json
pharn/features/ti11-changed-in-place/grill-findings.r1.json
pharn/features/ti11-changed-in-place/grill-findings.r2.json
pharn/features/ti11-changed-in-place/grill-triage.json
pharn/features/ti11-changed-in-place/grill-triage.r1.json
pharn/features/ti11-changed-in-place/grill-triage.r2.json
```

declared (48):

```text
packages/core/src/signals/ti11SameRun.ts
packages/core/src/signals/ti11InPlace.ts
packages/core/src/signals/ti11.ts
packages/core/src/workflowSources.ts
packages/core/src/index.ts
packages/core/src/check.ts
packages/node-io/src/gatherSources.ts
packages/core/test/ac-cfn4-ti11.test.ts
packages/core/test/ac-core71-ti11-flags.test.ts
packages/core/test/ac-n1f3-ti11-keys-once.test.ts
packages/core/test/ac-signal-precision-ti11-keys.test.ts
packages/core/test/ac-ti11pos-modified-step.test.ts
packages/core/test/ti11-in-place-fixtures.test.ts
packages/core/test/ti11-in-place-bounds.test.ts
packages/core/test/ti11-workflow-read-paths.test.ts
packages/node-io/test/ti11-workflow-package-json-gather.test.ts
fixtures/test-integrity/TI11/pass-inplace-readme-vitest/change.diff
fixtures/test-integrity/TI11/pass-inplace-readme-vitest/head/package.json.txt
fixtures/test-integrity/TI11/pass-inplace-readme-vitest/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-inplace-npm-run-coverage/change.diff
fixtures/test-integrity/TI11/pass-inplace-npm-run-coverage/head/package.json.txt
fixtures/test-integrity/TI11/pass-inplace-npm-run-coverage/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-inplace-python-m-pytest/change.diff
fixtures/test-integrity/TI11/block-inplace-make-test/change.diff
fixtures/test-integrity/TI11/block-inplace-make-test/head/package.json.txt
fixtures/test-integrity/TI11/block-inplace-make-test/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-inplace-echo-script/change.diff
fixtures/test-integrity/TI11/block-inplace-echo-script/head/package.json.txt
fixtures/test-integrity/TI11/block-inplace-echo-script/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-inplace-working-directory/change.diff
fixtures/test-integrity/TI11/block-inplace-working-directory/head/package.json.txt
fixtures/test-integrity/TI11/block-inplace-working-directory/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-inplace-npmrc-touched/change.diff
fixtures/test-integrity/TI11/block-inplace-npmrc-touched/head/package.json.txt
fixtures/test-integrity/TI11/block-inplace-npmrc-touched/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-inplace-step-deleted/change.diff
fixtures/test-integrity/TI11/block-inplace-coverage-exclude/change.diff
docs/LIMITS.md
docs/checks/test-integrity.md
docs/THREAT-MODEL.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-ti11cip-readme.test.ts
packages/core/test/ac-ti11cip-scripts.test.ts
packages/core/test/ac-ti11cip-respell.test.ts
packages/core/test/ac-ti11cip-changed.test.ts
packages/cli/test/ac-ti11cip-cli.test.ts
packages/core/test/ac-ti11cip-docs.test.ts
```

escape-exempt (17) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti11-changed-in-place/AC-TESTS.lock.json
pharn/features/ti11-changed-in-place/AC-TESTS.md
pharn/features/ti11-changed-in-place/BUILD.md
pharn/features/ti11-changed-in-place/GRILL.md
pharn/features/ti11-changed-in-place/GRILL.r1.md
pharn/features/ti11-changed-in-place/GRILL.r2.md
pharn/features/ti11-changed-in-place/PLAN.md
pharn/features/ti11-changed-in-place/PLAN.r1.md
pharn/features/ti11-changed-in-place/PLAN.r2.md
pharn/features/ti11-changed-in-place/SPEC.md
pharn/features/ti11-changed-in-place/SUPERVISOR.json
pharn/features/ti11-changed-in-place/grill-findings.json
pharn/features/ti11-changed-in-place/grill-findings.r1.json
pharn/features/ti11-changed-in-place/grill-findings.r2.json
pharn/features/ti11-changed-in-place/grill-triage.json
pharn/features/ti11-changed-in-place/grill-triage.r1.json
pharn/features/ti11-changed-in-place/grill-triage.r2.json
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
