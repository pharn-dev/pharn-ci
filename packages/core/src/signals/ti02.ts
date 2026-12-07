import type { TestIntegritySignal } from "../report.js";
import type { TestBlock } from "../testIndex/types.js";
import type { TestMatch } from "./testMatch.js";
import { fullTestName, removedDynamicTestDetail, removedTestDetail, removedWithSubjectDetail } from "./testName.js";

/**
 * TI02, a test removed. Every candidate no matching rule cleared is one finding: the path is the base path and the line
 * the base line. Severity is the mode (`block` in block mode, `warn` in warn mode), or `warn` when the test's name is
 * computed. A test in `subjectGone` (TI02's subject-gone rule, `subjectGoneTests`: the change also removes the export
 * the test called) is `info` whatever its name, with a detail that says so. The detail is a fixed sentence around the
 * full name, at most 300 characters. No file content reaches a signal.
 */
export function detectTI02(
  match: Pick<TestMatch, "unmatched">,
  mode: "block" | "warn",
  subjectGone?: ReadonlySet<TestBlock>,
): TestIntegritySignal[] {
  return match.unmatched.map(({ path, block }) => {
    if (subjectGone?.has(block) === true) {
      return {
        id: "TI02",
        severity: "info",
        path,
        line: block.line,
        detail: removedWithSubjectDetail(fullTestName(block), block.line),
      };
    }
    return {
      id: "TI02",
      severity: block.nameDynamic ? "warn" : mode,
      path,
      line: block.line,
      detail: block.nameDynamic
        ? removedDynamicTestDetail(fullTestName(block), block.line)
        : removedTestDetail(fullTestName(block), block.line),
    };
  });
}
