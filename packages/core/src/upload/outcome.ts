import { withMessageFix } from "../fix/attach.js";
import { type Message, type Report, verdictOf } from "../report.js";

/** The largest `report.json` the Action offers for upload, in bytes of the gzip-free archive text. */
export const UPLOAD_REPORT_MAX_BYTES = 5_242_880;

/**
 * The refusals pharn.dev answers with a `403` and a `code` for a repository its GitHub App sees (CORE-443), which the
 * comment's footer explains: the repository is not turned on in its workspace, it is over the workspace plan's
 * repository limit, or the App's installation is suspended. A closed list; any other code is not explained.
 */
export const UPLOAD_REFUSAL_CODES = ["repo_not_enabled", "repo_over_plan_limit", "installation_suspended"] as const;
export type UploadRefusalCode = (typeof UPLOAD_REFUSAL_CODES)[number];

/**
 * A refused upload the Action explains: the app's code and where to act — the workspace's repository list when the
 * app named one on its own origin, else the app's origin (`https://pharn.dev/`). The Action validates `url` (an https
 * URL of printable ASCII on the app origin, `/<slug>/repos` or `/`); only the Action reads it, never the report.
 */
export interface UploadRefusal {
  code: UploadRefusalCode;
  url: string;
}

/** How the upload of a run ended. `reason` is for the log; the report carries only the status (and the URL). */
export type UploadOutcome =
  /**
   * `junit` is true when the stored archive held the run's normalised JUnit results. `appCommented` is true when the
   * app's answer carried a usable `commentUrl` (the App posted or edited the pull request comment before answering);
   * only the Action reads it, to skip its own comment, and the report never carries it.
   */
  | { status: "ok"; runUrl: string; junit?: boolean; appCommented?: boolean }
  | { status: "skipped"; reason: "input-never" | "pull-request-target" | "no-meta" | "no-oidc" | "no-installation" }
  /** `refusal` is set when the app refused the run with one of `UPLOAD_REFUSAL_CODES` (CORE-443). */
  | { status: "failed"; reason: string; refusal?: UploadRefusal }
  | { status: "too_large"; maxBytes: number | null };

const TOO_LARGE_TAIL = "The check ran in full; only the history on pharn.dev misses this run.";

/** The `UPLOAD_TOO_LARGE` text, with the byte limit when the app named one. */
function tooLargeText(maxBytes: number | null): string {
  const size = typeof maxBytes === "number" ? ` (${maxBytes} bytes)` : "";
  return `The run was not uploaded to pharn.dev: the report is larger than the upload limit${size}. ${TOO_LARGE_TAIL}`;
}

/**
 * The report with `meta.upload` set to the outcome's status (and `runUrl` for `ok`). A report without run metadata is
 * returned as it is. `too_large` also adds one `UPLOAD_TOO_LARGE` warning, which can move a passing verdict to warn;
 * no other status touches the messages or the verdict. An `ok` outcome whose archive held the JUnit results sets
 * `flaky.uploaded` to true. The input is not changed.
 */
export function withUploadOutcome(report: Report, outcome: UploadOutcome): Report {
  if (report.meta === undefined) return report;
  const upload =
    outcome.status === "ok" ? { status: "ok" as const, runUrl: outcome.runUrl } : { status: outcome.status };
  const meta = { ...report.meta, upload };
  if (outcome.status === "ok" && outcome.junit === true && report.flaky !== undefined) {
    return { ...report, flaky: { ...report.flaky, uploaded: true }, meta };
  }
  if (outcome.status !== "too_large") return { ...report, meta };
  const message: Message = withMessageFix({
    level: "warn",
    code: "UPLOAD_TOO_LARGE",
    text: tooLargeText(outcome.maxBytes),
  });
  const messages = [...report.messages, message];
  // The verdict only rises: a passing run gets the warning's level, a warn or fail stays.
  const verdict = report.verdict === "pass" ? verdictOf(messages) : report.verdict;
  return { ...report, messages, verdict, meta };
}
