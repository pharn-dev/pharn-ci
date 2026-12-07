import type { DiffFile } from "../diff/unified.js";
import type { TestIntegritySignal } from "../report.js";
import { isTestFile } from "../testFiles.js";
import type { TestModuleMock } from "../testIndex/types.js";
import { cutCodeUnits } from "../text.js";
import { changedSources, resolveMock } from "./mockTargets.js";
import { exportsMoved } from "./movedExports.js";
import { detailWithName } from "./testName.js";
import type { TouchedTests } from "./testPairs.js";

/** The longest specifier the detail shows, `…` included, in UTF-16 code units. */
const MAX_SPECIFIER = 120;

/**
 * The specifier as the detail shows it: every control character a space (the rule `detailWithName` applies to a name),
 * and, when longer than 120 code units, cut so the kept text plus `…` is at most 120, one unit shorter when the cut
 * would split a surrogate pair.
 */
function shownSpecifier(specifier: string): string {
  const clean = detailWithName("", specifier, "");
  return cutCodeUnits(clean, MAX_SPECIFIER);
}

function detailOf(mock: TestModuleMock, target: string): string {
  return detailWithName(
    `${mock.callee}("${shownSpecifier(mock.specifier ?? "")}") replaces `,
    target,
    ", a source file this change also edits, so the test may not run the code under review.",
  );
}

/** The targets a file's mocks resolve to against `path`, each with the line of its first mock. */
function targetsOf(path: string, mocks: readonly TestModuleMock[], changed: ReadonlyMap<string, string>) {
  const targets = new Map<string, { mock: TestModuleMock }>();
  for (const mock of mocks) {
    const target = resolveMock(path, mock, changed);
    if (target === null) continue;
    const seen = targets.get(target);
    if (seen === undefined || mock.line < seen.mock.line) targets.set(target, { mock });
  }
  return targets;
}

/** The changed sources (`changedSources`) plus every source file the diff deletes, each mapped to its own path. */
function changedOrDeletedSources(diff: readonly DiffFile[], changed: ReadonlyMap<string, string>): Map<string, string> {
  const sources = new Map(changed);
  for (const file of diff) {
    if (file.status === "deleted" && !isTestFile(file.path)) sources.set(file.path, file.path);
  }
  return sources;
}

/**
 * TI12, a module under test mocked. A mock new at head (a `vi.mock`, `vi.doMock`, `jest.mock`, `jest.doMock` or Python
 * patch call) whose specifier resolves to a source file the diff adds, modifies or renames is one `warn` finding per
 * test file and target, at the head path and the line of the file's first such mock. A mock is not new when the same
 * file's base mocks resolved to the same target, or when another compared test file had a mock of the target at base
 * and has none at head (the mock moved), or when it followed a moved module: the same compared file mocked another
 * source file at base (changed or deleted) that it no longer mocks at head, and the diff moves at least one export
 * from that file to the target (`exportsMoved`). The detail is fixed text around the callee, the sanitized specifier
 * (cut to 120 code units) and the target path; no test name or body text reaches it.
 */
export function detectTI12(
  touched: Pick<TouchedTests, "pairs" | "added">,
  diff: readonly DiffFile[],
): TestIntegritySignal[] {
  const changed = changedSources(diff);
  if (changed.size === 0) return [];
  const withDeleted = changedOrDeletedSources(diff, changed);
  const entries = new Map(diff.map((file) => [file.path, file]));

  const compared = touched.pairs.map((file) => {
    const head = targetsOf(file.headPath, file.headMocks, changed);
    // The sources this file mocked at base and no longer mocks at head, a deleted source included.
    const dropped = [...targetsOf(file.basePath, file.baseMocks, withDeleted).keys()].filter((t) => !head.has(t));
    return { file, base: targetsOf(file.basePath, file.baseMocks, changed), head, dropped };
  });
  // A target a compared file mocked at base and no longer mocks at head moved: a mock of it elsewhere is not new.
  const moved = new Set<string>();
  for (const { base, head } of compared) {
    for (const target of base.keys()) {
      if (!head.has(target)) moved.add(target);
    }
  }

  const found: TestIntegritySignal[] = [];
  const report = (
    headPath: string,
    head: Map<string, { mock: TestModuleMock }>,
    base: Map<string, unknown>,
    dropped: readonly string[],
  ) => {
    for (const [target, { mock }] of head) {
      if (base.has(target) || moved.has(target)) continue;
      // The file's mock followed a module moved in this change: the same mock as at base, at the module's new path.
      if (dropped.some((old) => exportsMoved(entries.get(old), entries.get(target)))) continue;
      found.push({ id: "TI12", severity: "warn", path: headPath, line: mock.line, detail: detailOf(mock, target) });
    }
  };
  for (const { file, base, head, dropped } of compared) report(file.headPath, head, base, dropped);
  for (const file of touched.added) {
    report(file.headPath, targetsOf(file.headPath, file.headMocks, changed), new Map(), []);
  }
  return found;
}
