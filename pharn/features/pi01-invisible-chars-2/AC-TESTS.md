---
spec_id: pi01-invisible-chars-2
spec_content_hash: 1e0389374b082c7b80ea00bb7591d2ade6a0c21d20d1a437551ddfe508f3f14a
---

## Files

- `packages/core/test/ac-pi01di-always.test.ts` — the tests for AC-1, AC-2, AC-3, AC-15 and AC-16
- `packages/core/test/ac-pi01di-hangul-jamo.test.ts` — the tests for AC-4, AC-5, AC-6 and AC-7
- `packages/core/test/ac-pi01di-variation-selectors.test.ts` — the tests for AC-8 to AC-14
- `packages/core/test/ac-pi01di-check.test.ts` — the tests for AC-17
- `packages/core/test/ac-pi01di-growth.test.ts` — the tests for AC-18
- `packages/core/test/ac-pi01di-docs.test.ts` — the tests for AC-19, AC-20 and AC-21

## Mapping

- AC-1 | unit | `packages/core/test/ac-pi01di-always.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text: string, options: { bomAllowed: boolean; locale: boolean }): { first: string; count: number } | null, called with locale false and with locale true
- AC-2 | unit | `packages/core/test/ac-pi01di-always.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text, { bomAllowed: false, locale: false }) on lines with the code point at the start, at the end and between U+D55C and U+AE00
- AC-3 | unit | `packages/core/test/ac-pi01di-always.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text, { bomAllowed: false, locale: false }) reading `first` and `count`
- AC-4 | unit | `packages/core/test/ac-pi01di-hangul-jamo.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text, { bomAllowed: false, locale: false }) on seven U+115F lines
- AC-5 | unit | `packages/core/test/ac-pi01di-hangul-jamo.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text, { bomAllowed: false, locale: false }) on one line of U+115F pairs
- AC-6 | unit | `packages/core/test/ac-pi01di-hangul-jamo.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text, { bomAllowed: false, locale: false }) on seven U+1160 lines
- AC-7 | unit | `packages/core/test/ac-pi01di-hangul-jamo.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text, { bomAllowed: false, locale: false }) on one line of U+1160 pairs
- AC-8 | unit | `packages/core/test/ac-pi01di-variation-selectors.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text, { bomAllowed: false, locale: false }) on five selector-run lines
- AC-9 | unit | `packages/core/test/ac-pi01di-variation-selectors.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text, { bomAllowed: false, locale: false }) on seven lone U+E0100 / U+E01EF lines
- AC-10 | unit | `packages/core/test/ac-pi01di-variation-selectors.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text, { bomAllowed: false, locale: false }) on one line of ideograph and supplement-selector pairs
- AC-11 | unit | `packages/core/test/ac-pi01di-variation-selectors.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text, { bomAllowed: false, locale: false }) on seven lone U+FE0F / U+FE0E lines
- AC-12 | unit | `packages/core/test/ac-pi01di-variation-selectors.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text, { bomAllowed: false, locale: false }) on one line of ten emoji sequences and a last `a` U+FE0F
- AC-13 | unit | `packages/core/test/ac-pi01di-variation-selectors.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text, { bomAllowed: false, locale: false }) on ten lone U+FE00 / U+FE01 / U+FE0D lines
- AC-14 | unit | `packages/core/test/ac-pi01di-variation-selectors.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text, { bomAllowed: false, locale: false }) on one line of every listed base followed by U+FE00
- AC-15 | unit | `packages/core/test/ac-pi01di-always.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text, { bomAllowed: false, locale: false }) on thirteen reserved and deprecated code point lines
- AC-16 | unit | `packages/core/test/ac-pi01di-always.test.ts` | packages/core/src/injection/unicode.ts#scanInvisible(text, { bomAllowed: false, locale: false }) on one line of eight unflagged code points and one U+2065
- AC-17 | integration | `packages/core/test/ac-pi01di-check.test.ts` | `check()` (the text-coverage wrapper `packages/core/test/text-coverage.ts` over `packages/core/src/check.ts`) with `diff: { text }` and with `diff: { parsed: await readDiffChunks(chunks) }` (`readDiffChunks` from `packages/core/src/index.ts`, chunks of a few characters), coverage `fixtures/golden/coverage.info`, the fixtures `fixtures/injection/pi01-default-ignorable-trigger.diff.txt` and `fixtures/injection/pi01-default-ignorable-clean.diff.txt` read through `injectionFixture(name)` from `packages/core/test/injection-fixture.ts`, reading `report.verdict`, `report.injection.signals` and `report.messages`, each report checked with `expectValidReport` against `schema/report.v2.json`
- AC-18 | integration | `packages/core/test/ac-pi01di-growth.test.ts` | `detectInjection(diff, injectionSettingsOf(undefined)).signals` from `packages/core/src/injection/scan.ts` and `packages/core/src/injection/policy.ts`, over `parseForInjection(addedFileDiff(path, [line]))` from `packages/core/test/injection-fixture.ts`, timed with `measureGrowth` and `threadCpuMs` from `packages/core/test/growth.ts` after a warm-up run of each size
- AC-19 | unit | `packages/core/test/ac-pi01di-docs.test.ts` | the file `docs/LIMITS.md`, its "Not every invisible character" bullet of the prompt-injection section (from `**Not every invisible character.**` to the next `- **` bullet)
- AC-20 | unit | `packages/core/test/ac-pi01di-docs.test.ts` | the file `docs/checks/prompt-injection.md`, the signal-table line that starts with `| PI01 |`
- AC-21 | unit | `packages/core/test/ac-pi01di-docs.test.ts` | the file `CHANGELOG.md`, the `## [Unreleased]` section up to the next `## [` heading, its `###` headings and the bullet that names CORE-592
