import {
  NEWSLETTER_PLAN_WARNING_THRESHOLD,
  NEWSLETTER_POSTAL_ADDRESS,
  NEWSLETTER_RESEND_DAILY_CAP,
  NEWSLETTER_RESEND_MONTHLY_CAP
} from "@/config/newsletter"
import type {
  SelectNlGateResult,
  SelectNlIssue,
  SelectNlItem,
  SelectNlSend,
  SelectNlSetting,
  SelectNlSubscriber
} from "@/db/schema/newsletter-schema"
import { formatCalendarDay } from "@/lib/format-date"
import type { GateResultRecord } from "@/lib/newsletter/gates/types"
import type {
  EnvRecord,
  SendingBlockReason,
  SendingState
} from "@/lib/newsletter/settings"
import {
  CHANGE_TYPE_LABELS,
  SERIES_LABELS,
  humanizeSlug
} from "@/lib/newsletter/topic-keys"

export const DRY_RUN_TARGET_TOTAL = 3
export const ADMIN_DEFAULT_POSTAL_ADDRESS = NEWSLETTER_POSTAL_ADDRESS
export const ADMIN_PLAN_DAILY_CAP = NEWSLETTER_RESEND_DAILY_CAP
export const ADMIN_PLAN_MONTHLY_CAP = NEWSLETTER_RESEND_MONTHLY_CAP
export const ADMIN_PLAN_WARNING_THRESHOLD = NEWSLETTER_PLAN_WARNING_THRESHOLD

export type ControlCheckStatus =
  | "enabled"
  | "disabled"
  | "configured"
  | "incomplete"
  | "missing"
  | "error"

export interface AdminKillSwitchSummary {
  sendingAllowed: boolean
  reasons: SendingBlockReason[]
  reasonMessages: string[]
  dbFlag: "enabled" | "disabled" | "missing" | "error"
  envFlag: "enabled" | "disabled"
  postalAddressStatus: "configured" | "missing" | "error"
  postalAddressDisplay: string | null
  senderIdentityStatus: "configured" | "incomplete" | "missing" | "error"
  senderName: string | null
  senderAddress: string | null
  dryRunIssuesRemaining: number | null
  dryRunTargetTotal: number
  dailySendCap: number | null
  effectiveDailyCap: number
  monthlySendCap: number
  planWarningThreshold: number
  canaryPercent: number | null
  canaryMin: number | null
  canaryMax: number | null
  canaryWaitMinutes: number | null
  bouncePausePct: string | null
  complaintPausePct: string | null
  complaintStopPct: string | null
  maxAlertsPerSubscriberPerDay: number | null
}

export interface AdminSendCounts {
  total: number
  queued: number
  sent: number
  delivered: number
  bounced: number
  complained: number
  failed: number
  suppressed: number
  skipped: number
  canaryTotal: number
  mainTotal: number
  countedSent: number
}

export interface AdminSendCountRow {
  issueId: string
  slice: SelectNlSend["slice"]
  status: SelectNlSend["status"]
  count: number
}

export interface AdminSubscriberCountRow {
  status: SelectNlSubscriber["status"]
  count: number
}

export interface AdminSubscriberCounts {
  active: number
  pending: number
  unsubscribed: number
  bounced: number
  complained: number
  suppressed: number
  total: number
}

export interface AdminGateResultView {
  id: string
  issueId: string
  itemId: string | null
  itemHeadline: string | null
  gate: string
  gateLabel: string
  passed: boolean
  detail: Record<string, unknown>
  detailLines: string[]
  runAt: string | null
  source: "gate_results_table" | "dry_run_report"
  priorRunCount: number
}

export interface AdminIssueItemRow {
  issueId: string
  position: number
  item: SelectNlItem
}

export interface AdminIssueItemView {
  id: string
  position: number
  changeType: string
  changeTypeLabel: string
  seriesKey: string | null
  seriesLabel: string | null
  circuitKey: string | null
  circuitLabel: string | null
  raceKey: string | null
  headline: string
  body: string | null
  factKey: string | null
  factSummary: string | null
  pagePath: string | null
  officialSourceUrl: string | null
  secondarySourceUrl: string | null
  sourceCheckedAt: string | null
  confidence: SelectNlItem["confidence"]
  status: SelectNlItem["status"]
  holdReason: string | null
}

export interface AdminDryRunRecipientSummary {
  eligibleSubscribers: number
  wouldBeCanarySize: number | null
  distinctVariants: number
}

export interface AdminDryRunReportView {
  renderedAt: string | null
  subject: string
  previewText: string
  text: string
  html: string
  htmlByteLength: number
  itemCount: number
  recipientSummary: AdminDryRunRecipientSummary | null
  gateReport: GateResultRecord[]
}

export interface AdminIssueSummary {
  id: string
  kind: SelectNlIssue["kind"]
  issueKey: string
  status: SelectNlIssue["status"]
  scheduledFor: string | null
  sentAt: string | null
  resumeAfter: string | null
  holdReason: string | null
  heldReasons: string[]
  itemCount: number
  items: AdminIssueItemView[]
  sendCounts: AdminSendCounts
  gateResults: AdminGateResultView[]
  gatePassCount: number
  gateFailCount: number
  totalGateRuns: number
  dryRunReport: AdminDryRunReportView | null
  createdAt: string
  updatedAt: string
}

export interface AdminPlanCapWarning {
  code: "subscriber_count_near_cap" | "projected_issue_size_near_cap"
  threshold: number
  dailyCap: number
  monthlyCap: number
  activeSubscribers?: number
  projectedIssueSize?: number
  issueKey?: string | null
  message: string
}

export interface AdminPlanCapSummary {
  dailyCap: number
  monthlyCap: number
  warningThreshold: number
  activeSubscribers: number
  projectedIssueSize: number
  projectedIssueKey: string | null
  warnings: AdminPlanCapWarning[]
}

export interface AdminNewsletterOverview {
  killSwitch: AdminKillSwitchSummary
  planCap: AdminPlanCapSummary
  issues: AdminIssueSummary[]
  subscribers: AdminSubscriberCounts
  loadError: string | null
}

export interface AdminNewsletterRawInput {
  settings: SelectNlSetting | null
  settingsReadError?: boolean
  sendingState: SendingState
  env: EnvRecord
  issues: readonly SelectNlIssue[]
  issueItems: readonly AdminIssueItemRow[]
  gateResults: readonly SelectNlGateResult[]
  sendCounts: readonly AdminSendCountRow[]
  subscriberCounts: readonly AdminSubscriberCountRow[]
  planDailyCap?: number
  monthlySendCap?: number
  planWarningThreshold?: number
  loadError?: string | null
}

export const SENDING_BLOCK_REASON_MESSAGES: Record<SendingBlockReason, string> =
  {
    settings_read_error:
      "Newsletter settings could not be read from the database (fail-closed).",
    settings_row_missing:
      "The newsletter settings row (nl_settings id = 1) is missing.",
    db_sending_disabled:
      "Database kill switch (nl_settings.sending_enabled) is off.",
    env_sending_disabled:
      'Environment flag (NEWSLETTER_SENDING_ENABLED) is not set to "true".',
    postal_address_missing: "Postal address is empty in nl_settings (Gate 6).",
    sender_name_missing: "Sender name is not configured in nl_settings.",
    sender_address_missing:
      "Sender email address is missing or invalid in nl_settings."
  }

export const ISSUE_KIND_LABELS: Record<SelectNlIssue["kind"], string> = {
  weekly: "Weekly",
  instant: "Instant",
  monthly: "Monthly"
}

export const ISSUE_STATUS_LABELS: Record<SelectNlIssue["status"], string> = {
  draft: "Draft",
  gated: "Gated",
  held: "Held",
  dry_run: "Dry run",
  canary_sending: "Canary sending",
  canary_wait: "Canary wait",
  sending: "Sending",
  sent: "Sent",
  paused: "Paused",
  aborted: "Aborted"
}

export const GATE_METADATA: Record<string, { order: number; label: string }> = {
  g1_source_fresh: { order: 1, label: "Gate 1: Official source fresh" },
  g2_live_page: { order: 2, label: "Gate 2: Live page matches fact" },
  g3_links: { order: 3, label: "Gate 3: Links return 200" },
  g4_leak_scan: { order: 4, label: "Gate 4: Leak scan clean" },
  g5_database_match: { order: 5, label: "Gate 5: Database dates & status" },
  g6_footer: { order: 6, label: "Gate 6: Legal footer complete" },
  g7_confidence: { order: 7, label: "Gate 7: Confidence is high" },
  g8_kill_switch: { order: 8, label: "Gate 8: Kill switch, pause & caps" }
}

export const ADMIN_COUNTED_SENT_STATUSES = [
  "sent",
  "delivered",
  "bounced",
  "complained"
] as const

const COUNTED_SENT_SET: ReadonlySet<string> = new Set(
  ADMIN_COUNTED_SENT_STATUSES
)

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function toIsoString(value: Date | string | null | undefined): string | null {
  if (value == null) return null
  const date = value instanceof Date ? value : new Date(value)
  if (!Number.isFinite(date.getTime())) return null
  return date.toISOString()
}

export function formatAdminDateTime(
  value: Date | string | null | undefined
): string {
  if (value == null) return "—"
  const date = value instanceof Date ? value : new Date(value)
  if (!Number.isFinite(date.getTime())) return "—"
  const day = formatCalendarDay({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate()
  })
  const hours = String(date.getUTCHours()).padStart(2, "0")
  const minutes = String(date.getUTCMinutes()).padStart(2, "0")
  return `${day}, ${hours}:${minutes} UTC`
}

export function extractSafeHttpUrl(
  value: string | null | undefined
): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed) return null
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString()
    }
    return null
  } catch {
    return null
  }
}

export function extractSafeInternalPath(
  value: string | null | undefined
): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null
  return trimmed
}

export function formatGateLabel(gate: string): string {
  const known = GATE_METADATA[gate]
  if (known) return known.label
  return gate
    .split("_")
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}

function gateSortOrder(gate: string): number {
  return GATE_METADATA[gate]?.order ?? 99
}

function stringifyCompactValue(value: unknown): string {
  if (value === null || value === undefined) return "none"
  if (typeof value === "string") return value
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value)
  }
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

export function formatGateDetailLines(
  gate: string,
  detail: Record<string, unknown>
): string[] {
  const lines: string[] = []

  if (typeof detail.error === "string" && detail.error.trim()) {
    lines.push(`Error: ${detail.error.trim()}`)
  }

  if (typeof detail.reason === "string" && detail.reason.trim()) {
    lines.push(`Reason: ${detail.reason.trim()}`)
  }

  if (Array.isArray(detail.problems) && detail.problems.length > 0) {
    for (const problem of detail.problems) {
      if (typeof problem === "string" && problem.trim()) {
        lines.push(`Problem: ${problem.trim()}`)
      }
    }
  }

  if (Array.isArray(detail.failed) && detail.failed.length > 0) {
    for (const entry of detail.failed) {
      if (!isRecord(entry)) continue
      const url = typeof entry.url === "string" ? entry.url : "unknown link"
      const status =
        typeof entry.finalStatus === "number" ? entry.finalStatus : 0
      const error =
        typeof entry.error === "string" && entry.error.trim()
          ? ` (${entry.error.trim()})`
          : ""
      const statusLabel = status > 0 ? `HTTP ${status}` : "network failure"
      lines.push(`Failed link: ${url} — ${statusLabel}${error}`)
    }
  }

  if (Array.isArray(detail.findings) && detail.findings.length > 0) {
    for (const entry of detail.findings) {
      if (!isRecord(entry)) continue
      const field =
        typeof entry.field === "string" ? entry.field : "unknown field"
      const label = typeof entry.label === "string" ? entry.label : "match"
      lines.push(`Leak scan hit in ${field}: ${label}`)
    }
  }

  if (Array.isArray(detail.mismatches) && detail.mismatches.length > 0) {
    for (const entry of detail.mismatches) {
      if (!isRecord(entry)) continue
      const field = typeof entry.field === "string" ? entry.field : "field"
      lines.push(
        `Mismatch on ${field}: expected ${stringifyCompactValue(entry.expected)}, found ${stringifyCompactValue(entry.actual)}`
      )
    }
  }

  if (typeof detail.url === "string" && detail.url.trim()) {
    const statusSuffix =
      typeof detail.status === "number" ? ` (HTTP ${detail.status})` : ""
    lines.push(`URL: ${detail.url.trim()}${statusSuffix}`)
  }

  if ("expected" in detail && "actual" in detail) {
    lines.push(
      `Expected ${stringifyCompactValue(detail.expected)}, actual ${stringifyCompactValue(detail.actual)}`
    )
  }

  if (typeof detail.ageHours === "number" && Number.isFinite(detail.ageHours)) {
    const maxSuffix =
      typeof detail.maxAgeHours === "number"
        ? ` (limit ${detail.maxAgeHours}h)`
        : ""
    lines.push(`Source age: ${detail.ageHours.toFixed(1)} hours${maxSuffix}`)
  }

  if (typeof detail.secondaryChecked === "boolean") {
    lines.push(
      detail.secondaryChecked
        ? "Secondary source verified"
        : "Secondary source not required"
    )
  }

  if (typeof detail.linksChecked === "number") {
    lines.push(
      `Checked ${detail.linksChecked} link${detail.linksChecked === 1 ? "" : "s"}`
    )
  }

  if (typeof detail.fieldsScanned === "number") {
    lines.push(`Scanned ${detail.fieldsScanned} rendered fields`)
  }

  if (typeof detail.slug === "string" && detail.slug.trim()) {
    const fieldsChecked = Array.isArray(detail.fieldsChecked)
      ? detail.fieldsChecked.filter((f): f is string => typeof f === "string")
      : []
    const fieldNote =
      fieldsChecked.length > 0 ? ` (${fieldsChecked.join(", ")})` : ""
    lines.push(`Race slug: ${detail.slug.trim()}${fieldNote}`)
  }

  if (typeof detail.confidence === "string" && detail.confidence.trim()) {
    lines.push(`Confidence: ${detail.confidence.trim()}`)
  }

  if (typeof detail.postalAddress === "string" && detail.postalAddress.trim()) {
    lines.push(`Footer postal address: ${detail.postalAddress.trim()}`)
  }

  if (gate === "g8_kill_switch") {
    if (typeof detail.sendingEnabled === "boolean") {
      lines.push(`DB sending_enabled: ${detail.sendingEnabled ? "on" : "off"}`)
    }
    if (typeof detail.paused === "boolean") {
      lines.push(`Auto-pause active: ${detail.paused ? "yes" : "no"}`)
    }
    if (
      typeof detail.sentToday === "number" &&
      typeof detail.dailySendCap === "number"
    ) {
      lines.push(
        `Daily send volume: ${detail.sentToday.toLocaleString("en-US")} / ${detail.dailySendCap.toLocaleString("en-US")}`
      )
    }
    if (
      typeof detail.sentThisMonth === "number" &&
      typeof detail.monthlySendCap === "number"
    ) {
      lines.push(
        `Monthly send volume: ${detail.sentThisMonth.toLocaleString("en-US")} / ${detail.monthlySendCap.toLocaleString("en-US")}`
      )
    }
  }

  if (lines.length === 0 && Object.keys(detail).length > 0) {
    for (const [key, value] of Object.entries(detail)) {
      lines.push(`${key}: ${stringifyCompactValue(value)}`)
    }
  }

  return lines
}

function parseGateReportRecords(raw: unknown): GateResultRecord[] {
  if (!Array.isArray(raw)) return []
  const records: GateResultRecord[] = []
  for (const entry of raw) {
    if (!isRecord(entry)) continue
    if (typeof entry.gate !== "string" || typeof entry.passed !== "boolean") {
      continue
    }
    records.push({
      issueId: typeof entry.issueId === "string" ? entry.issueId : null,
      itemId: typeof entry.itemId === "string" ? entry.itemId : null,
      gate: entry.gate,
      passed: entry.passed,
      detail: isRecord(entry.detail) ? entry.detail : {}
    })
  }
  return records
}

export function parseDryRunReport(raw: unknown): AdminDryRunReportView | null {
  if (!isRecord(raw)) return null

  const subject = typeof raw.subject === "string" ? raw.subject : ""
  const previewText = typeof raw.previewText === "string" ? raw.previewText : ""
  const text = typeof raw.text === "string" ? raw.text : ""
  const html = typeof raw.html === "string" ? raw.html : ""

  if (!subject && !text && !html) {
    return null
  }

  const renderedAt =
    typeof raw.renderedAt === "string" ? toIsoString(raw.renderedAt) : null
  const itemCount =
    typeof raw.itemCount === "number" && Number.isFinite(raw.itemCount)
      ? raw.itemCount
      : 0

  let recipientSummary: AdminDryRunRecipientSummary | null = null
  if (isRecord(raw.recipientSummary)) {
    const eligible = raw.recipientSummary.eligibleSubscribers
    const canary = raw.recipientSummary.wouldBeCanarySize
    const variants = raw.recipientSummary.distinctVariants
    if (
      typeof eligible === "number" &&
      Number.isFinite(eligible) &&
      (canary === null ||
        (typeof canary === "number" && Number.isFinite(canary))) &&
      typeof variants === "number" &&
      Number.isFinite(variants)
    ) {
      recipientSummary = {
        eligibleSubscribers: eligible,
        wouldBeCanarySize: canary,
        distinctVariants: variants
      }
    }
  }

  return {
    renderedAt,
    subject: subject || "(No subject stored)",
    previewText,
    text,
    html,
    htmlByteLength: new TextEncoder().encode(html).length,
    itemCount,
    recipientSummary,
    gateReport: parseGateReportRecords(raw.gateReport)
  }
}

export function emptySendCounts(): AdminSendCounts {
  return {
    total: 0,
    queued: 0,
    sent: 0,
    delivered: 0,
    bounced: 0,
    complained: 0,
    failed: 0,
    suppressed: 0,
    skipped: 0,
    canaryTotal: 0,
    mainTotal: 0,
    countedSent: 0
  }
}

export function emptySubscriberCounts(): AdminSubscriberCounts {
  return {
    active: 0,
    pending: 0,
    unsubscribed: 0,
    bounced: 0,
    complained: 0,
    suppressed: 0,
    total: 0
  }
}

function buildKillSwitchSummaryFromState(
  settings: SelectNlSetting | null,
  sendingState: SendingState,
  env: EnvRecord,
  settingsReadError: boolean,
  planDailyCap: number,
  monthlySendCap: number,
  planWarningThreshold: number
): AdminKillSwitchSummary {
  const envEnabled = env.NEWSLETTER_SENDING_ENABLED === "true"
  const reasonSet = new Set<SendingBlockReason>(sendingState.reasons)

  let dbFlag: AdminKillSwitchSummary["dbFlag"]
  let postalAddressStatus: AdminKillSwitchSummary["postalAddressStatus"]
  let senderIdentityStatus: AdminKillSwitchSummary["senderIdentityStatus"]

  if (settingsReadError || reasonSet.has("settings_read_error")) {
    dbFlag = "error"
    postalAddressStatus = "error"
    senderIdentityStatus = "error"
  } else if (!settings || reasonSet.has("settings_row_missing")) {
    dbFlag = "missing"
    postalAddressStatus = "missing"
    senderIdentityStatus = "missing"
  } else {
    dbFlag = settings.sendingEnabled === true ? "enabled" : "disabled"
    postalAddressStatus = reasonSet.has("postal_address_missing")
      ? "missing"
      : "configured"
    senderIdentityStatus =
      reasonSet.has("sender_name_missing") ||
      reasonSet.has("sender_address_missing")
        ? "incomplete"
        : "configured"
  }

  const effectiveDailyCap = settings
    ? Math.min(Math.max(0, Math.floor(settings.dailySendCap)), planDailyCap)
    : planDailyCap

  return {
    sendingAllowed: sendingState.enabled,
    reasons: [...sendingState.reasons],
    reasonMessages: sendingState.reasons.map(
      reason => SENDING_BLOCK_REASON_MESSAGES[reason]
    ),
    dbFlag,
    envFlag: envEnabled ? "enabled" : "disabled",
    postalAddressStatus,
    postalAddressDisplay: settings?.postalAddress?.trim() || null,
    senderIdentityStatus,
    senderName: settings?.senderName?.trim() || null,
    senderAddress: settings?.senderAddress?.trim() || null,
    dryRunIssuesRemaining: settings ? settings.dryRunIssuesRemaining : null,
    dryRunTargetTotal: DRY_RUN_TARGET_TOTAL,
    dailySendCap: settings ? settings.dailySendCap : null,
    effectiveDailyCap,
    monthlySendCap,
    planWarningThreshold,
    canaryPercent: settings ? settings.canaryPercent : null,
    canaryMin: settings ? settings.canaryMin : null,
    canaryMax: settings ? settings.canaryMax : null,
    canaryWaitMinutes: settings ? settings.canaryWaitMinutes : null,
    bouncePausePct: settings ? String(settings.bouncePausePct) : null,
    complaintPausePct: settings ? String(settings.complaintPausePct) : null,
    complaintStopPct: settings ? String(settings.complaintStopPct) : null,
    maxAlertsPerSubscriberPerDay: settings
      ? settings.maxAlertsPerSubscriberPerDay
      : null
  }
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

function buildItemView(row: AdminIssueItemRow): AdminIssueItemView {
  const { item, position } = row
  const seriesSlug = stripKeyPrefix(item.seriesKey, "series")
  const circuitSlug = stripKeyPrefix(item.circuitKey, "circuit")

  const seriesLabel = seriesSlug
    ? ((SERIES_LABELS as Record<string, string>)[seriesSlug] ??
      humanizeSlug(seriesSlug))
    : null
  const circuitLabel = circuitSlug ? humanizeSlug(circuitSlug) : null
  const changeTypeLabel =
    (CHANGE_TYPE_LABELS as Record<string, string>)[item.changeType] ??
    humanizeSlug(item.changeType)

  let factSummary: string | null = null
  if (item.factKey || item.factValue !== null) {
    const keyPart = item.factKey ? `${item.factKey}: ` : ""
    factSummary = `${keyPart}${stringifyCompactValue(item.factValue)}`
  }

  return {
    id: item.id,
    position,
    changeType: item.changeType,
    changeTypeLabel,
    seriesKey: item.seriesKey,
    seriesLabel,
    circuitKey: item.circuitKey,
    circuitLabel,
    raceKey: item.raceKey,
    headline: item.headline?.trim() || "(Untitled item)",
    body: item.body?.trim() || null,
    factKey: item.factKey,
    factSummary,
    pagePath: extractSafeInternalPath(item.pagePath),
    officialSourceUrl: extractSafeHttpUrl(item.officialSourceUrl),
    secondarySourceUrl: extractSafeHttpUrl(item.secondarySourceUrl),
    sourceCheckedAt: toIsoString(item.sourceCheckedAt),
    confidence: item.confidence,
    status: item.status,
    holdReason: item.holdReason?.trim() || null
  }
}

function buildGateResultViews(
  issueId: string,
  dbRows: readonly SelectNlGateResult[],
  dryRunReport: AdminDryRunReportView | null,
  itemHeadlinesById: ReadonlyMap<string, string>
): {
  latest: AdminGateResultView[]
  totalRuns: number
} {
  if (dbRows.length > 0) {
    const sorted = [...dbRows].sort((a, b) => {
      const timeA = a.runAt instanceof Date ? a.runAt.getTime() : 0
      const timeB = b.runAt instanceof Date ? b.runAt.getTime() : 0
      if (timeB !== timeA) return timeB - timeA
      const createdA = a.createdAt instanceof Date ? a.createdAt.getTime() : 0
      const createdB = b.createdAt instanceof Date ? b.createdAt.getTime() : 0
      if (createdB !== createdA) return createdB - createdA
      return a.id.localeCompare(b.id)
    })

    const latestByKey = new Map<
      string,
      { row: SelectNlGateResult; count: number }
    >()
    for (const row of sorted) {
      const key = `${row.gate}::${row.itemId ?? "__issue__"}`
      const existing = latestByKey.get(key)
      if (existing) {
        existing.count += 1
      } else {
        latestByKey.set(key, { row, count: 1 })
      }
    }

    const latest = [...latestByKey.values()]
      .map(({ row, count }): AdminGateResultView => {
        const detail = isRecord(row.detail) ? row.detail : {}
        return {
          id: row.id,
          issueId: row.issueId,
          itemId: row.itemId,
          itemHeadline: row.itemId
            ? (itemHeadlinesById.get(row.itemId) ?? null)
            : null,
          gate: row.gate,
          gateLabel: formatGateLabel(row.gate),
          passed: row.passed,
          detail,
          detailLines: formatGateDetailLines(row.gate, detail),
          runAt: toIsoString(row.runAt),
          source: "gate_results_table",
          priorRunCount: Math.max(0, count - 1)
        }
      })
      .sort((a, b) => {
        const orderDiff = gateSortOrder(a.gate) - gateSortOrder(b.gate)
        if (orderDiff !== 0) return orderDiff
        const aScope = a.itemId ?? ""
        const bScope = b.itemId ?? ""
        return aScope.localeCompare(bScope)
      })

    return { latest, totalRuns: dbRows.length }
  }

  if (dryRunReport && dryRunReport.gateReport.length > 0) {
    const latest = dryRunReport.gateReport
      .map((record, index): AdminGateResultView => {
        const detail = isRecord(record.detail) ? record.detail : {}
        return {
          id: `dry-run-${issueId}-${record.gate}-${record.itemId ?? "issue"}-${index}`,
          issueId,
          itemId: record.itemId,
          itemHeadline: record.itemId
            ? (itemHeadlinesById.get(record.itemId) ?? null)
            : null,
          gate: record.gate,
          gateLabel: formatGateLabel(record.gate),
          passed: record.passed,
          detail,
          detailLines: formatGateDetailLines(record.gate, detail),
          runAt: dryRunReport.renderedAt,
          source: "dry_run_report",
          priorRunCount: 0
        }
      })
      .sort((a, b) => {
        const orderDiff = gateSortOrder(a.gate) - gateSortOrder(b.gate)
        if (orderDiff !== 0) return orderDiff
        const aScope = a.itemId ?? ""
        const bScope = b.itemId ?? ""
        return aScope.localeCompare(bScope)
      })

    return { latest, totalRuns: latest.length }
  }

  return { latest: [], totalRuns: 0 }
}

function collectHeldReasons(
  issue: SelectNlIssue,
  items: readonly AdminIssueItemView[],
  gateResults: readonly AdminGateResultView[]
): string[] {
  const reasons: string[] = []
  const seen = new Set<string>()
  const push = (value: string | null | undefined) => {
    const trimmed = value?.trim()
    if (!trimmed || seen.has(trimmed)) return
    seen.add(trimmed)
    reasons.push(trimmed)
  }

  push(issue.holdReason)

  for (const item of items) {
    if (item.holdReason) {
      push(`${item.headline}: ${item.holdReason}`)
    }
  }

  if (
    issue.status === "held" ||
    issue.status === "paused" ||
    issue.status === "aborted"
  ) {
    for (const gate of gateResults) {
      if (gate.passed) continue
      const summary = gate.detailLines[0] ?? `${gate.gateLabel} did not pass`
      push(`${gate.gateLabel} — ${summary}`)
    }
  }

  return reasons
}

export function projectedIssueRecipients(
  issue: Pick<AdminIssueSummary, "sendCounts" | "dryRunReport">
): number {
  if (issue.sendCounts.total > 0) {
    return Math.max(
      0,
      issue.sendCounts.total -
        issue.sendCounts.skipped -
        issue.sendCounts.suppressed
    )
  }
  return issue.dryRunReport?.recipientSummary?.eligibleSubscribers ?? 0
}

function buildPlanCapSummary(
  subscribers: AdminSubscriberCounts,
  issues: readonly AdminIssueSummary[],
  effectiveDailyCap: number,
  monthlyCap: number,
  warningThreshold: number
): AdminPlanCapSummary {
  const latestIssue = issues[0] ?? null
  const latestIssueSize = latestIssue
    ? projectedIssueRecipients(latestIssue)
    : 0
  const projectedIssueSize = Math.max(subscribers.active, latestIssueSize)
  const projectedIssueKey =
    latestIssue && latestIssueSize > 0 ? latestIssue.issueKey : null

  const warnings: AdminPlanCapWarning[] = []
  if (subscribers.active >= warningThreshold) {
    warnings.push({
      code: "subscriber_count_near_cap",
      threshold: warningThreshold,
      dailyCap: effectiveDailyCap,
      monthlyCap,
      activeSubscribers: subscribers.active,
      message: `Active subscribers (${subscribers.active.toLocaleString("en-US")}) reached the ${warningThreshold.toLocaleString("en-US")}-subscriber warning threshold for the Resend free plan (${effectiveDailyCap.toLocaleString("en-US")}/UTC day, ${monthlyCap.toLocaleString("en-US")}/month).`
    })
  }
  if (projectedIssueSize > warningThreshold) {
    warnings.push({
      code: "projected_issue_size_near_cap",
      threshold: warningThreshold,
      dailyCap: effectiveDailyCap,
      monthlyCap,
      projectedIssueSize,
      issueKey: projectedIssueKey,
      message: `Projected issue size (${projectedIssueSize.toLocaleString("en-US")} recipients${projectedIssueKey ? ` on ${projectedIssueKey}` : ""}) exceeds ${warningThreshold.toLocaleString("en-US")} on the Resend free plan (${effectiveDailyCap.toLocaleString("en-US")}/UTC day, ${monthlyCap.toLocaleString("en-US")}/month); excess recipients queue and resume the next UTC day.`
    })
  }

  return {
    dailyCap: effectiveDailyCap,
    monthlyCap,
    warningThreshold,
    activeSubscribers: subscribers.active,
    projectedIssueSize,
    projectedIssueKey,
    warnings
  }
}

export function buildAdminNewsletterOverview(
  input: AdminNewsletterRawInput
): AdminNewsletterOverview {
  const planDailyCap =
    input.planDailyCap !== undefined && Number.isFinite(input.planDailyCap)
      ? Math.max(0, Math.floor(input.planDailyCap))
      : ADMIN_PLAN_DAILY_CAP
  const monthlySendCap =
    input.monthlySendCap !== undefined && Number.isFinite(input.monthlySendCap)
      ? Math.max(0, Math.floor(input.monthlySendCap))
      : ADMIN_PLAN_MONTHLY_CAP
  const planWarningThreshold =
    input.planWarningThreshold !== undefined &&
    Number.isFinite(input.planWarningThreshold)
      ? Math.max(0, Math.floor(input.planWarningThreshold))
      : ADMIN_PLAN_WARNING_THRESHOLD

  const killSwitch = buildKillSwitchSummaryFromState(
    input.settings,
    input.sendingState,
    input.env,
    input.settingsReadError === true,
    planDailyCap,
    monthlySendCap,
    planWarningThreshold
  )

  const itemsByIssue = new Map<string, AdminIssueItemRow[]>()
  for (const row of input.issueItems) {
    const list = itemsByIssue.get(row.issueId)
    if (list) list.push(row)
    else itemsByIssue.set(row.issueId, [row])
  }

  const gatesByIssue = new Map<string, SelectNlGateResult[]>()
  for (const row of input.gateResults) {
    const list = gatesByIssue.get(row.issueId)
    if (list) list.push(row)
    else gatesByIssue.set(row.issueId, [row])
  }

  const sendCountsByIssue = new Map<string, AdminSendCounts>()
  for (const row of input.sendCounts) {
    const count = Math.max(0, Number(row.count) || 0)
    const bucket = sendCountsByIssue.get(row.issueId) ?? emptySendCounts()
    bucket.total += count
    bucket[row.status] += count
    if (row.slice === "canary") bucket.canaryTotal += count
    else bucket.mainTotal += count
    if (COUNTED_SENT_SET.has(row.status)) bucket.countedSent += count
    sendCountsByIssue.set(row.issueId, bucket)
  }

  const subscribers = emptySubscriberCounts()
  for (const row of input.subscriberCounts) {
    const count = Math.max(0, Number(row.count) || 0)
    subscribers[row.status] += count
    subscribers.total += count
  }

  const issues = input.issues.map((issue): AdminIssueSummary => {
    const rawItems = [...(itemsByIssue.get(issue.id) ?? [])].sort((a, b) => {
      if (a.position !== b.position) return a.position - b.position
      return a.item.id.localeCompare(b.item.id)
    })
    const items = rawItems.map(buildItemView)
    const itemHeadlinesById = new Map<string, string>(
      items.map(item => [item.id, item.headline])
    )
    const dryRunReport = parseDryRunReport(issue.dryRunReport)
    const { latest: gateResults, totalRuns: totalGateRuns } =
      buildGateResultViews(
        issue.id,
        gatesByIssue.get(issue.id) ?? [],
        dryRunReport,
        itemHeadlinesById
      )

    const gatePassCount = gateResults.filter(gate => gate.passed).length
    const gateFailCount = gateResults.length - gatePassCount
    const heldReasons = collectHeldReasons(issue, items, gateResults)

    return {
      id: issue.id,
      kind: issue.kind,
      issueKey: issue.issueKey,
      status: issue.status,
      scheduledFor: toIsoString(issue.scheduledFor),
      sentAt: toIsoString(issue.sentAt),
      resumeAfter: toIsoString(issue.resumeAfter),
      holdReason: issue.holdReason?.trim() || null,
      heldReasons,
      itemCount:
        items.length > 0 ? items.length : (dryRunReport?.itemCount ?? 0),
      items,
      sendCounts: sendCountsByIssue.get(issue.id) ?? emptySendCounts(),
      gateResults,
      gatePassCount,
      gateFailCount,
      totalGateRuns,
      dryRunReport,
      createdAt: toIsoString(issue.createdAt) ?? "",
      updatedAt: toIsoString(issue.updatedAt) ?? ""
    }
  })

  const planCap = buildPlanCapSummary(
    subscribers,
    issues,
    killSwitch.effectiveDailyCap,
    killSwitch.monthlySendCap,
    killSwitch.planWarningThreshold
  )

  return {
    killSwitch,
    planCap,
    issues,
    subscribers,
    loadError: input.loadError ?? null
  }
}

export function selectAdminIssue(
  issues: readonly AdminIssueSummary[],
  requestedIssueId: string | string[] | null | undefined
): AdminIssueSummary | null {
  if (issues.length === 0) return null
  const raw = Array.isArray(requestedIssueId)
    ? requestedIssueId[0]
    : requestedIssueId
  const trimmed = raw?.trim()
  if (trimmed) {
    const matched = issues.find(
      issue => issue.id === trimmed || issue.issueKey === trimmed
    )
    if (matched) return matched
  }
  return issues[0]
}
