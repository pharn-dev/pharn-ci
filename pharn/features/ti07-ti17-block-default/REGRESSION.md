# REGRESSION — ti07-ti17-block-default

base: `7234887f2430033ad78f03dfed3ff4b4a15fa30d` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `other-run`; entry evidence not used: `start-dirty`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (95):

```text
CHANGELOG.md
README.md
docs/LIMITS.md
docs/PRECISION.md
docs/THREAT-MODEL.md
docs/checks/test-integrity.md
docs/output.md
docs/quick-start.md
docs/what-it-proves.md
packages/action/dist/index.js
packages/core/src/check.ts
packages/core/src/render/markdown.ts
packages/core/src/signals/registry.ts
packages/core/src/signals/ti07.ts
packages/core/src/signals/ti17.ts
packages/core/test/ac-skylos-nine-misses.test.ts
packages/core/test/ac-ti07-cap.test.ts
packages/core/test/ac-ti07-js-edits.test.ts
packages/core/test/ac-ti07-render.test.ts
packages/core/test/ac-ti07-schema.test.ts
packages/core/test/ac-ti17-benchmark-vitest.test.ts
packages/core/test/ac-ti17-growth.test.ts
packages/core/test/ac-ti17-helper-pass.test.ts
packages/core/test/ac-ti17-helper-warn.test.ts
packages/core/test/ac-ti17-matcher-method.test.ts
packages/core/test/ac-ti17-matcher-pass.test.ts
packages/core/test/ac-ti17-modes.test.ts
packages/core/test/ac-ti17-not-test-files.test.ts
packages/core/test/ac-ti17-one-per-file.test.ts
packages/core/test/ac-ti17-policy-severity.test.ts
packages/core/test/ac-ti17-render.test.ts
packages/core/test/ac-ti17-shadow-global.test.ts
packages/core/test/ac-ti17-shadow-imported.test.ts
packages/core/test/ac-ti17-wildcard-js-pass.test.ts
packages/core/test/ac-ti17-wildcard-js-warn.test.ts
packages/core/test/ac-ti17-wildcard-py-pass.test.ts
packages/core/test/ac-ti17-wildcard-py-warn.test.ts
packages/core/test/ac-ti17selfcmp-docs.test.ts
packages/core/test/ac-ti17selfcmp-js.test.ts
packages/core/test/ac-ti17selfcmp-modes.test.ts
packages/core/test/ac-ti17selfcmp-pytest.test.ts
packages/core/test/ac-ti17selfcmp-replaced.test.ts
packages/core/test/ac-ti17selfcmp-ts.test.ts
packages/core/test/ac-ti17selfcmp-unittest.test.ts
packages/core/test/ac-ti17selfcmp-white-space.test.ts
packages/core/test/switched-off-fixtures.test.ts
packages/core/test/ti17-self-compare-fixtures.test.ts
packages/core/test/ti17-self-compare-growth.test.ts
packages/node-io/test/ac-skylos-pytest-misses.test.ts
packages/node-io/test/ac-skylos-pytest-table.test.ts
packages/node-io/test/ac-skylos-pytest-warn.test.ts
packages/node-io/test/ac-ti07-python.test.ts
packages/node-io/test/ac-ti17-benchmark-pytest-any.test.ts
packages/node-io/test/ac-ti17-benchmark-pytest-helper.test.ts
packages/node-io/test/ac-ti17-skylos-count.test.ts
.agents/skills/source-command-pharn-build/SKILL.md
.agents/skills/source-command-pharn-grill/SKILL.md
.agents/skills/source-command-pharn-loop-close/SKILL.md
.agents/skills/source-command-pharn-loop-quick/SKILL.md
.agents/skills/source-command-pharn-loop/SKILL.md
.agents/skills/source-command-pharn-memory-promote/SKILL.md
.agents/skills/source-command-pharn-plan/SKILL.md
.agents/skills/source-command-pharn-regress/SKILL.md
.agents/skills/source-command-pharn-review/SKILL.md
.agents/skills/source-command-pharn-ship-close/SKILL.md
.agents/skills/source-command-pharn-ship-quick/SKILL.md
.agents/skills/source-command-pharn-ship/SKILL.md
.agents/skills/source-command-pharn-spec/SKILL.md
.agents/skills/source-command-pharn-supervise/SKILL.md
.agents/skills/source-command-pharn-test/SKILL.md
.agents/skills/source-command-pharn-triage/SKILL.md
.agents/skills/source-command-pharn-verify/SKILL.md
packages/core/test/ac-ti0717blk-accept.test.ts
packages/core/test/ac-ti0717blk-docs.test.ts
packages/core/test/ac-ti0717blk-policy.test.ts
packages/core/test/ac-ti0717blk-render.test.ts
packages/core/test/ac-ti0717blk-ti07-modes.test.ts
packages/core/test/ac-ti0717blk-ti17-modes.test.ts
pharn/features/ti07-ti17-block-default/AC-TESTS.lock.json
pharn/features/ti07-ti17-block-default/AC-TESTS.md
pharn/features/ti07-ti17-block-default/BUILD.md
pharn/features/ti07-ti17-block-default/GRILL.md
pharn/features/ti07-ti17-block-default/GRILL.r1.md
pharn/features/ti07-ti17-block-default/GRILL.r2.md
pharn/features/ti07-ti17-block-default/PLAN.md
pharn/features/ti07-ti17-block-default/PLAN.r1.md
pharn/features/ti07-ti17-block-default/PLAN.r2.md
pharn/features/ti07-ti17-block-default/SPEC.md
pharn/features/ti07-ti17-block-default/SUPERVISOR.json
pharn/features/ti07-ti17-block-default/grill-findings.json
pharn/features/ti07-ti17-block-default/grill-findings.r1.json
pharn/features/ti07-ti17-block-default/grill-findings.r2.json
pharn/features/ti07-ti17-block-default/grill-triage.json
pharn/features/ti07-ti17-block-default/grill-triage.r1.json
pharn/features/ti07-ti17-block-default/grill-triage.r2.json
```

declared (61):

```text
packages/core/src/signals/ti07.ts
packages/core/src/signals/ti17.ts
packages/core/src/check.ts
packages/core/src/signals/registry.ts
packages/core/src/render/markdown.ts
packages/core/test/ac-skylos-nine-misses.test.ts
packages/core/test/ac-ti07-cap.test.ts
packages/core/test/ac-ti07-js-edits.test.ts
packages/core/test/ac-ti07-render.test.ts
packages/core/test/ac-ti07-schema.test.ts
packages/core/test/ac-ti17-benchmark-vitest.test.ts
packages/core/test/ac-ti17-growth.test.ts
packages/core/test/ac-ti17-helper-pass.test.ts
packages/core/test/ac-ti17-helper-warn.test.ts
packages/core/test/ac-ti17-matcher-method.test.ts
packages/core/test/ac-ti17-matcher-pass.test.ts
packages/core/test/ac-ti17-modes.test.ts
packages/core/test/ac-ti17-not-test-files.test.ts
packages/core/test/ac-ti17-one-per-file.test.ts
packages/core/test/ac-ti17-policy-severity.test.ts
packages/core/test/ac-ti17-render.test.ts
packages/core/test/ac-ti17-shadow-global.test.ts
packages/core/test/ac-ti17-shadow-imported.test.ts
packages/core/test/ac-ti17-wildcard-js-pass.test.ts
packages/core/test/ac-ti17-wildcard-js-warn.test.ts
packages/core/test/ac-ti17-wildcard-py-pass.test.ts
packages/core/test/ac-ti17-wildcard-py-warn.test.ts
packages/core/test/ac-ti17selfcmp-docs.test.ts
packages/core/test/ac-ti17selfcmp-js.test.ts
packages/core/test/ac-ti17selfcmp-modes.test.ts
packages/core/test/ac-ti17selfcmp-pytest.test.ts
packages/core/test/ac-ti17selfcmp-replaced.test.ts
packages/core/test/ac-ti17selfcmp-ts.test.ts
packages/core/test/ac-ti17selfcmp-unittest.test.ts
packages/core/test/ac-ti17selfcmp-white-space.test.ts
packages/core/test/switched-off-fixtures.test.ts
packages/core/test/ti17-self-compare-fixtures.test.ts
packages/core/test/ti17-self-compare-growth.test.ts
packages/node-io/test/ac-skylos-pytest-misses.test.ts
packages/node-io/test/ac-skylos-pytest-table.test.ts
packages/node-io/test/ac-skylos-pytest-warn.test.ts
packages/node-io/test/ac-ti07-python.test.ts
packages/node-io/test/ac-ti17-benchmark-pytest-any.test.ts
packages/node-io/test/ac-ti17-benchmark-pytest-helper.test.ts
packages/node-io/test/ac-ti17-skylos-count.test.ts
docs/checks/test-integrity.md
README.md
docs/quick-start.md
docs/what-it-proves.md
docs/LIMITS.md
docs/output.md
docs/PRECISION.md
docs/THREAT-MODEL.md
CHANGELOG.md
packages/action/dist/index.js
packages/core/test/ac-ti0717blk-ti07-modes.test.ts
packages/core/test/ac-ti0717blk-ti17-modes.test.ts
packages/core/test/ac-ti0717blk-accept.test.ts
packages/core/test/ac-ti0717blk-policy.test.ts
packages/core/test/ac-ti0717blk-render.test.ts
packages/core/test/ac-ti0717blk-docs.test.ts
```

escape-exempt (17) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti07-ti17-block-default/AC-TESTS.lock.json
pharn/features/ti07-ti17-block-default/AC-TESTS.md
pharn/features/ti07-ti17-block-default/BUILD.md
pharn/features/ti07-ti17-block-default/GRILL.md
pharn/features/ti07-ti17-block-default/GRILL.r1.md
pharn/features/ti07-ti17-block-default/GRILL.r2.md
pharn/features/ti07-ti17-block-default/PLAN.md
pharn/features/ti07-ti17-block-default/PLAN.r1.md
pharn/features/ti07-ti17-block-default/PLAN.r2.md
pharn/features/ti07-ti17-block-default/SPEC.md
pharn/features/ti07-ti17-block-default/SUPERVISOR.json
pharn/features/ti07-ti17-block-default/grill-findings.json
pharn/features/ti07-ti17-block-default/grill-findings.r1.json
pharn/features/ti07-ti17-block-default/grill-findings.r2.json
pharn/features/ti07-ti17-block-default/grill-triage.json
pharn/features/ti07-ti17-block-default/grill-triage.r1.json
pharn/features/ti07-ti17-block-default/grill-triage.r2.json
```

already changed when this run began (17) — the run's pre-run snapshot recorded these with exactly the bytes they hold now, so they are reported, NOT counted as this build's escape (a re-run records an earlier run's escape the same way; pre-run-snapshot-core.mjs states the bounds):

```text
.agents/skills/source-command-pharn-build/SKILL.md
.agents/skills/source-command-pharn-grill/SKILL.md
.agents/skills/source-command-pharn-loop-close/SKILL.md
.agents/skills/source-command-pharn-loop-quick/SKILL.md
.agents/skills/source-command-pharn-loop/SKILL.md
.agents/skills/source-command-pharn-memory-promote/SKILL.md
.agents/skills/source-command-pharn-plan/SKILL.md
.agents/skills/source-command-pharn-regress/SKILL.md
.agents/skills/source-command-pharn-review/SKILL.md
.agents/skills/source-command-pharn-ship-close/SKILL.md
.agents/skills/source-command-pharn-ship-quick/SKILL.md
.agents/skills/source-command-pharn-ship/SKILL.md
.agents/skills/source-command-pharn-spec/SKILL.md
.agents/skills/source-command-pharn-supervise/SKILL.md
.agents/skills/source-command-pharn-test/SKILL.md
.agents/skills/source-command-pharn-triage/SKILL.md
.agents/skills/source-command-pharn-verify/SKILL.md
```

## Gates

gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): build
gate: base exit 0 -> head exit 0 — ok — id (quoted, untrusted): test

style gates were SKIPPED (config-touch rule: no shared style config changed in scope).

## Pre-existing and regressions

pre_existing (0): (none)
regressions (0): (none)

_/pharn-regress catches exactly what the project's own deterministic suite catches, nothing more — but deterministically. This is not a claim that nothing broke._
