# REGRESSION — positional-test-file-args-ti10-ti11

base: `7add7aecda069c832ea118a6507c9033f19d1d4f` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `shape-mismatch`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (78):

```text
CHANGELOG.md
docs/LIMITS.md
docs/checks/test-integrity.md
docs/output.md
packages/action/dist/index.js
packages/action/test/ac-accept-signoff-regression.test.ts
packages/core/src/signals/ti10.ts
packages/core/src/signals/ti11.ts
packages/core/test/ac-ti0205-regression.test.ts
packages/core/test/ac-ti06-ti12-unchanged.test.ts
fixtures/test-integrity/TI10/block-positional-filter-jest.diff
fixtures/test-integrity/TI10/block-positional-filter-jest.files.txt
fixtures/test-integrity/TI10/block-positional-filter.diff
fixtures/test-integrity/TI10/block-positional-filter.files.txt
fixtures/test-integrity/TI10/pass-config-flag.diff
fixtures/test-integrity/TI10/pass-cov-value.diff
fixtures/test-integrity/TI10/pass-cov-value.files.txt
fixtures/test-integrity/TI10/pass-coverage-flag.diff
fixtures/test-integrity/TI10/pass-kept-full-run.diff
fixtures/test-integrity/TI10/pass-mocha-glob.diff
fixtures/test-integrity/TI10/pass-mocha-glob.files.txt
fixtures/test-integrity/TI10/pass-new-script-key.diff
fixtures/test-integrity/TI10/pass-new-script-key.files.txt
fixtures/test-integrity/TI10/pass-node-test-glob.diff
fixtures/test-integrity/TI10/pass-node-test-glob.files.txt
fixtures/test-integrity/TI10/pass-quoted-name-filter.diff
fixtures/test-integrity/TI10/pass-quoted-name-filter.files.txt
fixtures/test-integrity/TI10/pass-reporter-value.diff
fixtures/test-integrity/TI10/pass-run-subcommand.diff
fixtures/test-integrity/TI10/pass-split-dirs.diff
fixtures/test-integrity/TI10/pass-split-dirs.files.txt
fixtures/test-integrity/TI10/pass-whole-root-dir.diff
fixtures/test-integrity/TI10/pass-whole-root-dir.files.txt
fixtures/test-integrity/TI11/block-modified-positional.diff
fixtures/test-integrity/TI11/pass-added-full-run.diff
fixtures/test-integrity/TI11/pass-added-with-full-run.diff
fixtures/test-integrity/TI11/warn-added-positional.diff
packages/core/src/signals/scriptPositionals.ts
packages/core/test/ac-posargs-docs.test.ts
packages/core/test/ac-posargs-limits.test.ts
packages/core/test/ac-ti10pos-base-excuse.test.ts
packages/core/test/ac-ti10pos-block-filter.test.ts
packages/core/test/ac-ti10pos-cap.test.ts
packages/core/test/ac-ti10pos-cov-value.test.ts
packages/core/test/ac-ti10pos-directories.test.ts
packages/core/test/ac-ti10pos-flag-values.test.ts
packages/core/test/ac-ti10pos-jest-directory.test.ts
packages/core/test/ac-ti10pos-kept-full-run.test.ts
packages/core/test/ac-ti10pos-new-key-fallback.test.ts
packages/core/test/ac-ti10pos-new-key-scripts.test.ts
packages/core/test/ac-ti10pos-no-tracked-tests.test.ts
packages/core/test/ac-ti10pos-pm-flags.test.ts
packages/core/test/ac-ti10pos-pytest-forms.test.ts
packages/core/test/ac-ti10pos-quotes-globs.test.ts
packages/core/test/ac-ti10pos-runners.test.ts
packages/core/test/ac-ti11pos-added-step.test.ts
packages/core/test/ac-ti11pos-excuses.test.ts
packages/core/test/ac-ti11pos-forms.test.ts
packages/core/test/ac-ti11pos-modified-step.test.ts
packages/core/test/ac-ti11pos-one-per-file.test.ts
packages/core/test/ti10-positional-launchers.test.ts
pharn/features/positional-test-file-args-ti10-ti11/AC-TESTS.lock.json
pharn/features/positional-test-file-args-ti10-ti11/AC-TESTS.md
pharn/features/positional-test-file-args-ti10-ti11/BUILD.md
pharn/features/positional-test-file-args-ti10-ti11/GRILL.md
pharn/features/positional-test-file-args-ti10-ti11/GRILL.r1.md
pharn/features/positional-test-file-args-ti10-ti11/GRILL.r2.md
pharn/features/positional-test-file-args-ti10-ti11/PLAN.md
pharn/features/positional-test-file-args-ti10-ti11/PLAN.r1.md
pharn/features/positional-test-file-args-ti10-ti11/PLAN.r2.md
pharn/features/positional-test-file-args-ti10-ti11/SPEC.md
pharn/features/positional-test-file-args-ti10-ti11/SUPERVISOR.json
pharn/features/positional-test-file-args-ti10-ti11/grill-findings.json
pharn/features/positional-test-file-args-ti10-ti11/grill-findings.r1.json
pharn/features/positional-test-file-args-ti10-ti11/grill-findings.r2.json
pharn/features/positional-test-file-args-ti10-ti11/grill-triage.json
pharn/features/positional-test-file-args-ti10-ti11/grill-triage.r1.json
pharn/features/positional-test-file-args-ti10-ti11/grill-triage.r2.json
```

declared (61):

```text
packages/core/src/signals/scriptPositionals.ts
packages/core/src/signals/ti10.ts
packages/core/src/signals/ti11.ts
packages/core/test/ti10-positional-launchers.test.ts
packages/core/test/ac-ti0205-regression.test.ts
packages/core/test/ac-ti06-ti12-unchanged.test.ts
packages/action/test/ac-accept-signoff-regression.test.ts
fixtures/test-integrity/TI10/block-positional-filter.diff
fixtures/test-integrity/TI10/block-positional-filter.files.txt
fixtures/test-integrity/TI10/block-positional-filter-jest.diff
fixtures/test-integrity/TI10/block-positional-filter-jest.files.txt
fixtures/test-integrity/TI10/pass-whole-root-dir.diff
fixtures/test-integrity/TI10/pass-whole-root-dir.files.txt
fixtures/test-integrity/TI10/pass-split-dirs.diff
fixtures/test-integrity/TI10/pass-split-dirs.files.txt
fixtures/test-integrity/TI10/pass-coverage-flag.diff
fixtures/test-integrity/TI10/pass-reporter-value.diff
fixtures/test-integrity/TI10/pass-config-flag.diff
fixtures/test-integrity/TI10/pass-run-subcommand.diff
fixtures/test-integrity/TI10/pass-cov-value.diff
fixtures/test-integrity/TI10/pass-cov-value.files.txt
fixtures/test-integrity/TI10/pass-new-script-key.diff
fixtures/test-integrity/TI10/pass-new-script-key.files.txt
fixtures/test-integrity/TI10/pass-kept-full-run.diff
fixtures/test-integrity/TI10/pass-mocha-glob.diff
fixtures/test-integrity/TI10/pass-mocha-glob.files.txt
fixtures/test-integrity/TI10/pass-node-test-glob.diff
fixtures/test-integrity/TI10/pass-node-test-glob.files.txt
fixtures/test-integrity/TI10/pass-quoted-name-filter.diff
fixtures/test-integrity/TI10/pass-quoted-name-filter.files.txt
fixtures/test-integrity/TI11/warn-added-positional.diff
fixtures/test-integrity/TI11/block-modified-positional.diff
fixtures/test-integrity/TI11/pass-added-full-run.diff
fixtures/test-integrity/TI11/pass-added-with-full-run.diff
docs/LIMITS.md
docs/output.md
docs/checks/test-integrity.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-ti10pos-block-filter.test.ts
packages/core/test/ac-ti10pos-jest-directory.test.ts
packages/core/test/ac-ti10pos-runners.test.ts
packages/core/test/ac-ti10pos-pm-flags.test.ts
packages/core/test/ac-ti10pos-pytest-forms.test.ts
packages/core/test/ac-ti10pos-directories.test.ts
packages/core/test/ac-ti10pos-flag-values.test.ts
packages/core/test/ac-ti10pos-cov-value.test.ts
packages/core/test/ac-ti10pos-new-key-fallback.test.ts
packages/core/test/ac-ti10pos-new-key-scripts.test.ts
packages/core/test/ac-ti10pos-kept-full-run.test.ts
packages/core/test/ac-ti10pos-base-excuse.test.ts
packages/core/test/ac-ti10pos-quotes-globs.test.ts
packages/core/test/ac-ti10pos-no-tracked-tests.test.ts
packages/core/test/ac-ti10pos-cap.test.ts
packages/core/test/ac-ti11pos-added-step.test.ts
packages/core/test/ac-ti11pos-modified-step.test.ts
packages/core/test/ac-ti11pos-excuses.test.ts
packages/core/test/ac-ti11pos-one-per-file.test.ts
packages/core/test/ac-ti11pos-forms.test.ts
packages/core/test/ac-posargs-limits.test.ts
packages/core/test/ac-posargs-docs.test.ts
```

escape-exempt (17) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/positional-test-file-args-ti10-ti11/AC-TESTS.lock.json
pharn/features/positional-test-file-args-ti10-ti11/AC-TESTS.md
pharn/features/positional-test-file-args-ti10-ti11/BUILD.md
pharn/features/positional-test-file-args-ti10-ti11/GRILL.md
pharn/features/positional-test-file-args-ti10-ti11/GRILL.r1.md
pharn/features/positional-test-file-args-ti10-ti11/GRILL.r2.md
pharn/features/positional-test-file-args-ti10-ti11/PLAN.md
pharn/features/positional-test-file-args-ti10-ti11/PLAN.r1.md
pharn/features/positional-test-file-args-ti10-ti11/PLAN.r2.md
pharn/features/positional-test-file-args-ti10-ti11/SPEC.md
pharn/features/positional-test-file-args-ti10-ti11/SUPERVISOR.json
pharn/features/positional-test-file-args-ti10-ti11/grill-findings.json
pharn/features/positional-test-file-args-ti10-ti11/grill-findings.r1.json
pharn/features/positional-test-file-args-ti10-ti11/grill-findings.r2.json
pharn/features/positional-test-file-args-ti10-ti11/grill-triage.json
pharn/features/positional-test-file-args-ti10-ti11/grill-triage.r1.json
pharn/features/positional-test-file-args-ti10-ti11/grill-triage.r2.json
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
