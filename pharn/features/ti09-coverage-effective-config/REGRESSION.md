# REGRESSION — ti09-coverage-effective-config

base: `12ebe52da10c62ed8a5f915de4ba6d2dd5595939` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `shape-mismatch`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (72):

```text
CHANGELOG.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/checks/test-integrity.md
docs/coverage.md
docs/output.md
packages/action/dist/index.js
packages/core/src/check.ts
packages/core/src/index.ts
packages/core/src/signals/ti09.ts
packages/core/src/testConfig/readCoverage.ts
packages/core/src/testConfig/readCoverageIni.ts
packages/core/src/testConfig/readCoverageToml.ts
packages/core/src/testSources.ts
packages/core/test/ti09-coverage-pass.test.ts
packages/node-io/src/gatherSources.ts
packages/node-io/src/testSources.ts
fixtures/test-integrity/TI09-coverage-effective/block-pyproject-coverage-removed/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/block-pyproject-coverage-removed/change.diff
fixtures/test-integrity/TI09-coverage-effective/block-pyproject-coverage-removed/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/block-pyproject-gains-omit/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/block-pyproject-gains-omit/change.diff
fixtures/test-integrity/TI09-coverage-effective/block-pyproject-gains-omit/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/block-setup-cfg-gains-omit/base/setup.cfg.txt
fixtures/test-integrity/TI09-coverage-effective/block-setup-cfg-gains-omit/change.diff
fixtures/test-integrity/TI09-coverage-effective/block-setup-cfg-gains-omit/head/setup.cfg.txt
fixtures/test-integrity/TI09-coverage-effective/block-tox-ini-gains-omit/base/tox.ini.txt
fixtures/test-integrity/TI09-coverage-effective/block-tox-ini-gains-omit/change.diff
fixtures/test-integrity/TI09-coverage-effective/block-tox-ini-gains-omit/head/tox.ini.txt
fixtures/test-integrity/TI09-coverage-effective/pass-pyproject-unrelated-edit/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/pass-pyproject-unrelated-edit/change.diff
fixtures/test-integrity/TI09-coverage-effective/pass-pyproject-unrelated-edit/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/change.diff
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/head/setup.cfg.txt
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/change.diff
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/head/setup.cfg.txt
packages/core/src/signals/ti09Effective.ts
packages/core/src/signals/ti09Shared.ts
packages/core/src/testConfig/coverageOptions.ts
packages/core/src/testConfig/rootCoverage.ts
packages/core/test/ac-ti09eff-added-file.test.ts
packages/core/test/ac-ti09eff-base-unbuilt.test.ts
packages/core/test/ac-ti09eff-deleted-file.test.ts
packages/core/test/ac-ti09eff-docs.test.ts
packages/core/test/ac-ti09eff-head-fail-closed.test.ts
packages/core/test/ac-ti09eff-moved-settings.test.ts
packages/core/test/ac-ti09eff-not-run.test.ts
packages/core/test/ac-ti09eff-renamed.test.ts
packages/core/test/ti09-coverage-effective-fixtures.test.ts
packages/core/test/ti09-coverage-effective.test.ts
packages/node-io/test/ac-ti09eff-gather.test.ts
pharn/features/ti09-coverage-effective-config/AC-TESTS.lock.json
pharn/features/ti09-coverage-effective-config/AC-TESTS.md
pharn/features/ti09-coverage-effective-config/BUILD.md
pharn/features/ti09-coverage-effective-config/GRILL.md
pharn/features/ti09-coverage-effective-config/GRILL.r1.md
pharn/features/ti09-coverage-effective-config/GRILL.r2.md
pharn/features/ti09-coverage-effective-config/PLAN.md
pharn/features/ti09-coverage-effective-config/PLAN.r1.md
pharn/features/ti09-coverage-effective-config/PLAN.r2.md
pharn/features/ti09-coverage-effective-config/SPEC.md
pharn/features/ti09-coverage-effective-config/SUPERVISOR.json
pharn/features/ti09-coverage-effective-config/grill-findings.json
pharn/features/ti09-coverage-effective-config/grill-findings.r1.json
pharn/features/ti09-coverage-effective-config/grill-findings.r2.json
pharn/features/ti09-coverage-effective-config/grill-triage.json
pharn/features/ti09-coverage-effective-config/grill-triage.r1.json
pharn/features/ti09-coverage-effective-config/grill-triage.r2.json
```

declared (55):

```text
packages/core/src/testConfig/rootCoverage.ts
packages/core/src/testConfig/coverageOptions.ts
packages/core/src/testConfig/readCoverage.ts
packages/core/src/testConfig/readCoverageIni.ts
packages/core/src/testConfig/readCoverageToml.ts
packages/core/src/signals/ti09Shared.ts
packages/core/src/signals/ti09Effective.ts
packages/core/src/signals/ti09.ts
packages/core/src/check.ts
packages/core/src/testSources.ts
packages/core/src/index.ts
packages/node-io/src/testSources.ts
packages/node-io/src/gatherSources.ts
packages/core/test/ti09-coverage-pass.test.ts
packages/core/test/ti09-coverage-effective.test.ts
packages/core/test/ti09-coverage-effective-fixtures.test.ts
fixtures/test-integrity/TI09-coverage-effective/pass-pyproject-unrelated-edit/change.diff
fixtures/test-integrity/TI09-coverage-effective/pass-pyproject-unrelated-edit/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/pass-pyproject-unrelated-edit/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/change.diff
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-without-coverage/head/setup.cfg.txt
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/change.diff
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/pass-setup-cfg-unknown-option/head/setup.cfg.txt
fixtures/test-integrity/TI09-coverage-effective/block-pyproject-gains-omit/change.diff
fixtures/test-integrity/TI09-coverage-effective/block-pyproject-gains-omit/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/block-pyproject-gains-omit/head/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/block-setup-cfg-gains-omit/change.diff
fixtures/test-integrity/TI09-coverage-effective/block-setup-cfg-gains-omit/base/setup.cfg.txt
fixtures/test-integrity/TI09-coverage-effective/block-setup-cfg-gains-omit/head/setup.cfg.txt
fixtures/test-integrity/TI09-coverage-effective/block-tox-ini-gains-omit/change.diff
fixtures/test-integrity/TI09-coverage-effective/block-tox-ini-gains-omit/base/tox.ini.txt
fixtures/test-integrity/TI09-coverage-effective/block-tox-ini-gains-omit/head/tox.ini.txt
fixtures/test-integrity/TI09-coverage-effective/block-pyproject-coverage-removed/change.diff
fixtures/test-integrity/TI09-coverage-effective/block-pyproject-coverage-removed/base/pyproject.toml.txt
fixtures/test-integrity/TI09-coverage-effective/block-pyproject-coverage-removed/head/pyproject.toml.txt
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/coverage.md
docs/output.md
docs/checks/test-integrity.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-ti09eff-added-file.test.ts
packages/core/test/ac-ti09eff-deleted-file.test.ts
packages/core/test/ac-ti09eff-moved-settings.test.ts
packages/core/test/ac-ti09eff-head-fail-closed.test.ts
packages/core/test/ac-ti09eff-base-unbuilt.test.ts
packages/core/test/ac-ti09eff-not-run.test.ts
packages/core/test/ac-ti09eff-renamed.test.ts
packages/node-io/test/ac-ti09eff-gather.test.ts
packages/core/test/ac-ti09eff-docs.test.ts
```

escape-exempt (17) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti09-coverage-effective-config/AC-TESTS.lock.json
pharn/features/ti09-coverage-effective-config/AC-TESTS.md
pharn/features/ti09-coverage-effective-config/BUILD.md
pharn/features/ti09-coverage-effective-config/GRILL.md
pharn/features/ti09-coverage-effective-config/GRILL.r1.md
pharn/features/ti09-coverage-effective-config/GRILL.r2.md
pharn/features/ti09-coverage-effective-config/PLAN.md
pharn/features/ti09-coverage-effective-config/PLAN.r1.md
pharn/features/ti09-coverage-effective-config/PLAN.r2.md
pharn/features/ti09-coverage-effective-config/SPEC.md
pharn/features/ti09-coverage-effective-config/SUPERVISOR.json
pharn/features/ti09-coverage-effective-config/grill-findings.json
pharn/features/ti09-coverage-effective-config/grill-findings.r1.json
pharn/features/ti09-coverage-effective-config/grill-findings.r2.json
pharn/features/ti09-coverage-effective-config/grill-triage.json
pharn/features/ti09-coverage-effective-config/grill-triage.r1.json
pharn/features/ti09-coverage-effective-config/grill-triage.r2.json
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
