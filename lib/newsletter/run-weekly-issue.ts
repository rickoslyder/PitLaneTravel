/*
<ai_context>
Weekly-issue orchestrator: build an issue from verified items, run every send
gate, then follow the dry-run/canary ladder. This is the NL-13 canary and
dry-run logic.

State machine (all steps happen in-process; the canary wait is stored state,
never a sleep):
  1. build (or resume) the weekly issue and link its verified items
  2. run all gates and record every result
  3. a content-gate failure holds the issue; otherwise, while
     nl_settings.dry_run_issues_remaining > 0, the issue is a dry run: it is
     rendered, its report is stored, the counter is decremented, and nothing is
     sent (the transport is never called)
  4. once the counter reaches zero, the issue proceeds through the canary: a
     5% slice (min 20, max 200) by canary_bucket, a 60-minute canary_wait, a
     delivery-health check, and only then the main send

Everything is injected — a store, a fetch function, a clock, the digest
renderer and an email transport — so complete dry runs can be driven with no
database and no network. The module has no "server-only", database or network
imports at module scope, so a script can import it directly.
</ai_context>
*/

import {
  renderWeeklyDigest,
  type WeeklyDigestEmailProps
} from "@/components/emails/newsletter-weekly-digest"
import type {
  InsertNlSend,
  SelectNlIssue,
  SelectNlItem,
  SelectNlSend,
  SelectNlSetting,
  SelectNlSubscriber
} from "@/db/schema/newsletter-schema"
import { SITE_ORIGIN } from "@/lib/site-metadata"
import {
  COUNTED_SENT_STATUSES,
  DEFAULT_DAILY_SEND_CAP,
  DEFAULT_MONTHLY_SEND_CAP,
  DEFAULT_PLAN_WARNING_THRESHOLD,
  RESEND_BATCH_SIZE,
  buildBatchIdempotencyKey,
  buildSendIdempotencyKey,
  computeBatchLimit,
  computeRemainingSendCapacity,
  computeVariantHash,
  evaluatePlanCapWarnings,
  isCountedSendSince,
  resolveDailySendCap,
  selectSubscriberItemSlice,
  startOfUtcDay,
  startOfUtcMonth,
  toWeeklyDigestItem,
  type CandidateSubscriber,
  type DigestRenderer,
  type NewsletterBatchClient,
  type NewsletterBatchEmailMessage,
  type PlanCapWarning,
  type RenderedDigestOutput,
  type ResolvedSendItem,
  type SendableIssueKind
} from "./digest-model"
import { DEFAULT_BASE_URL } from "./gates/g2-live-page"
import { collectIssueLinks } from "./gates/g3-links"
import type { FooterContent } from "./gates/g6-footer"
import { SOURCE_MAX_AGE_HOURS } from "./gates/g1-source-fresh"
import type {
  GrandstandsLookup,
  RaceRow,
  TicketStateLookup
} from "./gates/g5-database-match"
import { runGates, type RenderedEmail } from "./gates/run-gates"
import type {
  FetchLike,
  GateResultRecord,
  NewsletterItemInput
} from "./gates/types"
import {
  buildListUnsubscribeHeaders,
  buildUnsubscribePageUrl,
  resolveNewsletterSiteOrigin,
  type ListUnsubscribeHeaders
} from "./list-unsubscribe"
import { buildPreferencesUrl } from "./urls"

const DRY_RUN_DEFAULT_THRESHOLDS = {
  bouncePausePct: 2,
  complaintPausePct: 0.1,
  complaintStopPct: 0.3
} as const

const RENDER_PREFERENCES_PLACEHOLDER_TOKEN = "nl-render-preferences-placeholder"
const RENDER_UNSUBSCRIBE_PLACEHOLDER_TOKEN = "nl-render-unsubscribe-placeholder"
const DEFAULT_SENDER_ADDRESS = "updates@notifications.pitlanetravel.com"

export type RunWeeklyIssueStatus =
  | "no_items"
  | "held"
  | "dry_run"
  | "canary_wait"
  | "sending"
  | "sent"
  | "paused"
  | "stopped"
  | "waiting"
  | "already_terminal"
  | "settings_missing"

export interface IssuePatch {
  status?: SelectNlIssue["status"]
  holdReason?: string | null
  dryRunReport?: unknown | null
  resumeAfter?: Date | null
  sentAt?: Date | null
}

export interface SettingsPatch {
  dryRunIssuesRemaining?: number
  sendingEnabled?: boolean
}

export interface WeeklySendStatusUpdate {
  sendId: string
  status: SelectNlSend["status"]
  variantHash?: string | null
  updatedAt: Date
}

export interface WeeklyMarkSendSentUpdate {
  sendId: string
  resendEmailId: string
  sentAt: Date
}

export interface RunWeeklyIssueStore {
  readSettings(): Promise<SelectNlSetting | null>
  getIssue(issueId: string): Promise<SelectNlIssue | null>
  findIssueByKey(issueKey: string): Promise<SelectNlIssue | null>
  listDueCanaryWaitIssues(now: Date): Promise<SelectNlIssue[]>
  claimCanaryWaitIssue(issueId: string, now: Date): Promise<boolean>
  createIssue(input: {
    issueKey: string
    kind: "weekly"
    scheduledFor: Date | null
  }): Promise<SelectNlIssue>
  listVerifiedItems(): Promise<SelectNlItem[]>
  listIssueItems(issueId: string): Promise<SelectNlItem[]>
  linkIssueItems(issueId: string, itemIds: readonly string[]): Promise<void>
  markItemsPublished(itemIds: readonly string[], now: Date): Promise<void>
  updateIssue(issueId: string, patch: IssuePatch): Promise<void>
  updateSettings(patch: SettingsPatch): Promise<void>
  listCandidateSubscribers(
    kind: SendableIssueKind
  ): Promise<CandidateSubscriber[]>
  listSendsForIssue(issueId: string): Promise<SelectNlSend[]>
  countSentSince(since: Date): Promise<number>
  insertSendsIfAbsent(rows: readonly InsertNlSend[]): Promise<SelectNlSend[]>
  updateSendStatuses(updates: readonly WeeklySendStatusUpdate[]): Promise<void>
  markSendsSent(updates: readonly WeeklyMarkSendSentUpdate[]): Promise<void>
  writeGateResult(record: GateResultRecord): Promise<void>
}

export interface RecipientLinks {
  preferencesUrl: string
  unsubscribeUrl: string
  listUnsubscribeHeaders: ListUnsubscribeHeaders
}

export type BuildRecipientLinks = (
  subscriber: SelectNlSubscriber
) => RecipientLinks | Promise<RecipientLinks>

export interface RunWeeklyIssueOptions {
  store: RunWeeklyIssueStore
  fetch: FetchLike
  now?: () => Date
  sendDate?: Date
  env?: Record<string, string | undefined>
  origin?: string
  baseUrl?: string
  renderDigest?: DigestRenderer
  transport?: NewsletterBatchClient
  buildRecipientLinks?: BuildRecipientLinks
  getRaceBySlug?: (slug: string) => Promise<RaceRow | null>
  getTicketStateBySlug?: TicketStateLookup
  getGrandstandsByCircuitSlug?: GrandstandsLookup
  claimPresent?: (sourceText: string, item: NewsletterItemInput) => boolean
  extractFact?: (html: string, item: NewsletterItemInput) => unknown
  issueId?: string
  planDailyCap?: number
  monthlySendCap?: number
  planWarningThreshold?: number
  warn?: (event: string, metadata: Record<string, string>) => void
}

export interface DryRunReport {
  renderedAt: string
  subject: string
  previewText: string
  html: string
  text: string
  itemCount: number
  recipientSummary: {
    eligibleSubscribers: number
    wouldBeCanarySize: number | null
    distinctVariants: number
  }
  gateReport: GateResultRecord[]
  planWarnings?: PlanCapWarning[]
}

export interface RunWeeklyIssueResult {
  issueId: string | null
  status: RunWeeklyIssueStatus
  holdReason?: string
  gateReport?: GateResultRecord[]
  dryRunReport?: DryRunReport
  dryRunsRemaining?: number
  eligibleSubscribers?: number
  canaryRecipients?: number
  mainRecipients?: number
  skippedRecipients?: number
  remainingQueued?: number
  resumeAfter?: Date | null
  planWarnings?: PlanCapWarning[]
}

export interface ResumeDueCanaryIssuesResult {
  resumed: RunWeeklyIssueResult[]
  skippedReason?: "settings_missing" | "sending_disabled"
}

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

/** Week-first issue key, e.g. `weekly-2027-03-11`. */
export function buildWeeklyIssueKey(date: Date): string {
  const year = String(date.getUTCFullYear()).padStart(4, "0")
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  const day = String(date.getUTCDate()).padStart(2, "0")
  return `weekly-${year}-${month}-${day}`
}

export interface DeliveryHealthThresholds {
  bouncePausePct: number
  complaintPausePct: number
  complaintStopPct: number
}

export interface DeliveryMetrics {
  /** Recipients sent, the denominator for every rate. */
  sent: number
  hardBounces: number
  complaints: number
}

export type DeliveryHealthAction = "ok" | "pause" | "stop"

export interface DeliveryHealth {
  action: DeliveryHealthAction
  reason: string | null
  hardBounceRatePct: number
  complaintRatePct: number
}

/**
 * Delivery-health evaluation (pure). Rates use recipients sent as the
 * denominator and are only evaluated once at least 50 were sent; below 50 any
 * complaint or two hard bounces pauses. Two or more complaints stop all
 * sending regardless of list size.
 */
export function evaluateDeliveryHealth(
  metrics: DeliveryMetrics,
  thresholds: DeliveryHealthThresholds
): DeliveryHealth {
  const sent = Math.max(0, metrics.sent)
  const hardBounces = Math.max(0, metrics.hardBounces)
  const complaints = Math.max(0, metrics.complaints)
  const hardBounceRatePct = sent > 0 ? (hardBounces / sent) * 100 : 0
  const complaintRatePct = sent > 0 ? (complaints / sent) * 100 : 0

  if (complaints >= 2) {
    return {
      action: "stop",
      reason: "2 or more complaints in this issue",
      hardBounceRatePct,
      complaintRatePct
    }
  }

  if (sent >= 50) {
    if (complaintRatePct >= thresholds.complaintStopPct) {
      return {
        action: "stop",
        reason: `complaint rate ${complaintRatePct.toFixed(2)}% is at or above the ${thresholds.complaintStopPct}% stop threshold`,
        hardBounceRatePct,
        complaintRatePct
      }
    }
    if (complaintRatePct >= thresholds.complaintPausePct) {
      return {
        action: "pause",
        reason: `complaint rate ${complaintRatePct.toFixed(2)}% is at or above the ${thresholds.complaintPausePct}% pause threshold`,
        hardBounceRatePct,
        complaintRatePct
      }
    }
    if (hardBounceRatePct > thresholds.bouncePausePct) {
      return {
        action: "pause",
        reason: `hard bounce rate ${hardBounceRatePct.toFixed(2)}% is above the ${thresholds.bouncePausePct}% pause threshold`,
        hardBounceRatePct,
        complaintRatePct
      }
    }
    return { action: "ok", reason: null, hardBounceRatePct, complaintRatePct }
  }

  // Below 50 sends: absolute rules.
  if (complaints >= 1) {
    return {
      action: "pause",
      reason: "a complaint was received before 50 recipients were sent",
      hardBounceRatePct,
      complaintRatePct
    }
  }
  if (hardBounces >= 2) {
    return {
      action: "pause",
      reason: "2 or more hard bounces before 50 recipients were sent",
      hardBounceRatePct,
      complaintRatePct
    }
  }
  return { action: "ok", reason: null, hardBounceRatePct, complaintRatePct }
}

/** Parse the numeric settings columns (Drizzle returns numeric as string). */
export function deliveryThresholdsFromSettings(settings: {
  bouncePausePct?: string | number | null
  complaintPausePct?: string | number | null
  complaintStopPct?: string | number | null
}): DeliveryHealthThresholds {
  const toNumber = (
    value: string | number | null | undefined,
    fallback: number
  ) => {
    const parsed =
      typeof value === "number" ? value : Number.parseFloat(value ?? "")
    return Number.isFinite(parsed) ? parsed : fallback
  }
  return {
    bouncePausePct: toNumber(
      settings.bouncePausePct,
      DRY_RUN_DEFAULT_THRESHOLDS.bouncePausePct
    ),
    complaintPausePct: toNumber(
      settings.complaintPausePct,
      DRY_RUN_DEFAULT_THRESHOLDS.complaintPausePct
    ),
    complaintStopPct: toNumber(
      settings.complaintStopPct,
      DRY_RUN_DEFAULT_THRESHOLDS.complaintStopPct
    )
  }
}

/**
 * Canary slice size: 5% of eligible recipients, at least `canaryMin` and at
 * most `canaryMax`. Returns null when the list is under 100 (skip the canary).
 */
export function computeCanarySliceSize(
  eligibleCount: number,
  settings: { canaryPercent: number; canaryMin: number; canaryMax: number }
): number | null {
  if (eligibleCount < 100) return null
  const percent = Math.max(0, settings.canaryPercent)
  const raw = Math.round((eligibleCount * percent) / 100)
  return Math.min(Math.max(raw, settings.canaryMin), settings.canaryMax)
}

/** Select the canary slice deterministically by canary_bucket, then id. */
export function selectCanarySubscribers(
  candidates: readonly CandidateSubscriber[],
  size: number
): CandidateSubscriber[] {
  const sorted = [...candidates].sort((a, b) => {
    const bucketA = a.subscriber.canaryBucket ?? 100
    const bucketB = b.subscriber.canaryBucket ?? 100
    if (bucketA !== bucketB) return bucketA - bucketB
    return a.subscriber.id.localeCompare(b.subscriber.id)
  })
  return sorted.slice(0, size)
}

function buildReasonForReceiving(): string {
  return "You received this Thursday weekly roundup because you subscribed to race updates on PitLane Travel."
}

// ---------------------------------------------------------------------------
// In-memory store and fake transport
// ---------------------------------------------------------------------------

export interface InMemoryRunStoreState {
  settings: SelectNlSetting | null
  issues: Map<string, SelectNlIssue>
  items: Map<string, SelectNlItem>
  issueItems: Map<string, string[]>
  subscribers: Map<string, SelectNlSubscriber>
  preferences: Map<string, string[]>
  sends: SelectNlSend[]
  gateResults: GateResultRecord[]
}

export interface InMemoryRunStoreOptions {
  settings?: SelectNlSetting | null
  issues?: SelectNlIssue[]
  items?: SelectNlItem[]
  issueItems?: Record<string, string[]>
  subscribers?: Array<{
    subscriber: SelectNlSubscriber
    topicKeys?: string[]
  }>
  sends?: SelectNlSend[]
}

export function createInMemoryRunWeeklyIssueStore(
  options: InMemoryRunStoreOptions = {}
): { store: RunWeeklyIssueStore; state: InMemoryRunStoreState } {
  const state: InMemoryRunStoreState = {
    settings: options.settings === undefined ? null : options.settings,
    issues: new Map(),
    items: new Map(),
    issueItems: new Map(),
    subscribers: new Map(),
    preferences: new Map(),
    sends: [],
    gateResults: []
  }

  for (const issue of options.issues ?? []) {
    state.issues.set(issue.id, { ...issue })
  }
  for (const item of options.items ?? []) {
    state.items.set(item.id, { ...item })
  }
  for (const [issueId, itemIds] of Object.entries(options.issueItems ?? {})) {
    state.issueItems.set(issueId, [...itemIds])
  }
  for (const entry of options.subscribers ?? []) {
    state.subscribers.set(entry.subscriber.id, { ...entry.subscriber })
    state.preferences.set(entry.subscriber.id, [...(entry.topicKeys ?? [])])
  }
  state.sends = (options.sends ?? []).map(row => ({ ...row }))

  let sendSeq = state.sends.length
  let issueSeq = state.issues.size

  const store: RunWeeklyIssueStore = {
    async readSettings() {
      return state.settings ? { ...state.settings } : null
    },

    async getIssue(issueId) {
      const issue = state.issues.get(issueId)
      return issue ? { ...issue } : null
    },

    async findIssueByKey(issueKey) {
      for (const issue of state.issues.values()) {
        if (issue.issueKey === issueKey) return { ...issue }
      }
      return null
    },

    async listDueCanaryWaitIssues(now) {
      const issuesWithQueuedSends = new Set(
        state.sends
          .filter(send => send.status === "queued")
          .map(send => send.issueId)
      )
      return [...state.issues.values()]
        .filter(issue => {
          if (
            issue.status === "canary_wait" &&
            issue.resumeAfter !== null &&
            new Date(issue.resumeAfter).getTime() <= now.getTime()
          ) {
            return true
          }
          return (
            (issue.status === "sending" || issue.status === "canary_sending") &&
            issuesWithQueuedSends.has(issue.id)
          )
        })
        .sort((a, b) => {
          const timeA = a.resumeAfter
            ? new Date(a.resumeAfter).getTime()
            : new Date(a.createdAt).getTime()
          const timeB = b.resumeAfter
            ? new Date(b.resumeAfter).getTime()
            : new Date(b.createdAt).getTime()
          return timeA !== timeB ? timeA - timeB : a.id.localeCompare(b.id)
        })
        .map(issue => ({ ...issue }))
    },

    async claimCanaryWaitIssue(issueId, now) {
      const issue = state.issues.get(issueId)
      if (!issue || issue.status !== "canary_wait" || !issue.resumeAfter) {
        return false
      }
      if (new Date(issue.resumeAfter).getTime() > now.getTime()) {
        return false
      }
      issue.status = "sending"
      issue.updatedAt = now
      return true
    },

    async createIssue(input) {
      issueSeq += 1
      const now = new Date()
      const issue: SelectNlIssue = {
        id: `issue-${String(issueSeq).padStart(4, "0")}`,
        kind: input.kind,
        issueKey: input.issueKey,
        status: "draft",
        scheduledFor: input.scheduledFor,
        sentAt: null,
        holdReason: null,
        dryRunReport: null,
        resumeAfter: null,
        createdAt: now,
        updatedAt: now
      }
      state.issues.set(issue.id, issue)
      return { ...issue }
    },

    async listVerifiedItems() {
      return [...state.items.values()]
        .filter(item => item.status === "verified")
        .map(item => ({ ...item }))
    },

    async listIssueItems(issueId) {
      const ids = state.issueItems.get(issueId) ?? []
      return ids
        .map(id => state.items.get(id))
        .filter((item): item is SelectNlItem => item !== undefined)
        .map(item => ({ ...item }))
    },

    async linkIssueItems(issueId, itemIds) {
      state.issueItems.set(issueId, [...new Set(itemIds)])
    },

    async markItemsPublished(itemIds, now) {
      for (const itemId of itemIds) {
        const item = state.items.get(itemId)
        if (!item || item.status !== "verified") continue
        item.status = "published"
        item.updatedAt = now
      }
    },

    async updateIssue(issueId, patch) {
      const issue = state.issues.get(issueId)
      if (!issue) return
      if (patch.status !== undefined) issue.status = patch.status
      if (patch.holdReason !== undefined) issue.holdReason = patch.holdReason
      if (patch.dryRunReport !== undefined) {
        issue.dryRunReport = patch.dryRunReport
      }
      if (patch.resumeAfter !== undefined) issue.resumeAfter = patch.resumeAfter
      if (patch.sentAt !== undefined) issue.sentAt = patch.sentAt
      issue.updatedAt = new Date()
    },

    async updateSettings(patch) {
      if (!state.settings) return
      if (patch.dryRunIssuesRemaining !== undefined) {
        state.settings.dryRunIssuesRemaining = patch.dryRunIssuesRemaining
      }
      if (patch.sendingEnabled !== undefined) {
        state.settings.sendingEnabled = patch.sendingEnabled
      }
      state.settings.updatedAt = new Date()
    },

    async listCandidateSubscribers(kind) {
      const result: CandidateSubscriber[] = []
      for (const subscriber of state.subscribers.values()) {
        if (subscriber.status !== "active") continue
        if (subscriber.unsubscribedAt !== null) continue
        if (kind === "weekly" && subscriber.frequencyWeekly !== true) continue
        if (kind === "instant" && subscriber.frequencyInstant !== true) continue
        result.push({
          subscriber: { ...subscriber },
          topicKeys: [...(state.preferences.get(subscriber.id) ?? [])]
        })
      }
      return result
    },

    async listSendsForIssue(issueId) {
      return state.sends
        .filter(row => row.issueId === issueId)
        .map(row => ({ ...row }))
    },

    async countSentSince(since) {
      return state.sends.filter(send => isCountedSendSince(send, since)).length
    },

    async insertSendsIfAbsent(rows) {
      const inserted: SelectNlSend[] = []
      for (const row of rows) {
        const exists = state.sends.some(
          existing =>
            existing.issueId === row.issueId &&
            existing.subscriberId === row.subscriberId
        )
        if (exists) continue
        sendSeq += 1
        const created: SelectNlSend = {
          id: `send-${String(sendSeq).padStart(4, "0")}`,
          issueId: row.issueId,
          subscriberId: row.subscriberId,
          variantHash: row.variantHash ?? null,
          slice: row.slice,
          resendEmailId: row.resendEmailId ?? null,
          status: row.status ?? "queued",
          sentAt: row.sentAt ?? null,
          createdAt: new Date(),
          updatedAt: new Date()
        }
        state.sends.push(created)
        inserted.push({ ...created })
      }
      return inserted
    },

    async updateSendStatuses(updates) {
      for (const update of updates) {
        const target = state.sends.find(row => row.id === update.sendId)
        if (!target) continue
        target.status = update.status
        if (update.variantHash !== undefined) {
          target.variantHash = update.variantHash
        }
        target.updatedAt = update.updatedAt
      }
    },

    async markSendsSent(updates) {
      for (const update of updates) {
        const target = state.sends.find(row => row.id === update.sendId)
        if (!target) continue
        target.status = "sent"
        target.resendEmailId = update.resendEmailId
        target.sentAt = update.sentAt
        target.updatedAt = update.sentAt
      }
    },

    async writeGateResult(record) {
      state.gateResults.push({ ...record })
    }
  }

  return { store, state }
}

export interface FakeTransportOptions {
  fail?: { name: string; message: string }
}

export interface FakeTransport {
  transport: NewsletterBatchClient
  calls: Array<{
    messages: readonly NewsletterBatchEmailMessage[]
    idempotencyKey: string
  }>
}

export function createFakeTransport(
  options: FakeTransportOptions = {}
): FakeTransport {
  const calls: FakeTransport["calls"] = []
  const transport: NewsletterBatchClient = {
    async sendBatch(request) {
      calls.push({
        messages: [...request.messages],
        idempotencyKey: request.idempotencyKey
      })
      if (options.fail) {
        return { ids: null, error: options.fail }
      }
      return {
        ids: request.messages.map(
          (_, index) => `fake-email-${calls.length}-${index}`
        ),
        error: null
      }
    }
  }
  return { transport, calls }
}

export function defaultBuildRecipientLinks(): BuildRecipientLinks {
  const token = "dry-run-placeholder-token"
  return () => ({
    preferencesUrl: buildPreferencesUrl(token, SITE_ORIGIN),
    unsubscribeUrl: buildUnsubscribePageUrl(token, { siteOrigin: SITE_ORIGIN }),
    listUnsubscribeHeaders: buildListUnsubscribeHeaders(token, {
      siteOrigin: SITE_ORIGIN
    })
  })
}

// ---------------------------------------------------------------------------
// Orchestrator
// ---------------------------------------------------------------------------

const TERMINAL_STATUSES: ReadonlySet<SelectNlIssue["status"]> = new Set([
  "sent",
  "held",
  "dry_run",
  "paused",
  "aborted"
])

const CONTENT_GATE_SET: ReadonlySet<string> = new Set([
  "g1_source_fresh",
  "g2_live_page",
  "g3_links",
  "g4_leak_scan",
  "g5_database_match",
  "g6_footer",
  "g7_confidence"
])

function classifyGateFailure(failure: {
  gate: string
  detail: Record<string, unknown>
}): "content" | "send" {
  if (CONTENT_GATE_SET.has(failure.gate)) return "content"
  // g8_kill_switch and anything else is a send-gate concern.
  return "send"
}

interface GateFailureSummary {
  gate: string
  holdReason: string
}

interface ResolvedIssueContext {
  issueId: string
  issue: SelectNlIssue
  settings: SelectNlSetting
  now: Date
  sendDate: Date
  baseUrl: string
  origin: string
}

function resolveSenderName(settings: SelectNlSetting): string {
  return (settings.senderName ?? "PitLane Travel").trim() || "PitLane Travel"
}

function resolveSenderFrom(settings: SelectNlSetting): string {
  const address = (settings.senderAddress ?? DEFAULT_SENDER_ADDRESS).trim()
  return `${resolveSenderName(settings)} <${address}>`
}

function renderPlaceholderLinks(origin: string): {
  preferencesUrl: string
  unsubscribeUrl: string
} {
  return {
    preferencesUrl: buildPreferencesUrl(
      RENDER_PREFERENCES_PLACEHOLDER_TOKEN,
      origin
    ),
    unsubscribeUrl: buildUnsubscribePageUrl(
      RENDER_UNSUBSCRIBE_PLACEHOLDER_TOKEN,
      { siteOrigin: origin }
    )
  }
}

async function renderFullDigest(
  ctx: ResolvedIssueContext,
  items: readonly SelectNlItem[],
  renderDigest: DigestRenderer
): Promise<RenderedDigestOutput> {
  const resolved = items
    .map(toWeeklyDigestItem)
    .filter((item): item is ResolvedSendItem => item !== null)
  const links = renderPlaceholderLinks(ctx.origin)

  const props: WeeklyDigestEmailProps = {
    sendDate: ctx.sendDate,
    issueKey: ctx.issue.issueKey,
    items: resolved.map(item => item.digestItem),
    preferencesUrl: links.preferencesUrl,
    unsubscribeUrl: links.unsubscribeUrl,
    reasonForReceiving: buildReasonForReceiving(),
    postalAddress: (ctx.settings.postalAddress ?? "").trim(),
    senderName: resolveSenderName(ctx.settings),
    senderAddress: ctx.settings.senderAddress ?? undefined,
    siteUrl: ctx.origin
  }

  return renderDigest(props)
}

function isSendingAllowed(
  settings: SelectNlSetting,
  env: Record<string, string | undefined>
): boolean {
  return (
    settings.sendingEnabled === true &&
    env.NEWSLETTER_SENDING_ENABLED === "true"
  )
}

function resumeSourceMaxAgeHours(issue: SelectNlIssue, now: Date): number {
  const anchor = issue.scheduledFor ?? issue.createdAt
  const anchorTime =
    anchor instanceof Date ? anchor.getTime() : new Date(anchor).getTime()
  if (!Number.isFinite(anchorTime)) return SOURCE_MAX_AGE_HOURS
  const heldHours = Math.max(0, (now.getTime() - anchorTime) / 3_600_000)
  return SOURCE_MAX_AGE_HOURS + heldHours
}

async function runAllGates(
  ctx: ResolvedIssueContext,
  items: readonly SelectNlItem[],
  deps: {
    fetch: FetchLike
    renderDigest: DigestRenderer
    getRaceBySlug?: (slug: string) => Promise<RaceRow | null>
    getTicketStateBySlug?: TicketStateLookup
    getGrandstandsByCircuitSlug?: GrandstandsLookup
    claimPresent?: (sourceText: string, item: NewsletterItemInput) => boolean
    extractFact?: (html: string, item: NewsletterItemInput) => unknown
    sentToday: number
    sentThisMonth: number
    planDailyCap: number
    monthlySendCap: number
    sourceMaxAgeHours?: number
    env: Record<string, string | undefined>
    writeResult: (record: GateResultRecord) => void | Promise<void>
  }
): Promise<{
  passed: boolean
  failures: GateFailureSummary[]
  contentFailures: GateFailureSummary[]
  sendFailures: GateFailureSummary[]
  results: GateResultRecord[]
}> {
  const rendered = await renderFullDigest(ctx, items, deps.renderDigest)
  const links = renderPlaceholderLinks(ctx.origin)

  const footer: FooterContent = {
    senderName: resolveSenderName(ctx.settings),
    postalAddress: (ctx.settings.postalAddress ?? "").trim(),
    unsubscribeUrl: links.unsubscribeUrl,
    preferencesUrl: links.preferencesUrl,
    reasonLine: buildReasonForReceiving()
  }

  const renderedEmail: RenderedEmail = {
    subject: rendered.subject,
    preheader: rendered.previewText,
    html: rendered.html,
    text: rendered.text,
    links: collectIssueLinks(items, ctx.baseUrl),
    footer
  }

  const gateResult = await runGates(
    {
      id: ctx.issueId,
      kind: ctx.issue.kind,
      issueKey: ctx.issue.issueKey,
      status: ctx.issue.status
    },
    [...items],
    {
      fetch: deps.fetch,
      now: () => ctx.now,
      baseUrl: ctx.baseUrl,
      getRaceBySlug: deps.getRaceBySlug,
      getTicketStateBySlug: deps.getTicketStateBySlug,
      getGrandstandsByCircuitSlug: deps.getGrandstandsByCircuitSlug,
      claimPresent: deps.claimPresent,
      extractFact: deps.extractFact,
      sourceMaxAgeHours: deps.sourceMaxAgeHours,
      rendered: renderedEmail,
      settings: {
        sendingEnabled: ctx.settings.sendingEnabled,
        dailySendCap: ctx.settings.dailySendCap,
        postalAddress: ctx.settings.postalAddress,
        senderName: ctx.settings.senderName,
        senderAddress: ctx.settings.senderAddress,
        dryRunIssuesRemaining: ctx.settings.dryRunIssuesRemaining
      },
      env: deps.env,
      paused: false,
      sentToday: deps.sentToday,
      sentThisMonth: deps.sentThisMonth,
      planDailyCap: deps.planDailyCap,
      monthlySendCap: deps.monthlySendCap,
      writeResult: deps.writeResult
    }
  )

  const failures: GateFailureSummary[] = gateResult.failures.map(failure => ({
    gate: failure.gate,
    holdReason: failure.holdReason
  }))

  const toSummary = (failure: {
    gate: string
    holdReason: string
  }): GateFailureSummary => ({
    gate: failure.gate,
    holdReason: failure.holdReason
  })

  return {
    passed: gateResult.passed,
    failures,
    contentFailures: gateResult.failures
      .filter(failure => classifyGateFailure(failure) === "content")
      .map(toSummary),
    sendFailures: gateResult.failures
      .filter(failure => classifyGateFailure(failure) === "send")
      .map(toSummary),
    results: gateResult.results
  }
}

interface DispatchSliceResult {
  sent: number
  skipped: number
  remainingQueued: number
  stoppedByKillSwitch: boolean
  stoppedByCap: "none" | "daily" | "monthly" | "both"
}

async function dispatchSlice(
  ctx: ResolvedIssueContext,
  items: readonly SelectNlItem[],
  recipients: readonly CandidateSubscriber[],
  slice: "canary" | "main",
  existingSends: readonly SelectNlSend[],
  deps: {
    renderDigest: DigestRenderer
    transport: NewsletterBatchClient
    buildRecipientLinks: BuildRecipientLinks
    store: RunWeeklyIssueStore
    env: Record<string, string | undefined>
    planDailyCap: number
    monthlySendCap: number
  }
): Promise<DispatchSliceResult> {
  const resolved = items
    .map(toWeeklyDigestItem)
    .filter((item): item is ResolvedSendItem => item !== null)
  const links = renderPlaceholderLinks(ctx.origin)

  const existingBySubscriberId = new Map<string, SelectNlSend>()
  for (const existing of existingSends) {
    existingBySubscriberId.set(existing.subscriberId, existing)
  }

  interface QueuedDispatchEntry {
    sendId: string
    recipient: CandidateSubscriber
    matched: ResolvedSendItem[]
    variantHash: string
  }

  const newSendRows: InsertNlSend[] = []
  const statusUpdates: WeeklySendStatusUpdate[] = []
  const existingQueued: QueuedDispatchEntry[] = []
  const newQueuedBySubscriberId = new Map<
    string,
    {
      recipient: CandidateSubscriber
      matched: ResolvedSendItem[]
      variantHash: string
    }
  >()

  let skippedCount = 0

  for (const recipient of recipients) {
    const existing = existingBySubscriberId.get(recipient.subscriber.id)
    if (existing && existing.status !== "queued") {
      continue
    }

    const matched = selectSubscriberItemSlice(resolved, recipient.topicKeys)
    if (matched.length === 0) {
      if (existing) {
        statusUpdates.push({
          sendId: existing.id,
          status: "skipped",
          variantHash: null,
          updatedAt: ctx.now
        })
      } else {
        newSendRows.push({
          issueId: ctx.issueId,
          subscriberId: recipient.subscriber.id,
          slice,
          variantHash: null,
          status: "skipped"
        })
      }
      skippedCount += 1
      continue
    }

    const variantHash = computeVariantHash({
      issueId: ctx.issueId,
      kind: "weekly",
      issueKey: ctx.issue.issueKey,
      itemIds: matched.map(item => item.digestItem.id)
    })

    if (existing) {
      if (existing.variantHash !== variantHash) {
        statusUpdates.push({
          sendId: existing.id,
          status: "queued",
          variantHash,
          updatedAt: ctx.now
        })
      }
      existingQueued.push({
        sendId: existing.id,
        recipient,
        matched,
        variantHash
      })
    } else {
      newSendRows.push({
        issueId: ctx.issueId,
        subscriberId: recipient.subscriber.id,
        slice,
        variantHash,
        status: "queued"
      })
      newQueuedBySubscriberId.set(recipient.subscriber.id, {
        recipient,
        matched,
        variantHash
      })
    }
  }

  if (statusUpdates.length > 0) {
    await deps.store.updateSendStatuses(statusUpdates)
  }

  const insertedSends =
    newSendRows.length > 0
      ? await deps.store.insertSendsIfAbsent(newSendRows)
      : []

  const queuedWork: QueuedDispatchEntry[] = [...existingQueued]
  for (const inserted of insertedSends) {
    if (inserted.status !== "queued") continue
    const entry = newQueuedBySubscriberId.get(inserted.subscriberId)
    if (!entry) continue
    queuedWork.push({
      sendId: inserted.id,
      recipient: entry.recipient,
      matched: entry.matched,
      variantHash: entry.variantHash
    })
  }

  if (queuedWork.length === 0) {
    return {
      sent: 0,
      skipped: skippedCount,
      remainingQueued: 0,
      stoppedByKillSwitch: false,
      stoppedByCap: "none"
    }
  }

  const renderedByVariant = new Map<string, RenderedDigestOutput>()
  const from = resolveSenderFrom(ctx.settings)
  const dayStart = startOfUtcDay(ctx.now)
  const monthStart = startOfUtcMonth(ctx.now)

  let cursor = 0
  let sentCount = 0
  let stoppedByKillSwitch = false
  let stoppedByCap: DispatchSliceResult["stoppedByCap"] = "none"

  while (cursor < queuedWork.length) {
    let freshSettings: SelectNlSetting | null = null
    try {
      freshSettings = await deps.store.readSettings()
    } catch {
      freshSettings = null
    }
    if (!freshSettings || !isSendingAllowed(freshSettings, deps.env)) {
      stoppedByKillSwitch = true
      break
    }

    const [sentToday, sentThisMonth] = await Promise.all([
      deps.store.countSentSince(dayStart),
      deps.store.countSentSince(monthStart)
    ])
    const capacity = computeRemainingSendCapacity({
      dailySendCap: freshSettings.dailySendCap,
      sentToday,
      sentThisMonth,
      planDailyCap: deps.planDailyCap,
      monthlySendCap: deps.monthlySendCap
    })
    if (capacity.remaining <= 0) {
      stoppedByCap = capacity.limitingCap
      break
    }

    const chunkLimit = computeBatchLimit(capacity.remaining, RESEND_BATCH_SIZE)
    const chunk = queuedWork.slice(cursor, cursor + chunkLimit)
    cursor += chunk.length

    for (const entry of chunk) {
      if (renderedByVariant.has(entry.variantHash)) continue
      renderedByVariant.set(
        entry.variantHash,
        await deps.renderDigest({
          sendDate: ctx.sendDate,
          issueKey: ctx.issue.issueKey,
          items: entry.matched.map(item => item.digestItem),
          preferencesUrl: links.preferencesUrl,
          unsubscribeUrl: links.unsubscribeUrl,
          reasonForReceiving: buildReasonForReceiving(),
          postalAddress: (ctx.settings.postalAddress ?? "").trim(),
          senderName: resolveSenderName(ctx.settings),
          senderAddress: ctx.settings.senderAddress ?? undefined,
          siteUrl: ctx.origin
        })
      )
    }

    const messages: Array<{
      sendId: string
      subscriberId: string
      message: NewsletterBatchEmailMessage
    }> = []

    for (const entry of chunk) {
      const rendered = renderedByVariant.get(entry.variantHash)!
      const recipientLinks = await deps.buildRecipientLinks(
        entry.recipient.subscriber
      )
      const html = rendered.html
        .replaceAll(links.preferencesUrl, recipientLinks.preferencesUrl)
        .replaceAll(links.unsubscribeUrl, recipientLinks.unsubscribeUrl)
      const text = rendered.text
        .replaceAll(links.preferencesUrl, recipientLinks.preferencesUrl)
        .replaceAll(links.unsubscribeUrl, recipientLinks.unsubscribeUrl)

      messages.push({
        sendId: entry.sendId,
        subscriberId: entry.recipient.subscriber.id,
        message: {
          from,
          to: entry.recipient.subscriber.email,
          subject: rendered.subject,
          html,
          text,
          headers: {
            "List-Unsubscribe":
              recipientLinks.listUnsubscribeHeaders["List-Unsubscribe"],
            "List-Unsubscribe-Post":
              recipientLinks.listUnsubscribeHeaders["List-Unsubscribe-Post"]
          },
          idempotencyKey: buildSendIdempotencyKey(
            ctx.issueId,
            entry.recipient.subscriber.id
          )
        }
      })
    }

    const batchKey = buildBatchIdempotencyKey(
      ctx.issueId,
      messages.map(entry => entry.subscriberId)
    )
    const result = await deps.transport.sendBatch({
      messages: messages.map(entry => entry.message),
      idempotencyKey: batchKey
    })

    if (result.error || !result.ids || result.ids.length !== messages.length) {
      throw new Error(result.error?.name ?? "batch_send_failed")
    }

    await deps.store.markSendsSent(
      messages.map((entry, index) => ({
        sendId: entry.sendId,
        resendEmailId: result.ids![index],
        sentAt: ctx.now
      }))
    )

    sentCount += messages.length
  }

  return {
    sent: sentCount,
    skipped: skippedCount,
    remainingQueued: Math.max(0, queuedWork.length - cursor),
    stoppedByKillSwitch,
    stoppedByCap
  }
}

export async function resumeDueCanaryIssues(
  options: Omit<RunWeeklyIssueOptions, "issueId">
): Promise<ResumeDueCanaryIssuesResult> {
  const now = options.now ?? (() => new Date())
  const env = options.env ?? process.env
  const store = options.store
  const planDailyCap = options.planDailyCap ?? DEFAULT_DAILY_SEND_CAP
  const monthlySendCap = options.monthlySendCap ?? DEFAULT_MONTHLY_SEND_CAP

  const settings = await store.readSettings()
  if (!settings) {
    return { resumed: [], skippedReason: "settings_missing" }
  }
  if (!isSendingAllowed(settings, env)) {
    return { resumed: [], skippedReason: "sending_disabled" }
  }

  const currentNow = now()
  const dueIssues = await store.listDueCanaryWaitIssues(currentNow)
  const resumed: RunWeeklyIssueResult[] = []

  for (const dueIssue of dueIssues) {
    const currentSettings = await store.readSettings()
    if (!currentSettings || !isSendingAllowed(currentSettings, env)) {
      break
    }
    if (dueIssue.status === "sending" || dueIssue.status === "canary_sending") {
      const [sentToday, sentThisMonth] = await Promise.all([
        store.countSentSince(startOfUtcDay(currentNow)),
        store.countSentSince(startOfUtcMonth(currentNow))
      ])
      const capacity = computeRemainingSendCapacity({
        dailySendCap: currentSettings.dailySendCap,
        sentToday,
        sentThisMonth,
        planDailyCap,
        monthlySendCap
      })
      if (capacity.remaining <= 0) {
        continue
      }
    }
    const result = await runWeeklyIssue({
      ...options,
      issueId: dueIssue.id,
      sendDate: dueIssue.scheduledFor ?? options.sendDate
    })
    resumed.push(result)
  }

  return { resumed }
}

export async function runWeeklyIssue(
  options: RunWeeklyIssueOptions
): Promise<RunWeeklyIssueResult> {
  const now = options.now ?? (() => new Date())
  const env = options.env ?? process.env
  const renderDigest = options.renderDigest ?? renderWeeklyDigest
  const warn =
    options.warn ??
    ((event, metadata) => {
      console.warn(event, metadata)
    })

  const store = options.store
  const settings = await store.readSettings()
  if (!settings) {
    return { issueId: null, status: "settings_missing" }
  }

  const sendDate = options.sendDate ?? now()
  const origin = resolveNewsletterSiteOrigin({
    siteOrigin: options.origin,
    env
  })
  const baseUrl = options.baseUrl ?? DEFAULT_BASE_URL

  let issue: SelectNlIssue
  if (options.issueId) {
    const existing = await store.getIssue(options.issueId)
    if (!existing) {
      return { issueId: options.issueId, status: "settings_missing" }
    }
    issue = existing
  } else {
    const issueKey = buildWeeklyIssueKey(sendDate)
    issue =
      (await store.findIssueByKey(issueKey)) ??
      (await store.createIssue({
        issueKey,
        kind: "weekly",
        scheduledFor: sendDate
      }))
  }

  const issueId = issue.id

  if (TERMINAL_STATUSES.has(issue.status)) {
    return { issueId, status: "already_terminal" }
  }

  const ctx: ResolvedIssueContext = {
    issueId,
    issue,
    settings,
    now: now(),
    sendDate,
    baseUrl,
    origin
  }

  const writeResult = (record: GateResultRecord) =>
    store.writeGateResult(record)
  const dayStart = startOfUtcDay(ctx.now)
  const monthStart = startOfUtcMonth(ctx.now)
  const planDailyCap = options.planDailyCap ?? DEFAULT_DAILY_SEND_CAP
  const monthlySendCap = options.monthlySendCap ?? DEFAULT_MONTHLY_SEND_CAP
  const planWarningThreshold =
    options.planWarningThreshold ?? DEFAULT_PLAN_WARNING_THRESHOLD
  const effectiveDailyCap = resolveDailySendCap(
    settings.dailySendCap,
    planDailyCap
  )

  const emitPlanWarnings = (
    activeSubscribers: number,
    projectedIssueSize: number
  ): PlanCapWarning[] => {
    const warnings = evaluatePlanCapWarnings({
      activeSubscribers,
      projectedIssueSize,
      warningThreshold: planWarningThreshold,
      dailyCap: effectiveDailyCap,
      monthlyCap: monthlySendCap
    })
    for (const warning of warnings) {
      warn("newsletter_plan_cap_warning", {
        issueId,
        issueKey: issue.issueKey,
        code: warning.code,
        threshold: String(warning.threshold),
        dailyCap: String(warning.dailyCap),
        monthlyCap: String(warning.monthlyCap),
        activeSubscribers: String(activeSubscribers),
        projectedIssueSize: String(projectedIssueSize),
        reason: warning.message
      })
    }
    return warnings
  }

  const countProjectedIssueRecipients = (
    issueItems: readonly SelectNlItem[],
    candidates: readonly CandidateSubscriber[]
  ): number => {
    const resolved = issueItems
      .map(toWeeklyDigestItem)
      .filter((item): item is ResolvedSendItem => item !== null)
    let count = 0
    for (const candidate of candidates) {
      if (selectSubscriberItemSlice(resolved, candidate.topicKeys).length > 0) {
        count += 1
      }
    }
    return count
  }

  // --- canary_wait resumption ---------------------------------------------
  if (issue.status === "canary_wait") {
    const resumeAfter = issue.resumeAfter ? new Date(issue.resumeAfter) : null
    if (!resumeAfter || ctx.now.getTime() < resumeAfter.getTime()) {
      return { issueId, status: "waiting", resumeAfter }
    }

    if (!isSendingAllowed(settings, env)) {
      return { issueId, status: "waiting", resumeAfter }
    }

    const claimed = await store.claimCanaryWaitIssue(issueId, ctx.now)
    if (!claimed) {
      return { issueId, status: "waiting", resumeAfter }
    }

    const sends = await store.listSendsForIssue(issueId)
    const canarySends = sends.filter(send => send.slice === "canary")
    const countedStatuses: ReadonlySet<string> = new Set(COUNTED_SENT_STATUSES)
    const counted = canarySends.filter(send => countedStatuses.has(send.status))
    const hardBounces = canarySends.filter(
      send => send.status === "bounced"
    ).length
    const complaints = canarySends.filter(
      send => send.status === "complained"
    ).length

    const health = evaluateDeliveryHealth(
      { sent: counted.length, hardBounces, complaints },
      deliveryThresholdsFromSettings(settings)
    )

    if (health.action === "stop") {
      await store.updateSettings({ sendingEnabled: false })
      await store.updateIssue(issueId, {
        status: "aborted",
        holdReason: health.reason ?? "delivery health stop"
      })
      warn("newsletter_sending_stopped", {
        issueId,
        reason: health.reason ?? ""
      })
      return {
        issueId,
        status: "stopped",
        holdReason: health.reason ?? undefined
      }
    }

    if (health.action === "pause") {
      await store.updateIssue(issueId, {
        status: "paused",
        holdReason: health.reason ?? "delivery health pause"
      })
      return {
        issueId,
        status: "paused",
        holdReason: health.reason ?? undefined
      }
    }

    const items = await store.listIssueItems(issueId)
    const [sentToday, sentThisMonth] = await Promise.all([
      store.countSentSince(dayStart),
      store.countSentSince(monthStart)
    ])
    const gateResult = await runAllGates(ctx, items, {
      fetch: options.fetch,
      renderDigest,
      getRaceBySlug: options.getRaceBySlug,
      getTicketStateBySlug: options.getTicketStateBySlug,
      getGrandstandsByCircuitSlug: options.getGrandstandsByCircuitSlug,
      claimPresent: options.claimPresent,
      extractFact: options.extractFact,
      sentToday,
      sentThisMonth,
      planDailyCap,
      monthlySendCap,
      env,
      writeResult
    })
    if (gateResult.failures.length > 0) {
      await store.updateIssue(issueId, {
        status: "held",
        holdReason: gateResult.failures[0].holdReason
      })
      return {
        issueId,
        status: "held",
        holdReason: gateResult.failures[0].holdReason,
        gateReport: gateResult.results
      }
    }

    const transport = options.transport
    if (!transport) {
      await store.updateIssue(issueId, { status: "canary_wait", resumeAfter })
      warn("newsletter_transport_missing", { issueId })
      return { issueId, status: "waiting", resumeAfter }
    }

    const candidates = await store.listCandidateSubscribers("weekly")
    const planWarnings = emitPlanWarnings(
      candidates.length,
      countProjectedIssueRecipients(items, candidates)
    )
    const dispatched = await dispatchSlice(
      ctx,
      items,
      candidates,
      "main",
      sends,
      {
        renderDigest,
        transport,
        buildRecipientLinks:
          options.buildRecipientLinks ?? defaultBuildRecipientLinks(),
        store,
        env,
        planDailyCap,
        monthlySendCap
      }
    )

    if (dispatched.remainingQueued > 0) {
      return {
        issueId,
        status: "sending",
        mainRecipients: dispatched.sent,
        skippedRecipients: dispatched.skipped,
        remainingQueued: dispatched.remainingQueued,
        gateReport: gateResult.results,
        planWarnings
      }
    }

    await store.updateIssue(issueId, { status: "sent", sentAt: ctx.now })
    await store.markItemsPublished(
      items.map(item => item.id),
      ctx.now
    )
    return {
      issueId,
      status: "sent",
      mainRecipients: dispatched.sent,
      skippedRecipients: dispatched.skipped,
      remainingQueued: 0,
      gateReport: gateResult.results,
      planWarnings
    }
  }

  // --- continuation for partially capped send -----------------------------
  if (issue.status === "sending" || issue.status === "canary_sending") {
    if (!isSendingAllowed(settings, env)) {
      return { issueId, status: "waiting" }
    }

    const [sentToday, sentThisMonth] = await Promise.all([
      store.countSentSince(dayStart),
      store.countSentSince(monthStart)
    ])
    const capacity = computeRemainingSendCapacity({
      dailySendCap: settings.dailySendCap,
      sentToday,
      sentThisMonth,
      planDailyCap,
      monthlySendCap
    })
    if (capacity.remaining <= 0) {
      return { issueId, status: "waiting" }
    }

    const items = await store.listIssueItems(issueId)
    const gateResult = await runAllGates(ctx, items, {
      fetch: options.fetch,
      renderDigest,
      getRaceBySlug: options.getRaceBySlug,
      getTicketStateBySlug: options.getTicketStateBySlug,
      getGrandstandsByCircuitSlug: options.getGrandstandsByCircuitSlug,
      claimPresent: options.claimPresent,
      extractFact: options.extractFact,
      sourceMaxAgeHours: resumeSourceMaxAgeHours(issue, ctx.now),
      sentToday,
      sentThisMonth,
      planDailyCap,
      monthlySendCap,
      env,
      writeResult
    })
    if (gateResult.failures.length > 0) {
      await store.updateIssue(issueId, {
        status: "held",
        holdReason: gateResult.failures[0].holdReason
      })
      return {
        issueId,
        status: "held",
        holdReason: gateResult.failures[0].holdReason,
        gateReport: gateResult.results
      }
    }

    const transport = options.transport
    if (!transport) {
      warn("newsletter_transport_missing", { issueId })
      return { issueId, status: "waiting", resumeAfter: ctx.now }
    }

    const sends = await store.listSendsForIssue(issueId)
    const candidates = await store.listCandidateSubscribers("weekly")
    const planWarnings = emitPlanWarnings(
      candidates.length,
      countProjectedIssueRecipients(items, candidates)
    )

    if (issue.status === "canary_sending") {
      const canarySize = computeCanarySliceSize(candidates.length, {
        canaryPercent: settings.canaryPercent,
        canaryMin: settings.canaryMin,
        canaryMax: settings.canaryMax
      })
      const targetRecipients =
        canarySize === null
          ? candidates
          : selectCanarySubscribers(candidates, canarySize)
      const dispatched = await dispatchSlice(
        ctx,
        items,
        targetRecipients,
        "canary",
        sends,
        {
          renderDigest,
          transport,
          buildRecipientLinks:
            options.buildRecipientLinks ?? defaultBuildRecipientLinks(),
          store,
          env,
          planDailyCap,
          monthlySendCap
        }
      )
      if (dispatched.remainingQueued > 0) {
        return {
          issueId,
          status: "sending",
          canaryRecipients: dispatched.sent,
          skippedRecipients: dispatched.skipped,
          remainingQueued: dispatched.remainingQueued,
          gateReport: gateResult.results,
          planWarnings
        }
      }
      const resumeAfter = new Date(
        ctx.now.getTime() + settings.canaryWaitMinutes * 60 * 1000
      )
      await store.updateIssue(issueId, {
        status: "canary_wait",
        resumeAfter
      })
      return {
        issueId,
        status: "canary_wait",
        canaryRecipients: dispatched.sent,
        skippedRecipients: dispatched.skipped,
        remainingQueued: 0,
        resumeAfter,
        gateReport: gateResult.results,
        planWarnings
      }
    }

    const dispatched = await dispatchSlice(
      ctx,
      items,
      candidates,
      "main",
      sends,
      {
        renderDigest,
        transport,
        buildRecipientLinks:
          options.buildRecipientLinks ?? defaultBuildRecipientLinks(),
        store,
        env,
        planDailyCap,
        monthlySendCap
      }
    )

    if (dispatched.remainingQueued > 0) {
      return {
        issueId,
        status: "sending",
        mainRecipients: dispatched.sent,
        skippedRecipients: dispatched.skipped,
        remainingQueued: dispatched.remainingQueued,
        gateReport: gateResult.results,
        planWarnings
      }
    }

    await store.updateIssue(issueId, { status: "sent", sentAt: ctx.now })
    await store.markItemsPublished(
      items.map(item => item.id),
      ctx.now
    )
    return {
      issueId,
      status: "sent",
      mainRecipients: dispatched.sent,
      skippedRecipients: dispatched.skipped,
      remainingQueued: 0,
      gateReport: gateResult.results,
      planWarnings
    }
  }

  // --- fresh build / gate / dry-run / canary ------------------------------
  let items = await store.listIssueItems(issueId)
  if (items.length === 0) {
    const verified = await store.listVerifiedItems()
    if (verified.length === 0) {
      return { issueId, status: "no_items" }
    }
    await store.linkIssueItems(
      issueId,
      verified.map(item => item.id)
    )
    items = verified
  }

  const [sentToday, sentThisMonth] = await Promise.all([
    store.countSentSince(dayStart),
    store.countSentSince(monthStart)
  ])
  const gateResult = await runAllGates(ctx, items, {
    fetch: options.fetch,
    renderDigest,
    getRaceBySlug: options.getRaceBySlug,
    getTicketStateBySlug: options.getTicketStateBySlug,
    getGrandstandsByCircuitSlug: options.getGrandstandsByCircuitSlug,
    claimPresent: options.claimPresent,
    extractFact: options.extractFact,
    sentToday,
    sentThisMonth,
    planDailyCap,
    monthlySendCap,
    env,
    writeResult
  })

  if (gateResult.contentFailures.length > 0) {
    const reason = gateResult.contentFailures[0].holdReason
    await store.updateIssue(issueId, { status: "held", holdReason: reason })
    return {
      issueId,
      status: "held",
      holdReason: reason,
      gateReport: gateResult.results
    }
  }

  if (settings.dryRunIssuesRemaining > 0) {
    const rendered = await renderFullDigest(ctx, items, renderDigest)
    const candidates = await store.listCandidateSubscribers("weekly")
    const eligible = candidates.length

    const resolved = items
      .map(toWeeklyDigestItem)
      .filter((item): item is ResolvedSendItem => item !== null)
    const distinctVariants = new Set<string>()
    let projectedRecipients = 0
    for (const candidate of candidates) {
      const matched = selectSubscriberItemSlice(resolved, candidate.topicKeys)
      if (matched.length === 0) continue
      projectedRecipients += 1
      distinctVariants.add(
        computeVariantHash({
          issueId,
          kind: "weekly",
          issueKey: issue.issueKey,
          itemIds: matched.map(item => item.digestItem.id)
        })
      )
    }

    const planWarnings = emitPlanWarnings(eligible, projectedRecipients)

    const report: DryRunReport = {
      renderedAt: ctx.now.toISOString(),
      subject: rendered.subject,
      previewText: rendered.previewText,
      html: rendered.html,
      text: rendered.text,
      itemCount: items.length,
      recipientSummary: {
        eligibleSubscribers: eligible,
        wouldBeCanarySize: computeCanarySliceSize(eligible, {
          canaryPercent: settings.canaryPercent,
          canaryMin: settings.canaryMin,
          canaryMax: settings.canaryMax
        }),
        distinctVariants: distinctVariants.size
      },
      gateReport: gateResult.results,
      ...(planWarnings.length > 0 ? { planWarnings } : {})
    }

    const remaining = settings.dryRunIssuesRemaining - 1
    await store.updateIssue(issueId, {
      status: "dry_run",
      dryRunReport: report
    })
    await store.updateSettings({ dryRunIssuesRemaining: remaining })

    return {
      issueId,
      status: "dry_run",
      dryRunReport: report,
      dryRunsRemaining: remaining,
      gateReport: gateResult.results,
      eligibleSubscribers: eligible,
      planWarnings
    }
  }

  // Real send path: any send-gate failure holds the issue.
  if (gateResult.sendFailures.length > 0) {
    const reason = gateResult.sendFailures[0].holdReason
    await store.updateIssue(issueId, { status: "held", holdReason: reason })
    return {
      issueId,
      status: "held",
      holdReason: reason,
      gateReport: gateResult.results
    }
  }

  const candidates = await store.listCandidateSubscribers("weekly")
  const eligible = candidates.length
  const planWarnings = emitPlanWarnings(
    eligible,
    countProjectedIssueRecipients(items, candidates)
  )

  const canarySize = computeCanarySliceSize(eligible, {
    canaryPercent: settings.canaryPercent,
    canaryMin: settings.canaryMin,
    canaryMax: settings.canaryMax
  })

  const transport = options.transport
  if (!transport) {
    warn("newsletter_transport_missing", { issueId })
    return { issueId, status: "waiting", resumeAfter: ctx.now, planWarnings }
  }
  const buildRecipientLinks =
    options.buildRecipientLinks ?? defaultBuildRecipientLinks()
  const existingSends = await store.listSendsForIssue(issueId)

  if (canarySize === null) {
    // List under 100: skip the canary and send directly.
    const dispatched = await dispatchSlice(
      ctx,
      items,
      candidates,
      "main",
      existingSends,
      {
        renderDigest,
        transport,
        buildRecipientLinks,
        store,
        env,
        planDailyCap,
        monthlySendCap
      }
    )
    if (dispatched.remainingQueued > 0) {
      await store.updateIssue(issueId, { status: "sending" })
      return {
        issueId,
        status: "sending",
        mainRecipients: dispatched.sent,
        skippedRecipients: dispatched.skipped,
        remainingQueued: dispatched.remainingQueued,
        eligibleSubscribers: eligible,
        gateReport: gateResult.results,
        planWarnings
      }
    }
    await store.updateIssue(issueId, { status: "sent", sentAt: ctx.now })
    await store.markItemsPublished(
      items.map(item => item.id),
      ctx.now
    )
    return {
      issueId,
      status: "sent",
      mainRecipients: dispatched.sent,
      skippedRecipients: dispatched.skipped,
      remainingQueued: 0,
      eligibleSubscribers: eligible,
      gateReport: gateResult.results,
      planWarnings
    }
  }

  const canaryRecipients = selectCanarySubscribers(candidates, canarySize)
  const dispatchedCanary = await dispatchSlice(
    ctx,
    items,
    canaryRecipients,
    "canary",
    existingSends,
    {
      renderDigest,
      transport,
      buildRecipientLinks,
      store,
      env,
      planDailyCap,
      monthlySendCap
    }
  )

  if (dispatchedCanary.remainingQueued > 0) {
    await store.updateIssue(issueId, { status: "canary_sending" })
    return {
      issueId,
      status: "sending",
      eligibleSubscribers: eligible,
      canaryRecipients: dispatchedCanary.sent,
      skippedRecipients: dispatchedCanary.skipped,
      remainingQueued: dispatchedCanary.remainingQueued,
      gateReport: gateResult.results,
      planWarnings
    }
  }

  const resumeAfter = new Date(
    ctx.now.getTime() + settings.canaryWaitMinutes * 60 * 1000
  )
  await store.updateIssue(issueId, {
    status: "canary_wait",
    resumeAfter
  })

  return {
    issueId,
    status: "canary_wait",
    eligibleSubscribers: eligible,
    canaryRecipients: dispatchedCanary.sent,
    skippedRecipients: dispatchedCanary.skipped,
    remainingQueued: 0,
    resumeAfter,
    gateReport: gateResult.results,
    planWarnings
  }
}
