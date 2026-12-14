/*
<ai_context>
Pure newsletter digest model shared by the send pipeline and the weekly-issue
orchestrator. Everything here is a function of its inputs with no database, no
network and no server-only marker, so a dry-run script can import it directly.

It holds the item -> digest-item mapping, per-subscriber topic slicing,
subscriber eligibility, variant and idempotency hashing, and the email
transport types. send-issue.ts re-exports these names so existing callers are
unchanged.
</ai_context>
*/

import crypto from "node:crypto"
import type {
  WeeklyDigestEmailProps,
  WeeklyDigestItem
} from "@/components/emails/newsletter-weekly-digest"
import type {
  SelectNlItem,
  SelectNlSend,
  SelectNlSubscriber
} from "@/db/schema/newsletter-schema"
import { SITE_ORIGIN } from "@/lib/site-metadata"
import {
  SERIES_LABELS,
  SERIES_SLUGS,
  humanizeSlug,
  itemMatchesPreferences,
  type ChangeTypeSlug,
  type SeriesSlug
} from "./topic-keys"

export const RESEND_BATCH_SIZE = 100
export const DEFAULT_DAILY_SEND_CAP = 10000

export const COUNTED_SENT_STATUSES = [
  "sent",
  "delivered",
  "bounced",
  "complained"
] as const

const COUNTED_SENT_STATUS_SET: ReadonlySet<string> = new Set(
  COUNTED_SENT_STATUSES
)

export const SENDABLE_ISSUE_STATUSES = [
  "gated",
  "canary_sending",
  "sending",
  "sent"
] as const

const SAFE_IDEMPOTENCY_SEGMENT_RE = /^[A-Za-z0-9._-]+$/
const MAX_IDEMPOTENCY_KEY_LENGTH = 256
const RACE_SERIES_SUFFIX_RE = /-(?:f1|motogp|formula-e|indycar|wec)-\d{4}$/
const DISALLOWED_PHASE1_PATH_PREFIXES = ["/updates", "/newsletter/issues"]

const SERIES_SLUG_SET: ReadonlySet<string> = new Set(SERIES_SLUGS)
const CHANGE_TYPE_SLUG_SET: ReadonlySet<string> = new Set([
  "date-moved",
  "cancelled",
  "on-sale",
  "sale-ending",
  "grandstands",
  "transport",
  "hospitality-price"
])
const SENDABLE_ISSUE_STATUS_SET: ReadonlySet<string> = new Set(
  SENDABLE_ISSUE_STATUSES
)
const SUPPRESSED_SUBSCRIBER_STATUSES: ReadonlySet<
  SelectNlSubscriber["status"]
> = new Set(["unsubscribed", "bounced", "complained", "suppressed"])

export type SendableIssueKind = "weekly" | "instant"
export type SendSlice = SelectNlSend["slice"]

export interface SendIssueItem extends SelectNlItem {
  pageLabel?: string | null
  officialSourceName?: string | null
}

export interface CandidateSubscriber {
  subscriber: SelectNlSubscriber
  topicKeys: readonly string[]
}

export interface SubscriberStateSnapshot {
  subscribers: readonly SelectNlSubscriber[]
  suppressedEmails: ReadonlySet<string>
}

export interface ResolvedSendItem {
  digestItem: WeeklyDigestItem
  seriesSlug: SeriesSlug | null
  circuitSlug: string | null
  changeType: ChangeTypeSlug
}

export type SubscriberEligibility = "eligible" | "suppressed" | "ineligible"

export interface NewsletterBatchEmailMessage {
  from: string
  to: string
  subject: string
  html: string
  text: string
  replyTo?: string
  headers: Record<string, string>
  idempotencyKey: string
}

export interface NewsletterBatchSendRequest {
  messages: readonly NewsletterBatchEmailMessage[]
  idempotencyKey: string
}

export interface NewsletterBatchSendResult {
  ids: string[] | null
  error: { name?: string; message?: string } | null
}

export interface NewsletterBatchClient {
  sendBatch(
    request: NewsletterBatchSendRequest
  ): Promise<NewsletterBatchSendResult>
}

export interface RenderedDigestOutput {
  subject: string
  previewText: string
  html: string
  text: string
}

export type DigestRenderer = (
  props: WeeklyDigestEmailProps
) => Promise<RenderedDigestOutput>

export function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  )
}

export function resolveDailySendCap(
  dailySendCap: number | null | undefined
): number {
  if (
    dailySendCap === null ||
    dailySendCap === undefined ||
    !Number.isFinite(dailySendCap)
  ) {
    return DEFAULT_DAILY_SEND_CAP
  }
  return Math.max(0, Math.floor(dailySendCap))
}

export function computeRemainingDailyCapacity(
  dailySendCap: number | null | undefined,
  sentToday: number
): number {
  const cap = resolveDailySendCap(dailySendCap)
  const sent = Number.isFinite(sentToday) ? Math.max(0, sentToday) : 0
  return Math.max(0, cap - sent)
}

export function computeBatchLimit(
  remainingDailyCapacity: number,
  batchSize: number = RESEND_BATCH_SIZE
): number {
  const remaining = Number.isFinite(remainingDailyCapacity)
    ? Math.max(0, remainingDailyCapacity)
    : 0
  return Math.min(batchSize, remaining)
}

export function isCountedSendSince(
  send: Pick<SelectNlSend, "status" | "sentAt">,
  since: Date
): boolean {
  if (!COUNTED_SENT_STATUS_SET.has(send.status)) return false
  if (!send.sentAt) return false
  const sentAt =
    send.sentAt instanceof Date ? send.sentAt : new Date(send.sentAt)
  if (Number.isNaN(sentAt.getTime())) return false
  return sentAt.getTime() >= since.getTime()
}

export function chunkArray<T>(items: readonly T[], size: number): T[][] {
  if (items.length === 0) return []
  const chunks: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size))
  }
  return chunks
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function buildSendIdempotencyKey(
  issueId: string,
  subscriberId: string
): string {
  const cleanIssue = issueId.trim()
  const cleanSubscriber = subscriberId.trim()
  if (!cleanIssue || !cleanSubscriber) {
    throw new Error(
      "issueId and subscriberId are required for idempotency keys"
    )
  }

  if (
    SAFE_IDEMPOTENCY_SEGMENT_RE.test(cleanIssue) &&
    SAFE_IDEMPOTENCY_SEGMENT_RE.test(cleanSubscriber)
  ) {
    const direct = `nl-send/${cleanIssue}/${cleanSubscriber}`
    if (direct.length <= MAX_IDEMPOTENCY_KEY_LENGTH) {
      return direct
    }
  }

  const digest = crypto
    .createHash("sha256")
    .update(JSON.stringify([cleanIssue, cleanSubscriber]), "utf8")
    .digest("hex")
  return `nl-send/${digest}`
}

export function buildBatchIdempotencyKey(
  issueId: string,
  subscriberIds: readonly string[]
): string {
  const keys = subscriberIds.map(subscriberId =>
    buildSendIdempotencyKey(issueId, subscriberId)
  )
  const digest = crypto
    .createHash("sha256")
    .update(JSON.stringify({ issueId: issueId.trim(), keys }), "utf8")
    .digest("hex")
  return `nl-batch/${digest.slice(0, 48)}`
}

export function computeVariantHash(input: {
  issueId: string
  kind: SendableIssueKind
  issueKey: string
  itemIds: readonly string[]
}): string {
  return crypto
    .createHash("sha256")
    .update(
      JSON.stringify({
        issueId: input.issueId,
        kind: input.kind,
        issueKey: input.issueKey,
        itemIds: input.itemIds
      }),
      "utf8"
    )
    .digest("hex")
}

function stripKeyPrefix(
  value: string | null | undefined,
  prefix: string
): string | null {
  if (!value) return null
  const trimmed = value.trim().toLowerCase()
  if (!trimmed) return null
  const marker = `${prefix}:`
  return trimmed.startsWith(marker) ? trimmed.slice(marker.length) : trimmed
}

function isAllowedPhase1PagePath(pagePath: string): boolean {
  const trimmed = pagePath.trim()
  if (!trimmed) return false
  let pathname: string
  try {
    pathname = trimmed.startsWith("/")
      ? new URL(trimmed, SITE_ORIGIN).pathname
      : new URL(trimmed).pathname
  } catch {
    return false
  }
  const lower = pathname.toLowerCase()
  return !DISALLOWED_PHASE1_PATH_PREFIXES.some(
    prefix => lower === prefix || lower.startsWith(`${prefix}/`)
  )
}

function derivePageLabel(pagePath: string): string {
  let pathname = pagePath.trim()
  try {
    pathname = pathname.startsWith("/")
      ? new URL(pathname, SITE_ORIGIN).pathname
      : new URL(pathname).pathname
  } catch {
    return "View update on PitLane Travel"
  }

  const segments = pathname.split("/").filter(Boolean)
  if (
    segments[0] === "circuits" &&
    segments[1] &&
    segments[2] === "grandstands"
  ) {
    return `${humanizeSlug(segments[1])} grandstand guide`
  }
  if (segments[0] === "circuits" && segments[1]) {
    return `${humanizeSlug(segments[1])} circuit guide`
  }
  if (segments[0] === "races" && segments[1]) {
    const cleaned = segments[1].replace(RACE_SERIES_SUFFIX_RE, "")
    return `${humanizeSlug(cleaned || segments[1])} race guide`
  }
  if (segments[0] === "series" && segments[1]) {
    const label =
      (SERIES_LABELS as Record<string, string>)[segments[1]] ??
      humanizeSlug(segments[1])
    return `${label} guide`
  }
  return "View update on PitLane Travel"
}

function deriveOfficialSourceName(officialSourceUrl: string): string {
  try {
    const parsed = new URL(officialSourceUrl.trim())
    const host = parsed.hostname.replace(/^www\./i, "")
    return host || "Official source"
  } catch {
    return "Official source"
  }
}

export function toWeeklyDigestItem(
  item: SendIssueItem
): ResolvedSendItem | null {
  if (item.status === "held" || item.status === "retracted") {
    return null
  }
  if (!CHANGE_TYPE_SLUG_SET.has(item.changeType)) {
    return null
  }

  const headline = item.headline?.trim()
  const body = item.body?.trim()
  const pagePath = item.pagePath?.trim()
  const officialSourceUrl = item.officialSourceUrl?.trim()

  if (!headline || !body || !pagePath || !officialSourceUrl) {
    return null
  }
  if (!isAllowedPhase1PagePath(pagePath)) {
    return null
  }

  let parsedSource: URL
  try {
    parsedSource = new URL(officialSourceUrl)
  } catch {
    return null
  }
  if (parsedSource.protocol !== "https:" && parsedSource.protocol !== "http:") {
    return null
  }

  if (!item.sourceCheckedAt) {
    return null
  }
  const checkedAt =
    item.sourceCheckedAt instanceof Date
      ? item.sourceCheckedAt
      : new Date(item.sourceCheckedAt)
  if (!Number.isFinite(checkedAt.getTime())) {
    return null
  }

  const rawSeries = stripKeyPrefix(item.seriesKey, "series")
  const seriesSlug =
    rawSeries && SERIES_SLUG_SET.has(rawSeries)
      ? (rawSeries as SeriesSlug)
      : null
  const circuitSlug = stripKeyPrefix(item.circuitKey, "circuit")
  const changeType = item.changeType as ChangeTypeSlug

  return {
    seriesSlug,
    circuitSlug,
    changeType,
    digestItem: {
      id: item.id,
      changeType,
      seriesKey: seriesSlug,
      circuitKey: circuitSlug,
      raceKey: item.raceKey,
      headline,
      body,
      pagePath,
      pageLabel: item.pageLabel?.trim() || derivePageLabel(pagePath),
      officialSourceName:
        item.officialSourceName?.trim() ||
        deriveOfficialSourceName(officialSourceUrl),
      officialSourceUrl,
      sourceCheckedAt: checkedAt
    }
  }
}

export function selectSubscriberItemSlice(
  items: readonly ResolvedSendItem[],
  topicKeys: readonly string[]
): ResolvedSendItem[] {
  return items.filter(item =>
    itemMatchesPreferences(
      {
        series: item.seriesSlug,
        circuit: item.circuitSlug,
        type: item.changeType
      },
      topicKeys
    )
  )
}

export function classifySubscriberEligibility(
  subscriber: Pick<
    SelectNlSubscriber,
    | "email"
    | "status"
    | "unsubscribedAt"
    | "frequencyWeekly"
    | "frequencyInstant"
  > | null,
  issueKind: SendableIssueKind,
  suppressedEmails: ReadonlySet<string>
): SubscriberEligibility {
  if (!subscriber) {
    return "suppressed"
  }
  if (suppressedEmails.has(normalizeEmail(subscriber.email))) {
    return "suppressed"
  }
  if (
    SUPPRESSED_SUBSCRIBER_STATUSES.has(subscriber.status) ||
    subscriber.unsubscribedAt !== null
  ) {
    return "suppressed"
  }
  if (subscriber.status !== "active") {
    return "ineligible"
  }
  if (issueKind === "weekly" && subscriber.frequencyWeekly !== true) {
    return "ineligible"
  }
  if (issueKind === "instant" && subscriber.frequencyInstant !== true) {
    return "ineligible"
  }
  return "eligible"
}
