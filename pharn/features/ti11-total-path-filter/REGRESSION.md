# REGRESSION — ti11-total-path-filter

base: `996d91168a96e6c1fce1f6eedf4468161c23230a` — chosen by: named with --base

**verdict: NO REGRESSIONS** — no deterministically-detectable breakage outside the feature.

BASE evidence: produced by this invocation (not reused: `no-record`; entry evidence not used: `start-dirty`); recorded for reuse by a later /pharn-regress of this run.

install (UNMEASURED — no run of this stage has exercised this command) (declared in `pharn.config.json#regress.install`):

```text
pnpm install --frozen-lockfile
```

HEAD install: NOT CHECKED (`several-lockfile-families`) — the gates ran over the working tree's install as it was, so a red gate may come from the install rather than from the change.

## Scope

inside (175):

```text
CHANGELOG.md
docs/LIMITS.md
docs/THREAT-MODEL.md
docs/checks/test-integrity.md
docs/output.md
packages/action/dist/index.js
packages/core/src/check.ts
packages/core/src/index.ts
packages/core/src/signals/ti11.ts
packages/node-io/src/gatherSources.ts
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
fixtures/test-integrity/TI11/block-filter-anchor-head/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-anchor-head/change.diff
fixtures/test-integrity/TI11/block-filter-anchor-head/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-comment-lines/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-comment-lines/change.diff
fixtures/test-integrity/TI11/block-filter-comment-lines/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-fallback-items-then-unseen/change.diff
fixtures/test-integrity/TI11/block-filter-ignore-all/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-ignore-all/change.diff
fixtures/test-integrity/TI11/block-filter-ignore-all/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-negation-removed/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-negation-removed/change.diff
fixtures/test-integrity/TI11/block-filter-negation-removed/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-no-sources/change.diff
fixtures/test-integrity/TI11/block-filter-paths-empty-target/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-paths-empty-target/change.diff
fixtures/test-integrity/TI11/block-filter-paths-empty-target/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-removed-unreadable-head/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-removed-unreadable-head/change.diff
fixtures/test-integrity/TI11/block-filter-removed-unreadable-head/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-already-total-comment/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-already-total-comment/change.diff
fixtures/test-integrity/TI11/pass-filter-already-total-comment/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-already-total-respelled/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-already-total-respelled/change.diff
fixtures/test-integrity/TI11/pass-filter-already-total-respelled/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-branches-all/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-branches-all/change.diff
fixtures/test-integrity/TI11/pass-filter-branches-all/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-cargo-test/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-cargo-test/change.diff
fixtures/test-integrity/TI11/pass-filter-cargo-test/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-comment-glob/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-comment-glob/change.diff
fixtures/test-integrity/TI11/pass-filter-comment-glob/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-empty-trigger-untouched/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-empty-trigger-untouched/change.diff
fixtures/test-integrity/TI11/pass-filter-empty-trigger-untouched/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-fallback-empty-key-items/change.diff
fixtures/test-integrity/TI11/pass-filter-github-root/base/.github/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-github-root/change.diff
fixtures/test-integrity/TI11/pass-filter-github-root/head/.github/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-docs/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-docs/change.diff
fixtures/test-integrity/TI11/pass-filter-ignore-docs/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-negated/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-negated/change.diff
fixtures/test-integrity/TI11/pass-filter-ignore-negated/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-slash-glob/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-slash-glob/change.diff
fixtures/test-integrity/TI11/pass-filter-ignore-slash-glob/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-star/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-star/change.diff
fixtures/test-integrity/TI11/pass-filter-ignore-star/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-make-test/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-make-test/change.diff
fixtures/test-integrity/TI11/pass-filter-make-test/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-matrix-include/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-matrix-include/change.diff
fixtures/test-integrity/TI11/pass-filter-matrix-include/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/base/.github/workflows/sub/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/change.diff
fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/head/.github/workflows/sub/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-negation-first/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-negation-first/change.diff
fixtures/test-integrity/TI11/pass-filter-paths-negation-first/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-null/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-null/change.diff
fixtures/test-integrity/TI11/pass-filter-paths-null/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-src/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-src/change.diff
fixtures/test-integrity/TI11/pass-filter-paths-src/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-tilde/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-tilde/change.diff
fixtures/test-integrity/TI11/pass-filter-paths-tilde/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-push-only/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-push-only/change.diff
fixtures/test-integrity/TI11/pass-filter-push-only/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-run-echo-glob/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-run-echo-glob/change.diff
fixtures/test-integrity/TI11/pass-filter-run-echo-glob/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-tags-all/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-tags-all/change.diff
fixtures/test-integrity/TI11/pass-filter-tags-all/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-with-path-glob/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-with-path-glob/change.diff
fixtures/test-integrity/TI11/pass-filter-with-path-glob/head/.github/workflows/ci.yml.txt
packages/cli/test/ac-ti11pf-cli.test.ts
packages/core/src/signals/filterTotality.ts
packages/core/src/signals/ti11Filters.ts
packages/core/src/signals/workflowFilterTokens.ts
packages/core/src/signals/workflowFilters.ts
packages/core/src/workflowSources.ts
packages/core/test/ac-ti11pf-comments.test.ts
packages/core/test/ac-ti11pf-docs.test.ts
packages/core/test/ac-ti11pf-fallback-empty-key.test.ts
packages/core/test/ac-ti11pf-fallback-globs.test.ts
packages/core/test/ac-ti11pf-growth.test.ts
packages/core/test/ac-ti11pf-ignore-all.test.ts
packages/core/test/ac-ti11pf-key-spaces.test.ts
packages/core/test/ac-ti11pf-limits.test.ts
packages/core/test/ac-ti11pf-modes.test.ts
packages/core/test/ac-ti11pf-no-copy.test.ts
packages/core/test/ac-ti11pf-paths-total.test.ts
packages/core/test/ac-ti11pf-precedence.test.ts
packages/core/test/ac-ti11pf-readable-shapes.test.ts
packages/core/test/ac-ti11pf-removed-only.test.ts
packages/core/test/ac-ti11pf-removed-unreadable-head.test.ts
packages/core/test/ac-ti11pf-renamed.test.ts
packages/core/test/ac-ti11pf-repeated-key.test.ts
packages/core/test/ac-ti11pf-size-limits-docs.test.ts
packages/core/test/ac-ti11pf-spellings.test.ts
packages/core/test/ac-ti11pf-test-step-moved.test.ts
packages/core/test/ac-ti11pf-unreadable-shapes.test.ts
packages/core/test/ti11-filter-reader.test.ts
packages/core/test/ti11-path-filter-fixtures.test.ts
packages/core/test/ti11-workflow-source-select.test.ts
packages/node-io/test/ti11-workflow-sources-gather.test.ts
pharn/features/ti11-total-path-filter/AC-TESTS.lock.json
pharn/features/ti11-total-path-filter/AC-TESTS.md
pharn/features/ti11-total-path-filter/BUILD.md
pharn/features/ti11-total-path-filter/GRILL.a1.md
pharn/features/ti11-total-path-filter/GRILL.md
pharn/features/ti11-total-path-filter/GRILL.r1.a1.md
pharn/features/ti11-total-path-filter/GRILL.r1.md
pharn/features/ti11-total-path-filter/GRILL.r2.a1.md
pharn/features/ti11-total-path-filter/GRILL.r2.md
pharn/features/ti11-total-path-filter/PLAN.a1.md
pharn/features/ti11-total-path-filter/PLAN.md
pharn/features/ti11-total-path-filter/PLAN.r1.a1.md
pharn/features/ti11-total-path-filter/PLAN.r1.md
pharn/features/ti11-total-path-filter/PLAN.r2.a1.md
pharn/features/ti11-total-path-filter/PLAN.r2.md
pharn/features/ti11-total-path-filter/SPEC.a1.md
pharn/features/ti11-total-path-filter/SPEC.md
pharn/features/ti11-total-path-filter/SUPERVISOR.a1.json
pharn/features/ti11-total-path-filter/grill-findings.a1.json
pharn/features/ti11-total-path-filter/grill-findings.json
pharn/features/ti11-total-path-filter/grill-findings.r1.a1.json
pharn/features/ti11-total-path-filter/grill-findings.r1.json
pharn/features/ti11-total-path-filter/grill-findings.r2.a1.json
pharn/features/ti11-total-path-filter/grill-findings.r2.json
pharn/features/ti11-total-path-filter/grill-triage.a1.json
pharn/features/ti11-total-path-filter/grill-triage.json
pharn/features/ti11-total-path-filter/grill-triage.r1.a1.json
pharn/features/ti11-total-path-filter/grill-triage.r1.json
pharn/features/ti11-total-path-filter/grill-triage.r2.a1.json
pharn/features/ti11-total-path-filter/grill-triage.r2.json
```

declared (128):

```text
packages/core/src/signals/filterTotality.ts
packages/core/src/signals/workflowFilters.ts
packages/core/src/signals/workflowFilterTokens.ts
packages/core/src/signals/ti11Filters.ts
packages/core/src/signals/ti11.ts
packages/core/src/workflowSources.ts
packages/core/src/index.ts
packages/core/src/check.ts
packages/node-io/src/gatherSources.ts
packages/core/test/ti11-path-filter-fixtures.test.ts
packages/core/test/ti11-filter-reader.test.ts
packages/core/test/ti11-workflow-source-select.test.ts
packages/node-io/test/ti11-workflow-sources-gather.test.ts
docs/LIMITS.md
docs/output.md
docs/checks/test-integrity.md
docs/THREAT-MODEL.md
CHANGELOG.md
packages/action/dist/index.js
fixtures/test-integrity/TI11/block-filter-ignore-all/change.diff
fixtures/test-integrity/TI11/block-filter-ignore-all/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-ignore-all/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-paths-empty-target/change.diff
fixtures/test-integrity/TI11/block-filter-paths-empty-target/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-paths-empty-target/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-negation-removed/change.diff
fixtures/test-integrity/TI11/block-filter-negation-removed/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-negation-removed/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-no-sources/change.diff
fixtures/test-integrity/TI11/block-filter-anchor-head/change.diff
fixtures/test-integrity/TI11/block-filter-anchor-head/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-anchor-head/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-removed-unreadable-head/change.diff
fixtures/test-integrity/TI11/block-filter-removed-unreadable-head/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-removed-unreadable-head/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-fallback-items-then-unseen/change.diff
fixtures/test-integrity/TI11/block-filter-comment-lines/change.diff
fixtures/test-integrity/TI11/block-filter-comment-lines/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/block-filter-comment-lines/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-slash-glob/change.diff
fixtures/test-integrity/TI11/pass-filter-ignore-slash-glob/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-slash-glob/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-star/change.diff
fixtures/test-integrity/TI11/pass-filter-ignore-star/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-star/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-negated/change.diff
fixtures/test-integrity/TI11/pass-filter-ignore-negated/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-negated/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-docs/change.diff
fixtures/test-integrity/TI11/pass-filter-ignore-docs/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-ignore-docs/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-src/change.diff
fixtures/test-integrity/TI11/pass-filter-paths-src/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-src/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-negation-first/change.diff
fixtures/test-integrity/TI11/pass-filter-paths-negation-first/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-negation-first/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-tilde/change.diff
fixtures/test-integrity/TI11/pass-filter-paths-tilde/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-tilde/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-null/change.diff
fixtures/test-integrity/TI11/pass-filter-paths-null/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-paths-null/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-push-only/change.diff
fixtures/test-integrity/TI11/pass-filter-push-only/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-push-only/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-branches-all/change.diff
fixtures/test-integrity/TI11/pass-filter-branches-all/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-branches-all/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-tags-all/change.diff
fixtures/test-integrity/TI11/pass-filter-tags-all/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-tags-all/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-with-path-glob/change.diff
fixtures/test-integrity/TI11/pass-filter-with-path-glob/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-with-path-glob/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-run-echo-glob/change.diff
fixtures/test-integrity/TI11/pass-filter-run-echo-glob/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-run-echo-glob/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-already-total-comment/change.diff
fixtures/test-integrity/TI11/pass-filter-already-total-comment/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-already-total-comment/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-already-total-respelled/change.diff
fixtures/test-integrity/TI11/pass-filter-already-total-respelled/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-already-total-respelled/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-make-test/change.diff
fixtures/test-integrity/TI11/pass-filter-make-test/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-make-test/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-cargo-test/change.diff
fixtures/test-integrity/TI11/pass-filter-cargo-test/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-cargo-test/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-empty-trigger-untouched/change.diff
fixtures/test-integrity/TI11/pass-filter-empty-trigger-untouched/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-empty-trigger-untouched/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-matrix-include/change.diff
fixtures/test-integrity/TI11/pass-filter-matrix-include/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-matrix-include/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-comment-glob/change.diff
fixtures/test-integrity/TI11/pass-filter-comment-glob/base/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-comment-glob/head/.github/workflows/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-fallback-empty-key-items/change.diff
fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/change.diff
fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/base/.github/workflows/sub/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-nested-workflow-dir/head/.github/workflows/sub/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-github-root/change.diff
fixtures/test-integrity/TI11/pass-filter-github-root/base/.github/ci.yml.txt
fixtures/test-integrity/TI11/pass-filter-github-root/head/.github/ci.yml.txt
packages/core/test/ac-ti11pf-ignore-all.test.ts
packages/core/test/ac-ti11pf-paths-total.test.ts
packages/core/test/ac-ti11pf-spellings.test.ts
packages/core/test/ac-ti11pf-modes.test.ts
packages/core/test/ac-ti11pf-precedence.test.ts
packages/core/test/ac-ti11pf-removed-only.test.ts
packages/core/test/ac-ti11pf-repeated-key.test.ts
packages/core/test/ac-ti11pf-test-step-moved.test.ts
packages/core/test/ac-ti11pf-renamed.test.ts
packages/core/test/ac-ti11pf-unreadable-shapes.test.ts
packages/core/test/ac-ti11pf-readable-shapes.test.ts
packages/core/test/ac-ti11pf-no-copy.test.ts
packages/core/test/ac-ti11pf-fallback-globs.test.ts
packages/core/test/ac-ti11pf-fallback-empty-key.test.ts
packages/core/test/ac-ti11pf-removed-unreadable-head.test.ts
packages/core/test/ac-ti11pf-growth.test.ts
packages/cli/test/ac-ti11pf-cli.test.ts
packages/core/test/ac-ti11pf-limits.test.ts
packages/core/test/ac-ti11pf-docs.test.ts
packages/core/test/ac-ti11pf-comments.test.ts
packages/core/test/ac-ti11pf-key-spaces.test.ts
packages/core/test/ac-ti11pf-size-limits-docs.test.ts
```

escape-exempt (30) — this feature's own pipeline artifacts or a hook-protected trusted doc, never a build escape:

```text
pharn/features/ti11-total-path-filter/AC-TESTS.lock.json
pharn/features/ti11-total-path-filter/AC-TESTS.md
pharn/features/ti11-total-path-filter/BUILD.md
pharn/features/ti11-total-path-filter/GRILL.a1.md
pharn/features/ti11-total-path-filter/GRILL.md
pharn/features/ti11-total-path-filter/GRILL.r1.a1.md
pharn/features/ti11-total-path-filter/GRILL.r1.md
pharn/features/ti11-total-path-filter/GRILL.r2.a1.md
pharn/features/ti11-total-path-filter/GRILL.r2.md
pharn/features/ti11-total-path-filter/PLAN.a1.md
pharn/features/ti11-total-path-filter/PLAN.md
pharn/features/ti11-total-path-filter/PLAN.r1.a1.md
pharn/features/ti11-total-path-filter/PLAN.r1.md
pharn/features/ti11-total-path-filter/PLAN.r2.a1.md
pharn/features/ti11-total-path-filter/PLAN.r2.md
pharn/features/ti11-total-path-filter/SPEC.a1.md
pharn/features/ti11-total-path-filter/SPEC.md
pharn/features/ti11-total-path-filter/SUPERVISOR.a1.json
pharn/features/ti11-total-path-filter/grill-findings.a1.json
pharn/features/ti11-total-path-filter/grill-findings.json
pharn/features/ti11-total-path-filter/grill-findings.r1.a1.json
pharn/features/ti11-total-path-filter/grill-findings.r1.json
pharn/features/ti11-total-path-filter/grill-findings.r2.a1.json
pharn/features/ti11-total-path-filter/grill-findings.r2.json
pharn/features/ti11-total-path-filter/grill-triage.a1.json
pharn/features/ti11-total-path-filter/grill-triage.json
pharn/features/ti11-total-path-filter/grill-triage.r1.a1.json
pharn/features/ti11-total-path-filter/grill-triage.r1.json
pharn/features/ti11-total-path-filter/grill-triage.r2.a1.json
pharn/features/ti11-total-path-filter/grill-triage.r2.json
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
