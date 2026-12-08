---
spec_id: config-changed-info-level-2
spec_content_hash: "024619b77c0c54df2c4aa942a910174bc2be1eebeec5681279572db8d8c9507b"
---

## Files

- `packages/core/test/ac-cfginfo-config.test.ts` — the tests for AC-1, AC-2 and AC-3
- `packages/cli/test/ac-cfginfo-adapters.test.ts` — the tests for AC-4
- `packages/core/test/ac-cfginfo-workflow.test.ts` — the tests for AC-5, AC-6, AC-7 and AC-8
- `packages/core/test/ac-cfginfo-guards.test.ts` — the tests for AC-9, AC-10 and AC-11
- `packages/core/test/ac-cfginfo-docs.test.ts` — the tests for AC-12

## Mapping

- AC-1 | integration | `packages/core/test/ac-cfginfo-config.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report with configSource "merge-base", the base settings as threshold/exclude/testIntegrityMode, and the new CheckInput.configCopies?: { base: string; head: string } (the two config texts); config C built in the test from the SPEC's Data, each diff built from the two copies so that it agrees with them line for line
- AC-2 | integration | `packages/core/test/ac-cfginfo-config.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report with configSource "merge-base" and CheckInput.configCopies?: { base: string; head: string }, each diff built from the two copies
- AC-3 | integration | `packages/core/test/ac-cfginfo-config.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report with configSource "merge-base", "absent" or "unreadable", CheckInput.configCopies given or omitted, and threshold null or 80
- AC-4 | integration | `packages/cli/test/ac-cfginfo-adapters.test.ts` | packages/cli/src/main.ts#main(argv: string[], deps: CliDeps): Promise<number> with `check --base main --format json`, and packages/action/src/run.ts#run(deps: ActionDeps): Promise<Report | undefined> with a local diff and with a compare-API diff (ActionDeps api.compareDiff, reached when the payload's base sha is not in the checkout), each on a real temporary git repository holding config C and workflow W
- AC-5 | integration | `packages/core/test/ac-cfginfo-workflow.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report with CheckInput.testSources holding W's merge-base and head copies ({ files: [{ path, text }], dropped: [] } on each side), each diff built from the two copies, in mode warn and block
- AC-6 | integration | `packages/core/test/ac-cfginfo-workflow.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report with CheckInput.testSources holding the W or P copies, each diff built from the two copies, mode block
- AC-7 | integration | `packages/core/test/ac-cfginfo-workflow.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report with CheckInput.testSources holding the W, P or N copies, each diff built from the two copies, mode warn
- AC-8 | integration | `packages/core/test/ac-cfginfo-workflow.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report with CheckInput.testSources holding the W or L copies, each diff built from the two copies, mode warn
- AC-9 | integration | `packages/core/test/ac-cfginfo-guards.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report with CheckInput.testSources holding W's copies and both copies of the root package.json, each diff built from the copies, mode warn
- AC-10 | integration | `packages/core/test/ac-cfginfo-guards.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report with CheckInput.testSources holding W's copies, absent, with the base side { unavailable }, or with W's head copy in dropped as too-large; mode warn or off; an added, a renamed and a notes.md entry in the workflows folder
- AC-11 | integration | `packages/core/test/ac-cfginfo-guards.test.ts` | packages/core/src/check.ts#check(input: CheckInput): Report with configSource "merge-base", CheckInput.configCopies and CheckInput.testSources holding every changed workflow's copies, each diff built from the copies, mode warn
- AC-12 | unit | `packages/core/test/ac-cfginfo-docs.test.ts` | docs/output.md, CHANGELOG.md and docs/LIMITS.md read as text: the lines of docs/output.md that start with the CONFIG_CHANGED_IN_DIFF table cell, the Unreleased section's ### Changed part of CHANGELOG.md, and docs/LIMITS.md with line breaks taken as spaces
