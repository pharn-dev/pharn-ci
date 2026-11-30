import type { DiffFile } from "../diff/unified.js";
import { isVendoredPath, parseVendoredAttributes } from "../gitattributes.js";
import { testConfigKind } from "../testConfig/kinds.js";
import { isTestConfigFile } from "../testSources.js";
import { byCodeUnit } from "../text.js";
import { isSnapshotFile, keepSignalFileText } from "./signalFiles.js";

/**
 * Split the parsed diff for the test-integrity signals: the entries they read, and the exempted entries a signal
 * would otherwise have read by name.
 *
 * An entry is exempt when the merge base's root `.gitattributes` marks it `linguist-vendored`: an added or modified
 * entry is judged by its `path`, a deleted entry by its `oldPath`, and a renamed entry only when both its paths are
 * vendored. With no text, or with no entry exempt, `signalDiff` is the input array itself, so every existing input
 * gives the same report as before.
 *
 * `skipped` lists, sorted by code unit, the exempted entries (by `path`) that a signal selects by name on their `path`
 * or `oldPath`: a file whose text the diff reader keeps (`keepSignalFileText`), a snapshot file, a test-runner config
 * (`testConfigKind`) or a test-config name the test sources read (`isTestConfigFile`). Every such file is named so a
 * skipped file is never silent.
 */
export function splitVendoredFiles(
  diff: readonly DiffFile[],
  baseGitattributes: string | undefined,
  configPath?: string,
  repoRoot?: string,
): { signalDiff: readonly DiffFile[]; skipped: string[] } {
  if (baseGitattributes === undefined) return { signalDiff: diff, skipped: [] };
  const attributes = parseVendoredAttributes(baseGitattributes);
  if (attributes.rules.length === 0) return { signalDiff: diff, skipped: [] };
  const kept = keepSignalFileText(configPath, repoRoot);
  const selectedByName = (path: string): boolean =>
    kept({ path, oldPath: path }) || isSnapshotFile(path) || testConfigKind(path) !== null || isTestConfigFile(path);
  const signalDiff: DiffFile[] = [];
  const skipped = new Set<string>();
  for (const file of diff) {
    const vendored =
      file.status === "renamed"
        ? isVendoredPath(attributes, file.path) && isVendoredPath(attributes, file.oldPath)
        : file.status === "deleted"
          ? isVendoredPath(attributes, file.oldPath)
          : isVendoredPath(attributes, file.path);
    if (!vendored) {
      signalDiff.push(file);
      continue;
    }
    if (selectedByName(file.path) || selectedByName(file.oldPath)) skipped.add(file.path);
  }
  if (signalDiff.length === diff.length) return { signalDiff: diff, skipped: [] };
  return { signalDiff, skipped: [...skipped].sort(byCodeUnit) };
}
