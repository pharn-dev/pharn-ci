/**
 * The workspace flags a package manager takes before the script name (`npm -r test`, `pnpm --filter core test`): one
 * list, read by TI11's test-command keys (`ti11Keys.ts`) and by the positional reader of TI10 (`scriptPositionals.ts`).
 * Every flag is plain text of dashes and letters, so the regex forms below join them with no escaping.
 */

/** Workspace flags that take no value. */
export const PM_PLAIN_FLAGS: ReadonlySet<string> = new Set([
  "-r",
  "--recursive",
  "-w",
  "--workspace-root",
  "-ws",
  "--workspaces",
  "--if-present",
]);

/** Workspace flags each followed by a value, as the next word or written `--flag=value`. */
export const PM_VALUE_FLAGS: ReadonlySet<string> = new Set([
  "--filter",
  "-F",
  "-C",
  "--dir",
  "--prefix",
  "--workspace",
  "--cwd",
]);

const PLAIN = [...PM_PLAIN_FLAGS].join("|");
const VALUE = [...PM_VALUE_FLAGS].join("|");

/** Any number of the flags as a regex source, each after white space: `-r`, `--filter core`, `--filter=core`, ... */
export const PM_FLAGS = String.raw`(?:\s+(?:${PLAIN}|(?:${VALUE})(?:=|\s+)\S+))*`;

/** One word that is a value flag with its value after `=`: `--filter=core`. */
export const PM_VALUE_FLAG_EQUALS = new RegExp(String.raw`^(?:${VALUE})=\S+$`);
