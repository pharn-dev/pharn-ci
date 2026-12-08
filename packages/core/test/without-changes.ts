// CORE-466: Report v2 gained the optional top-level `changes` object. Tests that compare a report, or a golden
// report.json, with a value or a digest written before it existed compute it over `withoutChanges(...)` or
// `withoutChangesJson(...)`. They remove only the top-level key, so every other byte is still compared.

/** A shallow copy of `report` without its top-level `changes` key; nothing else is removed. The input is not changed. */
export function withoutChanges<T extends object>(report: T): Omit<T, "changes"> {
  const { changes: _changes, ...rest } = report as T & { changes?: unknown };
  return rest;
}

/** A report.json text without its top-level `changes` key, written the way the goldens are written. */
export function withoutChangesJson(text: string): string {
  return `${JSON.stringify(withoutChanges(JSON.parse(text) as object), null, 2)}\n`;
}
