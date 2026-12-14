import "server-only"

import crypto from "node:crypto"
import { and, asc, eq, gte, inArray, isNull, sql } from "drizzle-orm"
import type { CreateBatchOptions, CreateBatchRequestOptions } from "resend"
import {
  DEFAULT_SENDER_ADDRESS,
  DEFAULT_SENDER_NAME,
  formatDigestDate,
  renderWeeklyDigest,
  type WeeklyDigestEmailProps,
  type WeeklyDigestItem
} from "@/components/emails/newsletter-weekly-digest"
import { db } from "@/db/db"
import {
  nlIssueItemsTable,
  nlIssuesTable,
  nlItemsTable,
  nlPreferencesTable,
  nlSendsTable,
  nlSubscribersTable,
  nlSuppressionsTable,
  type InsertNlSend,
  type SelectNlIssue,
  type SelectNlItem,
  type SelectNlSend,
  type SelectNlSetting,
  type SelectNlSubscriber
} from "@/db/schema/newsletter-schema"
import { resend } from "@/lib/resend"
import { SITE_ORIGIN } from "@/lib/site-metadata"
import {
  buildListUnsubscribeHeaders,
  buildUnsubscribePageUrl,
  resolveNewsletterSiteOrigin
} from "./list-unsubscribe"
import {
  drizzleSettingsStore,
  getSendingState,
  isValidSenderAddress,
  type EnvRecord,
  type SendingBlockReason,
  type SendingState,
  type SettingsStore
} from "./settings"
import {
  drizzleTokenStore,
  hashToken,
  issueToken,
  type TokenStore
} from "./tokens"
import {
  CHANGE_TYPE_SLUGS,
  SERIES_LABELS,
  SERIES_SLUGS,
  humanizeSlug,
  itemMatchesPreferences,
  type ChangeTypeSlug,
  type SeriesSlug
} from "./topic-keys"
import { buildPreferencesUrl } from "./urls"

export const RESEND_BATCH_SIZE = 100
export const WEEKLY_DIGEST_CAP_WINDOW_DAYS = 7
export const WEEKLY_DIGEST_CAP_PER_SUBSCRIBER = 1

export const COUNTED_SENT_STATUSES = [
  "sent",
  "delivered",
  "bounced",
  "complained"
] as const

export const SENDABLE_ISSUE_STATUSES = [
  "gated",
  "canary_sending",
  "sending",
  "sent"
] as const

const DB_CHUNK_SIZE = 500
const MS_PER_DAY = 24 * 60 * 60 * 1000
const HEADER_CONTROL_CHAR_RE = /[\r\n\x00-\x1f\x7f]/
const SAFE_IDEMPOTENCY_SEGMENT_RE = /^[A-Za-z0-9._-]+$/
const MAX_IDEMPOTENCY_KEY_LENGTH = 256
const RACE_SERIES_SUFFIX_RE = /-(?:f1|motogp|formula-e|indycar|wec)-\d{4}$/
const DISALLOWED_PHASE1_PATH_PREFIXES = ["/updates", "/newsletter/issues"]

const SERIES_SLUG_SET: ReadonlySet<string> = new Set(SERIES_SLUGS)
const CHANGE_TYPE_SLUG_SET: ReadonlySet<string> = new Set(CHANGE_TYPE_SLUGS)
const SENDABLE_ISSUE_STATUS_SET: ReadonlySet<string> = new Set(
  SENDABLE_ISSUE_STATUSES
)
const SUPPRESSED_SUBSCRIBER_STATUSES: ReadonlySet<
  SelectNlSubscriber["status"]
> = new Set(["unsubscribed", "bounced", "complained", "suppressed"])

const SEND_DISPATCH_LOCK_NAMESPACE = "nl_send_pipeline"
const SEND_DISPATCH_LOCK_KEY = "dispatch"

let hasWarnedMissingReplyTo = false
let hasWarnedInvalidReplyTo = false

export function resetSendIssueReplyToWarningStateForTests(): void {
  hasWarnedMissingReplyTo = false
  hasWarnedInvalidReplyTo = false
}

export type SendableIssueKind = "weekly" | "instant"
export type SendSlice = SelectNlSend["slice"]

export type SendIssueStatus =
  | "blocked"
  | "issue_not_found"
  | "unsupported_kind"
  | "issue_not_sendable"
  | "completed"
  | "stopped_by_kill_switch"
  | "stopped_by_daily_cap"
  | "stopped_on_error"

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

export interface SendStatusUpdate {
  sendId: string
  status: SelectNlSend["status"]
  variantHash?: string | null
  updatedAt: Date
}

export interface MarkSendSentUpdate {
  sendId: string
  resendEmailId: string
  sentAt: Date
}

export interface SendIssueStore {
  getIssue(issueId: string): Promise<SelectNlIssue | null>
  listIssueItems(issueId: string): Promise<SendIssueItem[]>
  listSendsForIssue(issueId: string): Promise<SelectNlSend[]>
  listQueuedSendIds(sendIds: readonly string[]): Promise<ReadonlySet<string>>
  listCandidateSubscribers(
    kind: SendableIssueKind
  ): Promise<CandidateSubscriber[]>
  findSuppressedEmails(
    normalizedEmails: readonly string[]
  ): Promise<ReadonlySet<string>>
  loadSubscriberStates(
    subscriberIds: readonly string[]
  ): Promise<SubscriberStateSnapshot>
  insertSendsIfAbsent(rows: readonly InsertNlSend[]): Promise<SelectNlSend[]>
  updateSendStatuses(updates: readonly SendStatusUpdate[]): Promise<void>
  markSendsSent(updates: readonly MarkSendSentUpdate[]): Promise<void>
  countSentSince(since: Date): Promise<number>
  countRecentSendsBySubscriber(params: {
    subscriberIds: readonly string[]
    issueKind: SendableIssueKind
    since: Date
  }): Promise<ReadonlyMap<string, number>>
  withSendDispatchLock<T>(
    fn: (lockedStore: SendIssueStore) => Promise<T>
  ): Promise<T>
}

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

export interface SendIssueOptions {
  slice?: SendSlice
  filterSubscriber?: (subscriber: SelectNlSubscriber) => boolean
  env?: EnvRecord
  now?: Date
  sendDate?: Date
  origin?: string
  store?: SendIssueStore
  settingsStore?: SettingsStore
  tokenStore?: TokenStore
  resendClient?: NewsletterBatchClient
  renderDigest?: DigestRenderer
  warn?: (event: string, metadata: Record<string, string>) => void
}

export interface SendIssueResult {
  issueId: string
  status: SendIssueStatus
  blockReasons: SendingBlockReason[]
  errorCode?: string
  totalEvaluated: number
  sent: number
  skipped: number
  suppressed: number
  failed: number
  alreadyProcessed: number
  cappedByDailyLimit: number
  cappedBySubscriberCap: number
  remainingQueued: number
  distinctVariantsRendered: number
  batchesSent: number
}

interface ResolvedSendItem {
  digestItem: WeeklyDigestItem
  seriesSlug: SeriesSlug | null
  circuitSlug: string | null
  changeType: ChangeTypeSlug
}

interface QueuedWorkItem {
  sendId: string
  subscriber: SelectNlSubscriber
  variantHash: string
}

function chunkArray<T>(items: readonly T[], size: number): T[][] {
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

export function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  )
}

export function subtractDays(date: Date, days: number): Date {
  return new Date(date.getTime() - days * MS_PER_DAY)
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

export type SubscriberEligibility = "eligible" | "suppressed" | "ineligible"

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

function sanitizeHeaderName(
  value: string | null | undefined,
  fallback: string
): string {
  if (!value) return fallback
  const cleaned = value.replace(HEADER_CONTROL_CHAR_RE, " ").trim()
  return cleaned || fallback
}

function resolveSenderIdentity(settings: SelectNlSetting): {
  senderName: string
  senderAddress: string
  from: string
} {
  const senderName = sanitizeHeaderName(
    settings.senderName,
    DEFAULT_SENDER_NAME
  )
  const senderAddress =
    settings.senderAddress &&
    !HEADER_CONTROL_CHAR_RE.test(settings.senderAddress) &&
    isValidSenderAddress(settings.senderAddress)
      ? settings.senderAddress.trim()
      : DEFAULT_SENDER_ADDRESS
  return {
    senderName,
    senderAddress,
    from: `${senderName} <${senderAddress}>`
  }
}

function resolveReplyTo(
  env: EnvRecord,
  warn: (event: string, metadata: Record<string, string>) => void
): string | undefined {
  const raw = env.NEWSLETTER_REPLY_TO
  if (!raw || !raw.trim()) {
    if (!hasWarnedMissingReplyTo) {
      hasWarnedMissingReplyTo = true
      warn("newsletter_reply_to_unset", {
        reason: "NEWSLETTER_REPLY_TO is not set; omitting Reply-To header"
      })
    }
    return undefined
  }

  const trimmed = raw.trim()
  if (HEADER_CONTROL_CHAR_RE.test(trimmed) || !isValidSenderAddress(trimmed)) {
    if (!hasWarnedInvalidReplyTo) {
      hasWarnedInvalidReplyTo = true
      warn("newsletter_reply_to_invalid", {
        reason: "NEWSLETTER_REPLY_TO is invalid; omitting Reply-To header"
      })
    }
    return undefined
  }

  return trimmed
}

function buildReasonForReceiving(kind: SendableIssueKind): string {
  if (kind === "instant") {
    return "You received this race alert because you subscribed to instant updates on PitLane Travel."
  }
  return "You received this Thursday weekly roundup because you subscribed to race updates on PitLane Travel."
}

async function readCheckedSendingState(
  settingsStore: SettingsStore,
  env: EnvRecord
): Promise<{ state: SendingState; settings: SelectNlSetting | null }> {
  let loadedSettings: SelectNlSetting | null = null
  const captureStore: SettingsStore = {
    async readSettings() {
      loadedSettings = await settingsStore.readSettings()
      return loadedSettings
    }
  }

  try {
    const state = await getSendingState({ env, store: captureStore })
    if (!state.enabled || !loadedSettings) {
      return {
        state: state.enabled
          ? { enabled: false, reasons: ["settings_row_missing"] }
          : state,
        settings: null
      }
    }
    return { state, settings: loadedSettings }
  } catch {
    return {
      state: { enabled: false, reasons: ["settings_read_error"] },
      settings: null
    }
  }
}

export const defaultResendBatchClient: NewsletterBatchClient = {
  async sendBatch(request) {
    const sdkPayload: CreateBatchOptions = request.messages.map(message => ({
      from: message.from,
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
      ...(message.replyTo ? { replyTo: message.replyTo } : {}),
      headers: { ...message.headers }
    }))

    const requestOptions = {
      idempotencyKey: request.idempotencyKey
    } as unknown as CreateBatchRequestOptions

    const response = await resend.batch.send(sdkPayload, requestOptions)
    if (response.error) {
      return {
        ids: null,
        error: {
          name: response.error.name,
          message: response.error.message
        }
      }
    }

    const rows = response.data?.data
    if (!Array.isArray(rows)) {
      return {
        ids: null,
        error: {
          name: "invalid_response",
          message: "Resend batch response did not include message ids"
        }
      }
    }

    return {
      ids: rows.map(row => row.id),
      error: null
    }
  }
}

type DrizzleExecutor = Pick<
  typeof db,
  "select" | "insert" | "update" | "execute" | "transaction"
>

function createDrizzleSendIssueStore(
  executor: DrizzleExecutor,
  inTransaction: boolean
): SendIssueStore {
  const store: SendIssueStore = {
    async getIssue(issueId) {
      const [row] = await executor
        .select()
        .from(nlIssuesTable)
        .where(eq(nlIssuesTable.id, issueId))
        .limit(1)
      return row ?? null
    },

    async listIssueItems(issueId) {
      const rows = await executor
        .select({ item: nlItemsTable })
        .from(nlIssueItemsTable)
        .innerJoin(nlItemsTable, eq(nlIssueItemsTable.itemId, nlItemsTable.id))
        .where(eq(nlIssueItemsTable.issueId, issueId))
        .orderBy(asc(nlIssueItemsTable.position), asc(nlItemsTable.id))
      return rows.map(row => row.item)
    },

    async listSendsForIssue(issueId) {
      return executor
        .select()
        .from(nlSendsTable)
        .where(eq(nlSendsTable.issueId, issueId))
    },

    async listQueuedSendIds(sendIds) {
      const uniqueIds = [...new Set(sendIds.filter(Boolean))]
      const queuedIds = new Set<string>()
      for (const idChunk of chunkArray(uniqueIds, DB_CHUNK_SIZE)) {
        const rows = await executor
          .select({ id: nlSendsTable.id })
          .from(nlSendsTable)
          .where(
            and(
              inArray(nlSendsTable.id, idChunk),
              eq(nlSendsTable.status, "queued")
            )
          )
        for (const row of rows) {
          queuedIds.add(row.id)
        }
      }
      return queuedIds
    },

    async listCandidateSubscribers(kind) {
      const frequencyCondition =
        kind === "weekly"
          ? eq(nlSubscribersTable.frequencyWeekly, true)
          : eq(nlSubscribersTable.frequencyInstant, true)

      const subscribers = await executor
        .select()
        .from(nlSubscribersTable)
        .where(
          and(
            eq(nlSubscribersTable.status, "active"),
            isNull(nlSubscribersTable.unsubscribedAt),
            frequencyCondition,
            sql`NOT EXISTS (
              SELECT 1 FROM ${nlSuppressionsTable}
              WHERE lower(${nlSuppressionsTable.email}) = lower(${nlSubscribersTable.email})
            )`
          )
        )
        .orderBy(asc(nlSubscribersTable.id))

      const prefsBySubscriber = new Map<string, string[]>()
      for (const idChunk of chunkArray(
        subscribers.map(subscriber => subscriber.id),
        DB_CHUNK_SIZE
      )) {
        const prefRows = await executor
          .select({
            subscriberId: nlPreferencesTable.subscriberId,
            topicKey: nlPreferencesTable.topicKey
          })
          .from(nlPreferencesTable)
          .where(inArray(nlPreferencesTable.subscriberId, idChunk))

        for (const row of prefRows) {
          const list = prefsBySubscriber.get(row.subscriberId)
          if (list) {
            list.push(row.topicKey)
          } else {
            prefsBySubscriber.set(row.subscriberId, [row.topicKey])
          }
        }
      }

      return subscribers.map(subscriber => ({
        subscriber,
        topicKeys: (prefsBySubscriber.get(subscriber.id) ?? []).sort()
      }))
    },

    async findSuppressedEmails(normalizedEmails) {
      const uniqueEmails = [
        ...new Set(normalizedEmails.map(normalizeEmail).filter(Boolean))
      ]
      const suppressed = new Set<string>()

      for (const emailChunk of chunkArray(uniqueEmails, DB_CHUNK_SIZE)) {
        const rows = await executor
          .select({ email: nlSuppressionsTable.email })
          .from(nlSuppressionsTable)
          .where(inArray(sql`lower(${nlSuppressionsTable.email})`, emailChunk))
        for (const row of rows) {
          suppressed.add(normalizeEmail(row.email))
        }
      }

      return suppressed
    },

    async loadSubscriberStates(subscriberIds) {
      const uniqueIds = [...new Set(subscriberIds.filter(Boolean))]
      const subscribers: SelectNlSubscriber[] = []

      for (const idChunk of chunkArray(uniqueIds, DB_CHUNK_SIZE)) {
        const rows = await executor
          .select()
          .from(nlSubscribersTable)
          .where(inArray(nlSubscribersTable.id, idChunk))
        subscribers.push(...rows)
      }

      const suppressedEmails = await store.findSuppressedEmails(
        subscribers.map(subscriber => subscriber.email)
      )

      return { subscribers, suppressedEmails }
    },

    async insertSendsIfAbsent(rows) {
      const inserted: SelectNlSend[] = []
      for (const chunk of chunkArray(rows, DB_CHUNK_SIZE)) {
        const batch = await executor
          .insert(nlSendsTable)
          .values(chunk)
          .onConflictDoNothing({
            target: [nlSendsTable.issueId, nlSendsTable.subscriberId]
          })
          .returning()
        inserted.push(...batch)
      }
      return inserted
    },

    async updateSendStatuses(updates) {
      if (updates.length === 0) return
      const apply = async (runner: Pick<typeof db, "update">) => {
        for (const update of updates) {
          await runner
            .update(nlSendsTable)
            .set({
              status: update.status,
              ...(update.variantHash !== undefined
                ? { variantHash: update.variantHash }
                : {}),
              updatedAt: update.updatedAt
            })
            .where(eq(nlSendsTable.id, update.sendId))
        }
      }
      if (inTransaction) {
        await apply(executor)
      } else {
        await executor.transaction(async tx => apply(tx))
      }
    },

    async markSendsSent(updates) {
      if (updates.length === 0) return
      const apply = async (runner: Pick<typeof db, "update">) => {
        for (const update of updates) {
          await runner
            .update(nlSendsTable)
            .set({
              status: "sent",
              resendEmailId: update.resendEmailId,
              sentAt: update.sentAt,
              updatedAt: update.sentAt
            })
            .where(eq(nlSendsTable.id, update.sendId))
        }
      }
      if (inTransaction) {
        await apply(executor)
      } else {
        await executor.transaction(async tx => apply(tx))
      }
    },

    async countSentSince(since) {
      const [row] = await executor
        .select({ count: sql<number>`count(*)::int` })
        .from(nlSendsTable)
        .where(
          and(
            inArray(nlSendsTable.status, [...COUNTED_SENT_STATUSES]),
            gte(nlSendsTable.sentAt, since)
          )
        )
      return Number(row?.count ?? 0)
    },

    async countRecentSendsBySubscriber({ subscriberIds, issueKind, since }) {
      const uniqueIds = [...new Set(subscriberIds.filter(Boolean))]
      const counts = new Map<string, number>()

      for (const idChunk of chunkArray(uniqueIds, DB_CHUNK_SIZE)) {
        const rows = await executor
          .select({
            subscriberId: nlSendsTable.subscriberId,
            count: sql<number>`count(*)::int`
          })
          .from(nlSendsTable)
          .innerJoin(nlIssuesTable, eq(nlSendsTable.issueId, nlIssuesTable.id))
          .where(
            and(
              inArray(nlSendsTable.subscriberId, idChunk),
              eq(nlIssuesTable.kind, issueKind),
              inArray(nlSendsTable.status, [...COUNTED_SENT_STATUSES]),
              gte(nlSendsTable.sentAt, since)
            )
          )
          .groupBy(nlSendsTable.subscriberId)

        for (const row of rows) {
          counts.set(row.subscriberId, Number(row.count))
        }
      }

      return counts
    },

    async withSendDispatchLock(fn) {
      if (inTransaction) {
        return fn(store)
      }
      return executor.transaction(async tx => {
        await tx.execute(
          sql`SELECT pg_advisory_xact_lock(hashtext(${SEND_DISPATCH_LOCK_NAMESPACE}::text), hashtext(${SEND_DISPATCH_LOCK_KEY}::text))`
        )
        const lockedStore = createDrizzleSendIssueStore(
          tx as unknown as DrizzleExecutor,
          true
        )
        return fn(lockedStore)
      })
    }
  }

  return store
}

export const drizzleSendIssueStore: SendIssueStore =
  createDrizzleSendIssueStore(db, false)

function emptyResult(
  issueId: string,
  status: SendIssueStatus,
  blockReasons: SendingBlockReason[] = []
): SendIssueResult {
  return {
    issueId,
    status,
    blockReasons,
    totalEvaluated: 0,
    sent: 0,
    skipped: 0,
    suppressed: 0,
    failed: 0,
    alreadyProcessed: 0,
    cappedByDailyLimit: 0,
    cappedBySubscriberCap: 0,
    remainingQueued: 0,
    distinctVariantsRendered: 0,
    batchesSent: 0
  }
}

export async function sendIssue(
  issueId: string,
  options: SendIssueOptions = {}
): Promise<SendIssueResult> {
  if (typeof issueId !== "string" || !issueId.trim()) {
    throw new Error("issueId is required")
  }

  const normalizedIssueId = issueId.trim()
  const env = options.env ?? process.env
  const now = options.now ?? new Date()
  const slice: SendSlice = options.slice ?? "main"
  const store = options.store ?? drizzleSendIssueStore
  const settingsStore = options.settingsStore ?? drizzleSettingsStore
  const tokenStore = options.tokenStore ?? drizzleTokenStore
  const resendClient = options.resendClient ?? defaultResendBatchClient
  const renderDigest = options.renderDigest ?? renderWeeklyDigest
  const warn =
    options.warn ??
    ((event, metadata) => {
      console.warn(event, metadata)
    })

  const initialCheck = await readCheckedSendingState(settingsStore, env)
  if (!initialCheck.state.enabled || !initialCheck.settings) {
    return emptyResult(normalizedIssueId, "blocked", initialCheck.state.reasons)
  }

  const issue = await store.getIssue(normalizedIssueId)
  if (!issue) {
    return emptyResult(normalizedIssueId, "issue_not_found")
  }

  if (issue.kind !== "weekly" && issue.kind !== "instant") {
    return emptyResult(normalizedIssueId, "unsupported_kind")
  }

  if (!SENDABLE_ISSUE_STATUS_SET.has(issue.status)) {
    return emptyResult(normalizedIssueId, "issue_not_sendable")
  }

  const issueKind: SendableIssueKind = issue.kind
  const sendDate = options.sendDate ?? issue.scheduledFor ?? now
  const origin = resolveNewsletterSiteOrigin({
    siteOrigin: options.origin,
    env
  })

  const [rawItems, existingSends, rawCandidates] = await Promise.all([
    store.listIssueItems(normalizedIssueId),
    store.listSendsForIssue(normalizedIssueId),
    store.listCandidateSubscribers(issueKind)
  ])

  const sendableItems = rawItems
    .map(toWeeklyDigestItem)
    .filter((item): item is ResolvedSendItem => item !== null)

  const existingBySubscriberId = new Map<string, SelectNlSend>()
  for (const existing of existingSends) {
    existingBySubscriberId.set(existing.subscriberId, existing)
  }

  const candidatesSorted = [...rawCandidates].sort((a, b) =>
    a.subscriber.id.localeCompare(b.subscriber.id)
  )
  const candidateById = new Map<string, CandidateSubscriber>()
  for (const candidate of candidatesSorted) {
    candidateById.set(candidate.subscriber.id, candidate)
  }

  const suppressedEmails = await store.findSuppressedEmails(
    candidatesSorted.map(candidate => candidate.subscriber.email)
  )

  const statusUpdates: SendStatusUpdate[] = []
  let suppressedCount = 0
  let skippedCount = 0
  let alreadyProcessedCount = 0
  let totalEvaluated = 0

  const missingQueuedSends = existingSends.filter(
    send =>
      send.status === "queued" &&
      !candidateById.has(send.subscriberId) &&
      (!options.filterSubscriber || send.slice === slice)
  )

  if (missingQueuedSends.length > 0) {
    const missingStates = await store.loadSubscriberStates(
      missingQueuedSends.map(send => send.subscriberId)
    )
    const stateById = new Map<string, SelectNlSubscriber>()
    for (const subscriber of missingStates.subscribers) {
      stateById.set(subscriber.id, subscriber)
    }

    for (const queuedSend of missingQueuedSends) {
      totalEvaluated += 1
      const eligibility = classifySubscriberEligibility(
        stateById.get(queuedSend.subscriberId) ?? null,
        issueKind,
        missingStates.suppressedEmails
      )
      if (eligibility === "suppressed") {
        statusUpdates.push({
          sendId: queuedSend.id,
          status: "suppressed",
          updatedAt: now
        })
        suppressedCount += 1
      } else if (eligibility === "ineligible") {
        statusUpdates.push({
          sendId: queuedSend.id,
          status: "skipped",
          updatedAt: now
        })
        skippedCount += 1
      }
    }
  }

  const newSendRows: InsertNlSend[] = []
  const newQueuedSubscriberMap = new Map<
    string,
    { subscriber: SelectNlSubscriber; variantHash: string }
  >()
  const existingQueuedWork: QueuedWorkItem[] = []
  const variantItemsByHash = new Map<string, WeeklyDigestItem[]>()

  for (const candidate of candidatesSorted) {
    const { subscriber, topicKeys } = candidate
    if (options.filterSubscriber && !options.filterSubscriber(subscriber)) {
      continue
    }

    const existing = existingBySubscriberId.get(subscriber.id)
    const eligibility = classifySubscriberEligibility(
      subscriber,
      issueKind,
      suppressedEmails
    )

    if (eligibility !== "eligible") {
      if (existing && existing.status === "queued") {
        totalEvaluated += 1
        if (eligibility === "suppressed") {
          statusUpdates.push({
            sendId: existing.id,
            status: "suppressed",
            updatedAt: now
          })
          suppressedCount += 1
        } else {
          statusUpdates.push({
            sendId: existing.id,
            status: "skipped",
            updatedAt: now
          })
          skippedCount += 1
        }
      }
      continue
    }

    totalEvaluated += 1

    if (existing && existing.status !== "queued") {
      alreadyProcessedCount += 1
      continue
    }

    if (existing && options.filterSubscriber && existing.slice !== slice) {
      continue
    }

    const matchedItems = selectSubscriberItemSlice(sendableItems, topicKeys)

    if (matchedItems.length === 0) {
      if (existing) {
        statusUpdates.push({
          sendId: existing.id,
          status: "skipped",
          variantHash: null,
          updatedAt: now
        })
      } else {
        newSendRows.push({
          issueId: normalizedIssueId,
          subscriberId: subscriber.id,
          slice,
          variantHash: null,
          status: "skipped"
        })
      }
      skippedCount += 1
      continue
    }

    const variantHash = computeVariantHash({
      issueId: normalizedIssueId,
      kind: issueKind,
      issueKey: issue.issueKey,
      itemIds: matchedItems.map(item => item.digestItem.id)
    })

    if (!variantItemsByHash.has(variantHash)) {
      variantItemsByHash.set(
        variantHash,
        matchedItems.map(item => item.digestItem)
      )
    }

    if (existing) {
      if (existing.variantHash !== variantHash) {
        statusUpdates.push({
          sendId: existing.id,
          status: "queued",
          variantHash,
          updatedAt: now
        })
      }
      existingQueuedWork.push({
        sendId: existing.id,
        subscriber,
        variantHash
      })
    } else {
      newSendRows.push({
        issueId: normalizedIssueId,
        subscriberId: subscriber.id,
        slice,
        variantHash,
        status: "queued"
      })
      newQueuedSubscriberMap.set(subscriber.id, { subscriber, variantHash })
    }
  }

  if (statusUpdates.length > 0) {
    await store.updateSendStatuses(statusUpdates)
  }

  const insertedSends =
    newSendRows.length > 0 ? await store.insertSendsIfAbsent(newSendRows) : []

  const queuedWork: QueuedWorkItem[] = [...existingQueuedWork]
  for (const inserted of insertedSends) {
    if (inserted.status !== "queued") continue
    const entry = newQueuedSubscriberMap.get(inserted.subscriberId)
    if (!entry) continue
    queuedWork.push({
      sendId: inserted.id,
      subscriber: entry.subscriber,
      variantHash: entry.variantHash
    })
  }

  queuedWork.sort((a, b) => a.subscriber.id.localeCompare(b.subscriber.id))

  if (queuedWork.length === 0) {
    return {
      issueId: normalizedIssueId,
      status: "completed",
      blockReasons: [],
      totalEvaluated,
      sent: 0,
      skipped: skippedCount,
      suppressed: suppressedCount,
      failed: 0,
      alreadyProcessed: alreadyProcessedCount,
      cappedByDailyLimit: 0,
      cappedBySubscriberCap: 0,
      remainingQueued: 0,
      distinctVariantsRendered: 0,
      batchesSent: 0
    }
  }

  hashToken("preflight", env)

  const runNonce = crypto.randomBytes(12).toString("hex")
  const prefPlaceholderToken = `nlpref${runNonce}`
  const unsubPlaceholderToken = `nlunsub${runNonce}`
  const prefPlaceholderUrl = buildPreferencesUrl(prefPlaceholderToken, origin)
  const unsubPlaceholderUrl = buildUnsubscribePageUrl(unsubPlaceholderToken, {
    siteOrigin: origin
  })

  const renderedVariantsCache = new Map<string, RenderedDigestOutput>()
  const dayStart = startOfUtcDay(now)
  const capWindowStart =
    issueKind === "weekly"
      ? subtractDays(now, WEEKLY_DIGEST_CAP_WINDOW_DAYS)
      : dayStart
  const replyTo = resolveReplyTo(env, warn)
  const reasonForReceiving = buildReasonForReceiving(issueKind)

  let cursor = 0
  let sentCount = 0
  let failedCount = 0
  let cappedByDailyLimit = 0
  let cappedBySubscriberCap = 0
  let batchesSent = 0
  let finalStatus: SendIssueStatus = "completed"
  let finalBlockReasons: SendingBlockReason[] = []
  let errorCode: string | undefined

  while (cursor < queuedWork.length) {
    const shouldStop = await store.withSendDispatchLock(async txStore => {
      const batchCheck = await readCheckedSendingState(settingsStore, env)
      if (!batchCheck.state.enabled || !batchCheck.settings) {
        finalStatus = "stopped_by_kill_switch"
        finalBlockReasons = batchCheck.state.reasons
        return true
      }

      const batchSettings = batchCheck.settings
      const dailyCap = Math.max(0, batchSettings.dailySendCap)
      const sentToday = await txStore.countSentSince(dayStart)
      const remainingDailyCapacity = Math.max(0, dailyCap - sentToday)

      if (remainingDailyCapacity <= 0) {
        finalStatus = "stopped_by_daily_cap"
        cappedByDailyLimit += queuedWork.length - cursor
        return true
      }

      const perSubscriberCap =
        issueKind === "weekly"
          ? WEEKLY_DIGEST_CAP_PER_SUBSCRIBER
          : Math.max(0, batchSettings.maxAlertsPerSubscriberPerDay)

      if (perSubscriberCap <= 0) {
        cappedBySubscriberCap += queuedWork.length - cursor
        cursor = queuedWork.length
        return true
      }

      const chunkLimit = Math.min(RESEND_BATCH_SIZE, remainingDailyCapacity)
      const rawChunk = queuedWork.slice(cursor, cursor + chunkLimit)
      cursor += rawChunk.length

      const stillQueuedIds = await txStore.listQueuedSendIds(
        rawChunk.map(item => item.sendId)
      )
      const queuedChunk: QueuedWorkItem[] = []
      for (const workItem of rawChunk) {
        if (stillQueuedIds.has(workItem.sendId)) {
          queuedChunk.push(workItem)
        } else {
          alreadyProcessedCount += 1
        }
      }

      if (queuedChunk.length === 0) {
        return false
      }

      const recentCounts = await txStore.countRecentSendsBySubscriber({
        subscriberIds: queuedChunk.map(item => item.subscriber.id),
        issueKind,
        since: capWindowStart
      })

      const underCapChunk: QueuedWorkItem[] = []
      for (const workItem of queuedChunk) {
        const recentCount = recentCounts.get(workItem.subscriber.id) ?? 0
        if (recentCount >= perSubscriberCap) {
          cappedBySubscriberCap += 1
        } else {
          underCapChunk.push(workItem)
        }
      }

      if (underCapChunk.length === 0) {
        return false
      }

      const liveStates = await txStore.loadSubscriberStates(
        underCapChunk.map(item => item.subscriber.id)
      )
      const liveSubscriberById = new Map<string, SelectNlSubscriber>()
      for (const subscriber of liveStates.subscribers) {
        liveSubscriberById.set(subscriber.id, subscriber)
      }

      const eligibleChunk: QueuedWorkItem[] = []
      const batchStatusUpdates: SendStatusUpdate[] = []

      for (const workItem of underCapChunk) {
        const liveSubscriber =
          liveSubscriberById.get(workItem.subscriber.id) ?? null
        const eligibility = classifySubscriberEligibility(
          liveSubscriber,
          issueKind,
          liveStates.suppressedEmails
        )

        if (eligibility === "eligible" && liveSubscriber) {
          eligibleChunk.push({
            ...workItem,
            subscriber: liveSubscriber
          })
        } else if (eligibility === "suppressed") {
          batchStatusUpdates.push({
            sendId: workItem.sendId,
            status: "suppressed",
            updatedAt: now
          })
          suppressedCount += 1
        } else {
          batchStatusUpdates.push({
            sendId: workItem.sendId,
            status: "skipped",
            updatedAt: now
          })
          skippedCount += 1
        }
      }

      if (batchStatusUpdates.length > 0) {
        await txStore.updateSendStatuses(batchStatusUpdates)
      }

      if (eligibleChunk.length === 0) {
        return false
      }

      const { senderName, senderAddress, from } =
        resolveSenderIdentity(batchSettings)

      for (const workItem of eligibleChunk) {
        if (renderedVariantsCache.has(workItem.variantHash)) continue
        const itemsForVariant = variantItemsByHash.get(workItem.variantHash)
        if (!itemsForVariant || itemsForVariant.length === 0) {
          throw new Error(
            `Missing digest items for variant ${workItem.variantHash}`
          )
        }

        const rendered = await renderDigest({
          sendDate,
          issueKey: issue.issueKey,
          ...(issueKind === "instant"
            ? {
                subject: `${senderName} race alert: ${formatDigestDate(sendDate)}`,
                heading: "Race travel alert",
                intro: `Confirmed calendar, ticket and travel updates checked against official sources on ${formatDigestDate(sendDate)}.`
              }
            : {}),
          items: itemsForVariant,
          preferencesUrl: prefPlaceholderUrl,
          unsubscribeUrl: unsubPlaceholderUrl,
          reasonForReceiving,
          postalAddress: batchSettings.postalAddress.trim(),
          senderName,
          senderAddress,
          siteUrl: origin
        })

        if (
          !rendered.html.includes(prefPlaceholderUrl) ||
          !rendered.html.includes(unsubPlaceholderUrl) ||
          !rendered.text.includes(prefPlaceholderUrl) ||
          !rendered.text.includes(unsubPlaceholderUrl)
        ) {
          throw new Error(
            "Rendered newsletter digest is missing required preferences or unsubscribe link"
          )
        }

        renderedVariantsCache.set(workItem.variantHash, rendered)
      }

      const messages: NewsletterBatchEmailMessage[] = []
      for (const workItem of eligibleChunk) {
        const rendered = renderedVariantsCache.get(workItem.variantHash)!
        const [preferencesToken, unsubscribeToken] = await Promise.all([
          issueToken(workItem.subscriber.id, "preferences", {
            now,
            env,
            store: tokenStore
          }),
          issueToken(workItem.subscriber.id, "unsubscribe", {
            now,
            env,
            store: tokenStore
          })
        ])

        const preferencesUrl = buildPreferencesUrl(
          preferencesToken.token,
          origin
        )
        const unsubscribeUrl = buildUnsubscribePageUrl(unsubscribeToken.token, {
          siteOrigin: origin
        })
        const listUnsubscribeHeaders = buildListUnsubscribeHeaders(
          unsubscribeToken.token,
          { siteOrigin: origin }
        )

        const html = rendered.html
          .replaceAll(prefPlaceholderUrl, preferencesUrl)
          .replaceAll(unsubPlaceholderUrl, unsubscribeUrl)
        const text = rendered.text
          .replaceAll(prefPlaceholderUrl, preferencesUrl)
          .replaceAll(unsubPlaceholderUrl, unsubscribeUrl)

        if (
          html.includes(prefPlaceholderToken) ||
          html.includes(unsubPlaceholderToken) ||
          text.includes(prefPlaceholderToken) ||
          text.includes(unsubPlaceholderToken)
        ) {
          throw new Error("Failed to replace subscriber token links in email")
        }

        messages.push({
          from,
          to: workItem.subscriber.email,
          subject: rendered.subject,
          html,
          text,
          ...(replyTo ? { replyTo } : {}),
          headers: {
            "List-Unsubscribe": listUnsubscribeHeaders["List-Unsubscribe"],
            "List-Unsubscribe-Post":
              listUnsubscribeHeaders["List-Unsubscribe-Post"]
          },
          idempotencyKey: buildSendIdempotencyKey(
            normalizedIssueId,
            workItem.subscriber.id
          )
        })
      }

      const batchIdempotencyKey = buildBatchIdempotencyKey(
        normalizedIssueId,
        eligibleChunk.map(workItem => workItem.subscriber.id)
      )

      let batchResult: NewsletterBatchSendResult
      try {
        batchResult = await resendClient.sendBatch({
          messages,
          idempotencyKey: batchIdempotencyKey
        })
      } catch {
        batchResult = {
          ids: null,
          error: {
            name: "provider_exception",
            message: "Batch send threw an exception"
          }
        }
      }

      if (
        batchResult.error ||
        !batchResult.ids ||
        batchResult.ids.length !== eligibleChunk.length
      ) {
        await txStore.updateSendStatuses(
          eligibleChunk.map(workItem => ({
            sendId: workItem.sendId,
            status: "failed",
            updatedAt: now
          }))
        )
        failedCount += eligibleChunk.length
        finalStatus = "stopped_on_error"
        errorCode = batchResult.error?.name || "batch_send_failed"
        return true
      }

      await txStore.markSendsSent(
        eligibleChunk.map((workItem, index) => ({
          sendId: workItem.sendId,
          resendEmailId: batchResult.ids![index],
          sentAt: now
        }))
      )

      sentCount += eligibleChunk.length
      batchesSent += 1
      return false
    })

    if (shouldStop) {
      break
    }
  }

  const remainingQueued =
    cappedBySubscriberCap + Math.max(0, queuedWork.length - cursor)

  return {
    issueId: normalizedIssueId,
    status: finalStatus,
    blockReasons: finalBlockReasons,
    ...(errorCode ? { errorCode } : {}),
    totalEvaluated,
    sent: sentCount,
    skipped: skippedCount,
    suppressed: suppressedCount,
    failed: failedCount,
    alreadyProcessed: alreadyProcessedCount,
    cappedByDailyLimit,
    cappedBySubscriberCap,
    remainingQueued,
    distinctVariantsRendered: renderedVariantsCache.size,
    batchesSent
  }
}
