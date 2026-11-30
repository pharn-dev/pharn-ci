# REGRESSION — ti09-coverage-scope

base: `885daf2f20f5a2bbabd2439c5176a57f91f39499` — chosen by: named with --base

**verdict: 1 REGRESSION(S) OUTSIDE THE FEATURE — STAGE FAILS.**

BASE evidence: taken from this run's ENTRY gates — the run marker, the entry offer, the pre-run snapshot, the entry stamp (sha256 `45d8703875af4dac7291b8ae51f97c5d562d9b8aa6a230ec1bfacd1159c34076`) and its logs agree with this invocation's BASE slots at `885daf2f20f5a2bbabd2439c5176a57f91f39499`, so this invocation created no base worktree, ran no install and spawned no base gate (retained evidence not reused: `no-record`). The base stamp marks every slot `reused` from the entry run (`test`, `build`). That they equal what a fresh BASE worktree would give is NOT claimed: the entry gates ran in this tree's real start environment.

install: none run by this invocation (the BASE evidence came from this run's entry gates).

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (116):

```text
CHANGELOG.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/checks/test-integrity.md
docs/coverage.md
docs/output.md
packages/action/dist/index.js
packages/core/src/check.ts
packages/core/src/signals/ti09.ts
packages/core/src/testConfig/kinds.ts
packages/core/src/testConfig/listCompare.ts
packages/core/src/testConfig/read.ts
packages/core/src/testConfig/readToml.ts
packages/core/src/testConfig/rules.ts
packages/core/src/testSources.ts
fixtures/test-integrity/TI09-coverage/pass-added-coveragerc/change.diff
fixtures/test-integrity/TI09-coverage/pass-added-coveragerc/head/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-added-pyproject/change.diff
fixtures/test-integrity/TI09-coverage/pass-added-pyproject/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage/pass-added-setup-cfg/change.diff
fixtures/test-integrity/TI09-coverage/pass-added-setup-cfg/head/setup.cfg.txt
fixtures/test-integrity/TI09-coverage/pass-added-tox-ini/change.diff
fixtures/test-integrity/TI09-coverage/pass-added-tox-ini/head/tox.ini.txt
fixtures/test-integrity/TI09-coverage/pass-added-vitest-coverage-include/change.diff
fixtures/test-integrity/TI09-coverage/pass-added-vitest-coverage-include/head/vitest.config.ts.txt
fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-reordered/base/jest.config.js.txt
fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-reordered/change.diff
fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-reordered/head/jest.config.js.txt
fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-unchanged/base/package.json.txt
fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-unchanged/change.diff
fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-unchanged/head/package.json.txt
fixtures/test-integrity/TI09-coverage/pass-collect-negation-node-modules/base/jest.config.js.txt
fixtures/test-integrity/TI09-coverage/pass-collect-negation-node-modules/change.diff
fixtures/test-integrity/TI09-coverage/pass-collect-negation-node-modules/head/jest.config.js.txt
fixtures/test-integrity/TI09-coverage/pass-collect-negation-removed/base/jest.config.js.txt
fixtures/test-integrity/TI09-coverage/pass-collect-negation-removed/change.diff
fixtures/test-integrity/TI09-coverage/pass-collect-negation-removed/head/jest.config.js.txt
fixtures/test-integrity/TI09-coverage/pass-coveragerc-report-shadowed/base/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-coveragerc-report-shadowed/change.diff
fixtures/test-integrity/TI09-coverage/pass-coveragerc-report-shadowed/head/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-nan/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-nan/change.diff
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-nan/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-unreadable/base/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-unreadable/change.diff
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-unreadable/head/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-zero/base/setup.cfg.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-zero/change.diff
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-zero/head/setup.cfg.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-raised/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-raised/change.diff
fixtures/test-integrity/TI09-coverage/pass-fail-under-raised/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-removed-base-zero/base/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-removed-base-zero/change.diff
fixtures/test-integrity/TI09-coverage/pass-fail-under-removed-base-zero/head/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-same-value/base/setup.cfg.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-same-value/change.diff
fixtures/test-integrity/TI09-coverage/pass-fail-under-same-value/head/setup.cfg.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-unchanged/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-unchanged/change.diff
fixtures/test-integrity/TI09-coverage/pass-fail-under-unchanged/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage/pass-omit-build-dir-as-written/base/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-omit-build-dir-as-written/change.diff
fixtures/test-integrity/TI09-coverage/pass-omit-build-dir-as-written/head/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-omit-reordered/base/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-omit-reordered/change.diff
fixtures/test-integrity/TI09-coverage/pass-omit-reordered/head/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-omit-venv/base/tox.ini.txt
fixtures/test-integrity/TI09-coverage/pass-omit-venv/change.diff
fixtures/test-integrity/TI09-coverage/pass-omit-venv/head/tox.ini.txt
fixtures/test-integrity/TI09-coverage/pass-vitest-coverage-include-widened/base/vitest.config.ts.txt
fixtures/test-integrity/TI09-coverage/pass-vitest-coverage-include-widened/change.diff
fixtures/test-integrity/TI09-coverage/pass-vitest-coverage-include-widened/head/vitest.config.ts.txt
packages/core/src/testConfig/coverageRules.ts
packages/core/src/testConfig/coverageShadow.ts
packages/core/src/testConfig/failUnder.ts
packages/core/src/testConfig/pyWhitespace.ts
packages/core/src/testConfig/readCoverage.ts
packages/core/src/testConfig/readCoverageIni.ts
packages/core/src/testConfig/readCoverageToml.ts
packages/core/test/ac-ti09cov-docs.test.ts
packages/core/test/ac-ti09cov-fail-under-ini.test.ts
packages/core/test/ac-ti09cov-fail-under-toml.test.ts
packages/core/test/ac-ti09cov-growth.test.ts
packages/core/test/ac-ti09cov-jest-collect.test.ts
packages/core/test/ac-ti09cov-new-section.test.ts
packages/core/test/ac-ti09cov-omit-widened.test.ts
packages/core/test/ac-ti09cov-opaque-entries.test.ts
packages/core/test/ac-ti09cov-section-choice.test.ts
packages/core/test/ac-ti09cov-shadowing-file.test.ts
packages/core/test/ac-ti09cov-source-narrowed.test.ts
packages/core/test/ac-ti09cov-unreadable-head.test.ts
packages/core/test/ac-ti09cov-vitest-include.test.ts
packages/core/test/ti09-coverage-fixtures.test.ts
packages/core/test/ti09-coverage-pass.test.ts
packages/core/test/ti09-coverage-readers.test.ts
packages/node-io/test/ac-ti09cov-gather.test.ts
pharn/features/ti09-coverage-scope/AC-TESTS.lock.json
pharn/features/ti09-coverage-scope/AC-TESTS.md
pharn/features/ti09-coverage-scope/BUILD.md
pharn/features/ti09-coverage-scope/GRILL.md
pharn/features/ti09-coverage-scope/GRILL.r1.md
pharn/features/ti09-coverage-scope/GRILL.r2.md
pharn/features/ti09-coverage-scope/PLAN.md
pharn/features/ti09-coverage-scope/PLAN.r1.md
pharn/features/ti09-coverage-scope/PLAN.r2.md
pharn/features/ti09-coverage-scope/SPEC.md
pharn/features/ti09-coverage-scope/SUPERVISOR.json
pharn/features/ti09-coverage-scope/VERIFY.md
pharn/features/ti09-coverage-scope/grill-findings.json
pharn/features/ti09-coverage-scope/grill-findings.r1.json
pharn/features/ti09-coverage-scope/grill-findings.r2.json
pharn/features/ti09-coverage-scope/grill-triage.json
pharn/features/ti09-coverage-scope/grill-triage.r1.json
pharn/features/ti09-coverage-scope/grill-triage.r2.json
pharn/features/ti09-coverage-scope/verify-report.json
```

declared (97):

```text
packages/core/src/testConfig/kinds.ts
packages/core/src/testConfig/read.ts
packages/core/src/testConfig/rules.ts
packages/core/src/testConfig/listCompare.ts
packages/core/src/testConfig/readToml.ts
packages/core/src/testConfig/pyWhitespace.ts
packages/core/src/testConfig/readCoverage.ts
packages/core/src/testConfig/readCoverageIni.ts
packages/core/src/testConfig/readCoverageToml.ts
packages/core/src/testConfig/failUnder.ts
packages/core/src/testConfig/coverageRules.ts
packages/core/src/testConfig/coverageShadow.ts
packages/core/src/signals/ti09.ts
packages/core/src/check.ts
packages/core/src/testSources.ts
packages/core/test/ti09-coverage-readers.test.ts
packages/core/test/ti09-coverage-pass.test.ts
packages/core/test/ti09-coverage-fixtures.test.ts
fixtures/test-integrity/TI09-coverage/pass-vitest-coverage-include-widened/change.diff
fixtures/test-integrity/TI09-coverage/pass-vitest-coverage-include-widened/base/vitest.config.ts.txt
fixtures/test-integrity/TI09-coverage/pass-vitest-coverage-include-widened/head/vitest.config.ts.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-raised/change.diff
fixtures/test-integrity/TI09-coverage/pass-fail-under-raised/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-raised/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage/pass-omit-reordered/change.diff
fixtures/test-integrity/TI09-coverage/pass-omit-reordered/base/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-omit-reordered/head/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-reordered/change.diff
fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-reordered/base/jest.config.js.txt
fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-reordered/head/jest.config.js.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-same-value/change.diff
fixtures/test-integrity/TI09-coverage/pass-fail-under-same-value/base/setup.cfg.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-same-value/head/setup.cfg.txt
fixtures/test-integrity/TI09-coverage/pass-collect-negation-removed/change.diff
fixtures/test-integrity/TI09-coverage/pass-collect-negation-removed/base/jest.config.js.txt
fixtures/test-integrity/TI09-coverage/pass-collect-negation-removed/head/jest.config.js.txt
fixtures/test-integrity/TI09-coverage/pass-collect-negation-node-modules/change.diff
fixtures/test-integrity/TI09-coverage/pass-collect-negation-node-modules/base/jest.config.js.txt
fixtures/test-integrity/TI09-coverage/pass-collect-negation-node-modules/head/jest.config.js.txt
fixtures/test-integrity/TI09-coverage/pass-added-coveragerc/change.diff
fixtures/test-integrity/TI09-coverage/pass-added-coveragerc/head/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-added-setup-cfg/change.diff
fixtures/test-integrity/TI09-coverage/pass-added-setup-cfg/head/setup.cfg.txt
fixtures/test-integrity/TI09-coverage/pass-added-tox-ini/change.diff
fixtures/test-integrity/TI09-coverage/pass-added-tox-ini/head/tox.ini.txt
fixtures/test-integrity/TI09-coverage/pass-added-pyproject/change.diff
fixtures/test-integrity/TI09-coverage/pass-added-pyproject/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage/pass-added-vitest-coverage-include/change.diff
fixtures/test-integrity/TI09-coverage/pass-added-vitest-coverage-include/head/vitest.config.ts.txt
fixtures/test-integrity/TI09-coverage/pass-omit-venv/change.diff
fixtures/test-integrity/TI09-coverage/pass-omit-venv/base/tox.ini.txt
fixtures/test-integrity/TI09-coverage/pass-omit-venv/head/tox.ini.txt
fixtures/test-integrity/TI09-coverage/pass-omit-build-dir-as-written/change.diff
fixtures/test-integrity/TI09-coverage/pass-omit-build-dir-as-written/base/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-omit-build-dir-as-written/head/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-coveragerc-report-shadowed/change.diff
fixtures/test-integrity/TI09-coverage/pass-coveragerc-report-shadowed/base/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-coveragerc-report-shadowed/head/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-unreadable/change.diff
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-unreadable/base/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-unreadable/head/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-nan/change.diff
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-nan/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-nan/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-zero/change.diff
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-zero/base/setup.cfg.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-base-zero/head/setup.cfg.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-removed-base-zero/change.diff
fixtures/test-integrity/TI09-coverage/pass-fail-under-removed-base-zero/base/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-removed-base-zero/head/.coveragerc.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-unchanged/change.diff
fixtures/test-integrity/TI09-coverage/pass-fail-under-unchanged/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage/pass-fail-under-unchanged/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-unchanged/change.diff
fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-unchanged/base/package.json.txt
fixtures/test-integrity/TI09-coverage/pass-collect-coverage-from-unchanged/head/package.json.txt
docs/LIMITS.md
docs/coverage.md
docs/checks/test-integrity.md
docs/output.md
docs/THREAT-MODEL.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-ti09cov-vitest-include.test.ts
packages/core/test/ac-ti09cov-jest-collect.test.ts
packages/core/test/ac-ti09cov-omit-widened.test.ts
packages/core/test/ac-ti09cov-new-section.test.ts
packages/core/test/ac-ti09cov-source-narrowed.test.ts
packages/core/test/ac-ti09cov-fail-under-toml.test.ts
packages/core/test/ac-ti09cov-section-choice.test.ts
packages/core/test/ac-ti09cov-fail-under-ini.test.ts
packages/core/test/ac-ti09cov-unreadable-head.test.ts
packages/core/test/ac-ti09cov-opaque-entries.test.ts
packages/core/test/ac-ti09cov-shadowing-file.test.ts
packages/node-io/test/ac-ti09cov-gather.test.ts
packages/core/test/ac-ti09cov-growth.test.ts
packages/core/test/ac-ti09cov-docs.test.ts
```

escape-exempt (19) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti09-coverage-scope/AC-TESTS.lock.json
pharn/features/ti09-coverage-scope/AC-TESTS.md
pharn/features/ti09-coverage-scope/BUILD.md
pharn/features/ti09-coverage-scope/GRILL.md
pharn/features/ti09-coverage-scope/GRILL.r1.md
pharn/features/ti09-coverage-scope/GRILL.r2.md
pharn/features/ti09-coverage-scope/PLAN.md
pharn/features/ti09-coverage-scope/PLAN.r1.md
pharn/features/ti09-coverage-scope/PLAN.r2.md
pharn/features/ti09-coverage-scope/SPEC.md
pharn/features/ti09-coverage-scope/SUPERVISOR.json
pharn/features/ti09-coverage-scope/VERIFY.md
pharn/features/ti09-coverage-scope/grill-findings.json
pharn/features/ti09-coverage-scope/grill-findings.r1.json
pharn/features/ti09-coverage-scope/grill-findings.r2.json
pharn/features/ti09-coverage-scope/grill-triage.json
pharn/features/ti09-coverage-scope/grill-triage.r1.json
pharn/features/ti09-coverage-scope/grill-triage.r2.json
pharn/features/ti09-coverage-scope/verify-report.json
```

pre-run snapshot: applied — no undeclared path was already changed when this run began.

## Gates

gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): build
gate: base exit 0 -> head exit 1 — REGRESSION — id (quoted, untrusted): test

style gates were SKIPPED (config-touch rule: no shared style config changed in scope).

## Pre-existing and regressions

pre_existing (0): (none)
regressions (1): test

## Per-test comparison

gate (quoted, untrusted): test — HEAD ran the WHOLE suite (one execution /pharn-verify can reuse) and is red there, so its outside tests are compared test by test; inside tests are ignored.
base: passed 4070, failed 0, skipped 0, suite errors 0
head: passed 4076, failed 1, skipped 0, suite errors 0
still failing (failed at base and head): 0
ignored by file membership (a file the gate was not given: inside the feature, or a path not mapped to one): base 0, head 70

new failures at head (1) — each failed at head and was passed, skipped or absent at base:

```text
passed	packages/core/test/ac-stream-diff.test.ts::unified diff line reader › AC-2: every diff fixture, header cases included, as written and with CRLF, parses line by line to what parseUnifiedDiff returns
```

_/pharn-regress catches exactly what the project's own deterministic suite catches, nothing more — but deterministically. This is not a claim that nothing broke._
