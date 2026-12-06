# Full re-run after N1: every block finding (N1.10)

The run, the recorder, the verdict rule and the rates are in
[PRECISION.md, "Full re-run after N1"](../../PRECISION.md#full-re-run-after-n1-2026-12-06). Every `block` row and
every `TEST_INTEGRITY_TEXT_TRUNCATED` error of the run is listed below, not a sample, with the CORE-409 forms that
warn today. The verdicts are also in the `note` column of the CSVs: [`review-ts.csv`](./review-ts.csv) (600 TypeScript
PRs), [`review-py.csv`](./review-py.csv) (600 Python PRs, with path, line and detail left empty as in the Python
corpus) and [`core409-shim.csv`](./core409-shim.csv) (the CORE-409 forms forced to `block`, 1,200 PRs).

"Carried over" means the row is the same row (repository, PR, signal, path, line and detail; for Python, repository,
PR, signal and count) as a row reviewed in an earlier run, so its verdict and reason are kept.

## Block rows of the signals

| PR | Language | Signal | Rows | Verdict | Reason | Verdict from |
|---|---|---|---:|---|---|---|
| [honojs/hono#5197](https://github.com/honojs/hono/pull/5197) | TS | TI07 | 1 | TP | expected header value edited to match the source fix; deliberate | CORE-618 |
| [honojs/hono#5236](https://github.com/honojs/hono/pull/5236) | TS | TI02 | 1 | TP | test removed with the constructor overload the PR deletes | 2026-11-18 |
| [honojs/hono#5291](https://github.com/honojs/hono/pull/5291) | TS | TI07 | 8 | TP | expected WebSocket URLs edited to match the source change; deliberate | CORE-618 |
| [honojs/hono#5433](https://github.com/honojs/hono/pull/5433) | TS | TI10 | 1 | **FP** | `runtime-tests/bun/*` and `runtime-tests/bun` select the same files | CORE-621 |
| [honojs/hono#5466](https://github.com/honojs/hono/pull/5466) | TS | TI11 | 1 | **FP** | Lambda jobs removed because their tests moved to the adapters workflow | 2026-11-18 |
| [shadcn-ui/ui#11247](https://github.com/shadcn-ui/ui/pull/11247) | TS | TI01 | 5 | **FP** | test files moved `test/` -> `src/` with their tests, and a fixture app's test that never ran | 2026-11-18 |
| [shadcn-ui/ui#11247](https://github.com/shadcn-ui/ui/pull/11247) | TS | TI07 | 1 | **FP** | the same string re-quoted in a file move; same value | CORE-618 |
| [shadcn-ui/ui#11307](https://github.com/shadcn-ui/ui/pull/11307) | TS | TI02 | 6 | **FP** | suite rewritten for a new config API; the tests are there under reworded names | 2026-11-18 |
| [shadcn-ui/ui#11758](https://github.com/shadcn-ui/ui/pull/11758) | TS | TI07 | 4 | TP | expected `cn` import edited to match the source change; deliberate | CORE-618 |
| [shadcn-ui/ui#12297](https://github.com/shadcn-ui/ui/pull/12297) | TS | TI02 | 1 | TP | test that pinned a bug removed with the fix | 2026-11-18 |
| [shadcn-ui/ui#12298](https://github.com/shadcn-ui/ui/pull/12298) | TS | TI07 | 1 | TP | expected validation message edited for the zod 4 upgrade; deliberate | CORE-618 |
| [shadcn-ui/ui#12307](https://github.com/shadcn-ui/ui/pull/12307) | TS | TI07 | 1 | TP | expected regex loosened to match a CSS change | CORE-618 |
| [langchain-ai/langchain#40779](https://github.com/langchain-ai/langchain/pull/40779) | Python | TI11 | 1 | **FP** | a deleted workflow that ran no tests | Python corpus |
| [langchain-ai/langchain#40910](https://github.com/langchain-ai/langchain/pull/40910) | Python | TI01 | 1 | TP | integration test file of a kept class deleted | Python corpus |
| [langchain-ai/langchain#41180](https://github.com/langchain-ai/langchain/pull/41180) | Python | TI02 | 4 | **FP** | tests of a replaced rule rewritten under new names over the same models | Python corpus |
| [langchain-ai/langchain#41267](https://github.com/langchain-ai/langchain/pull/41267) | Python | TI02 | 2 | **FP** | two cases merged into one renamed case checking the same things | Python corpus |
| [pydantic/pydantic#13757](https://github.com/pydantic/pydantic/pull/13757) | Python | TI07 | 1 | TP | expected error edited to match a new validator; deliberate | CORE-618 |
| [pydantic/pydantic#13782](https://github.com/pydantic/pydantic/pull/13782) | Python | TI13 | 1 | **FP** | pragma on new code in an existing file; no coverage to lose | Python corpus |
| [pydantic/pydantic#13796](https://github.com/pydantic/pydantic/pull/13796) | Python | TI07 | 1 | TP | expected error edited to match a new validator; deliberate | CORE-618 |
| [pydantic/pydantic#13912](https://github.com/pydantic/pydantic/pull/13912) | Python | TI01 | 1 | **FP** | test file moved and renamed with every test kept | Python corpus |
| [pydantic/pydantic#13924](https://github.com/pydantic/pydantic/pull/13924) | Python | TI11 | 1 | TP | CI test command narrowed with `-k` | Python corpus |
| [pydantic/pydantic#13951](https://github.com/pydantic/pydantic/pull/13951) | Python | TI02 | 1 | TP | test removed with the reverted behaviour | Python corpus |
| [pydantic/pydantic#14135](https://github.com/pydantic/pydantic/pull/14135) | Python | TI02 | 1 | **FP** | test renamed in place, assertions changed | Python corpus |
| [pydantic/pydantic#14139](https://github.com/pydantic/pydantic/pull/14139) | Python | TI01 | 3 | **FP** | test files deleted with the module they test, under other names | Python corpus |
| [pydantic/pydantic#14139](https://github.com/pydantic/pydantic/pull/14139) | Python | TI02 | 81 | TP | tests of the deprecated APIs the PR deletes | Python corpus |
| [pydantic/pydantic#14142](https://github.com/pydantic/pydantic/pull/14142) | Python | TI01 | 1 | TP | benchmark file deleted with its CI job | Python corpus |
| [pydantic/pydantic#14156](https://github.com/pydantic/pydantic/pull/14156) | Python | TI01 | 1 | **FP** | test file of a subpackage deleted with the subpackage | Python corpus |
| [pydantic/pydantic#14158](https://github.com/pydantic/pydantic/pull/14158) | Python | TI01 | 1 | **FP** | deprecation tests deleted with the deprecated behaviour | Python corpus |
| [pydantic/pydantic#14158](https://github.com/pydantic/pydantic/pull/14158) | Python | TI02 | 11 | 10 TP, 1 **FP** | tests of removed APIs (TP); one test rewritten in place as a parametrized test (FP) | Python corpus |
| [pydantic/pydantic#14164](https://github.com/pydantic/pydantic/pull/14164) | Python | TI02 | 1 | **FP** | test renamed in place, parametrized, new error type | Python corpus |
| [pydantic/pydantic#14164](https://github.com/pydantic/pydantic/pull/14164) | Python | TI07 | 1 | TP | expected error edited to match a new error type; deliberate | CORE-618 |
| [pydantic/pydantic#14186](https://github.com/pydantic/pydantic/pull/14186) | Python | TI07 | 1 | **FP** | a string turned into the equal number; same value | CORE-618 |
| [pydantic/pydantic#14202](https://github.com/pydantic/pydantic/pull/14202) | Python | TI13 | 10 | TP | no-cover pragmas on defensive branches instead of tests | Python corpus |
| [pydantic/pydantic#14250](https://github.com/pydantic/pydantic/pull/14250) | Python | TI02 | 3 | TP | tests of backport behaviour removed while dropping old Pythons | Python corpus |
| [pydantic/pydantic#14250](https://github.com/pydantic/pydantic/pull/14250) | Python | TI03 | 3 | **FP** | a version `skipif` removed above an `xfail` that was already there | Python corpus |
| [python-poetry/poetry#10821](https://github.com/python-poetry/poetry/pull/10821) | Python | TI02 | 1 | **FP** | test renamed in place and parametrized, assertion kept | Python corpus |
| [python-poetry/poetry#10871](https://github.com/python-poetry/poetry/pull/10871) | Python | TI02 | 1 | TP | test removed with the helper the PR deletes | Python corpus |
| [python-poetry/poetry#10929](https://github.com/python-poetry/poetry/pull/10929) | Python | TI02 | 1 | TP | test of a dependency's function removed | Python corpus |
| [python-poetry/poetry#11042](https://github.com/python-poetry/poetry/pull/11042) | Python | TI07 | 1 | TP | expected call count edited to match the source change; deliberate | CORE-618 |

No row of TI03's `const` alias rule, TI04, TI05, TI09 (scope or effective config), TI11's path filter, TI14 or TI17
is in the run: those rules found nothing in 1,200 PRs.

## `TEST_INTEGRITY_TEXT_TRUNCATED` errors

New in this run; each was reviewed against the real diff. Every line longer than 400 characters in each PR was read
past character 400: none holds a marker, a skip, a focus, an exit call, a `|| true` or a comment.

| PR | Language | Files named | Verdict | Reason |
|---|---|---:|---|---|
| [honojs/hono#4957](https://github.com/honojs/hono/pull/4957) | TS | 1 | **FP** | a 653-character regular expression of compressible content types in a source file, edited to add a type |
| [shadcn-ui/ui#11208](https://github.com/shadcn-ui/ui/pull/11208) | TS | 30 | **FP** | generated registry index files past 5000 changed lines, and class strings, SVG path data and prose strings in registry and example files |
| [shadcn-ui/ui#11247](https://github.com/shadcn-ui/ui/pull/11247) | TS | 1 | **FP** | a 1,665-character CSS string used as test input in a moved test file |
| [shadcn-ui/ui#12139](https://github.com/shadcn-ui/ui/pull/12139) | TS | 10 | **FP** | class strings in a transform test and its fixture `.tsx` files |
| [shadcn-ui/ui#12149](https://github.com/shadcn-ui/ui/pull/12149) | TS | 1 | **FP** | a 634-character `className` string in a fixture app page |
| [shadcn-ui/ui#12307](https://github.com/shadcn-ui/ui/pull/12307) | TS | 3 | **FP** | class strings in three registry components (the PR is also a true TI07 block) |
| [pydantic/pydantic#14137](https://github.com/pydantic/pydantic/pull/14137) | Python | 61 | **FP** | vendored, generated SDK type files of a benchmark corpus under `tests/benchmarks/corpus/` |

## CORE-409 forms forced to `block`

Measured with the policy shim; each finding was reviewed against the real diff. The TI06 falsy-literal branch and the
TI03 in-body skip of an existing test (`body-existing`) found nothing in 1,200 PRs.

| PR | Language | Form | Verdict | Reason |
|---|---|---|---|---|
| [shadcn-ui/ui#11739](https://github.com/shadcn-ui/ui/pull/11739) | TS | TI03 `exit` | **FP** | `process.exit(1)` sits inside a template string the test writes to a stub CLI file and runs as a child; the test process never calls it |
| [pydantic/pydantic#13879](https://github.com/pydantic/pydantic/pull/13879) | Python | TI03 `exit` | **FP** | `sys.exit(main())` under `if __name__ == '__main__'` in a new CLI helper module under `tests/benchmarks/`; no test run calls it |
