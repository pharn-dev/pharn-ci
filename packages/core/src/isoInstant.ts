/** Days from 1970-01-01 to a proleptic Gregorian date (Hinnant's days_from_civil). */
export function daysFromCivil(year: number, month: number, day: number): number {
  const y = month <= 2 ? year - 1 : year;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (month + (month > 2 ? -3 : 9)) + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

/** GitHub's time form, `YYYY-MM-DDTHH:MM:SSZ`, with an optional fraction of a second. Nothing else. */
const INSTANT = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?Z$/;

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31;
}

/**
 * A time in GitHub's form (`2026-10-20T12:00:00Z`, with an optional fraction of a second) as milliseconds since
 * 1970-01-01T00:00:00Z, or `undefined` for anything else: a non-string, an empty string, a date with no time, a space
 * for the `T`, no zone, an offset, a lower-case `t` or `z`, surrounding whitespace, a day the month does not have, hour
 * 24, second 60. Stricter than `parseIsoTime` on purpose: the accept label fails closed on any time that is not
 * GitHub's own form. The fraction is a decimal fraction of a second, padded on the right with zeros to three digits
 * and then cut (`.5` is 500 ms, `.05` is 50 ms, `.123999` is 123 ms), never rounded. Core reads no clock and uses no
 * `Date`: this is calendar arithmetic only.
 */
export function parseIsoInstant(value: unknown): number | undefined {
  if (typeof value !== "string" || value.length > 40) return undefined;
  const match = INSTANT.exec(value);
  if (match === null) return undefined;
  const [year, month, day, hour, minute, second] = [1, 2, 3, 4, 5, 6].map((i) => Number(match[i])) as [
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return undefined;
  if (hour > 23 || minute > 59 || second > 59) return undefined;
  const millis = Number((match[7] ?? "").padEnd(3, "0").slice(0, 3));
  const seconds = daysFromCivil(year, month, day) * 86_400 + hour * 3600 + minute * 60 + second;
  return seconds * 1000 + millis;
}
