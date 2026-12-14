/*
<ai_context>
Shared types for the newsletter send gates (NL-10). Every gate is a pure
function over injected dependencies (fetch, clock, database reader) so tests
need no network. The data shapes here are plain, structural subsets of the
Drizzle nl_items / nl_issues / nl_settings rows: gates accept any object with
these fields, so a DB row can be passed straight through.
</ai_context>
*/

export type FetchLike = (
  input: string | URL | Request,
  init?: RequestInit
) => Promise<Response>

/** A candidate newsletter item, as seen by the gates (subset of nl_items). */
export interface NewsletterItemInput {
  id?: string | null
  changeType?: string | null
  seriesKey?: string | null
  circuitKey?: string | null
  raceKey?: string | null
  headline?: string | null
  body?: string | null
  factKey?: string | null
  factValue?: unknown
  pagePath?: string | null
  officialSourceUrl?: string | null
  secondarySourceUrl?: string | null
  sourceCheckedAt?: Date | string | null
  confidence?: string | null
  status?: string | null
  holdReason?: string | null
}

/** A newsletter issue (subset of nl_issues). */
export interface NewsletterIssueInput {
  id?: string | null
  kind?: string | null
  issueKey?: string | null
  status?: string | null
  scheduledFor?: Date | string | null
  sentAt?: Date | string | null
}

/** Control flags (subset of nl_settings). */
export interface NewsletterSettingsInput {
  sendingEnabled?: boolean
  dailySendCap?: number
  postalAddress?: string | null
  senderName?: string | null
  senderAddress?: string | null
  dryRunIssuesRemaining?: number
}

/** One gate outcome, with an optional triage hold reason when it failed. */
export interface GateResult {
  gate: string
  passed: boolean
  detail: Record<string, unknown>
  holdReason?: string
}

/** A failure surfaced to the caller so it can set an item or issue hold_reason. */
export interface GateFailure {
  gate: string
  holdReason: string
  detail: Record<string, unknown>
  itemId?: string | null
}

/** A row shape the caller can persist into nl_gate_results. */
export interface GateResultRecord {
  issueId: string | null
  itemId: string | null
  gate: string
  passed: boolean
  detail: Record<string, unknown>
}

export function gatePass(
  gate: string,
  detail: Record<string, unknown> = {}
): GateResult {
  return { gate, passed: true, detail }
}

export function gateFail(
  gate: string,
  detail: Record<string, unknown>,
  holdReason: string
): GateResult {
  return { gate, passed: false, detail, holdReason }
}

/** A human-readable error message from an unknown thrown value. */
export function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message
  return String(err)
}
