import "server-only"

import { asc, desc, eq, inArray, sql } from "drizzle-orm"
import { db } from "@/db/db"
import {
  nlGateResultsTable,
  nlIssueItemsTable,
  nlIssuesTable,
  nlItemsTable,
  nlSendsTable,
  nlSubscribersTable,
  type SelectNlGateResult,
  type SelectNlIssue,
  type SelectNlSetting
} from "@/db/schema/newsletter-schema"
import {
  buildAdminNewsletterOverview,
  type AdminIssueItemRow,
  type AdminNewsletterOverview,
  type AdminSendCountRow,
  type AdminSubscriberCountRow
} from "./admin-overview-model"
import {
  drizzleSettingsStore,
  evaluateSendingState,
  type EnvRecord,
  type SendingBlockReason,
  type SendingState
} from "./settings"

export const DEFAULT_ADMIN_ISSUE_LIMIT = 50

export interface AdminNewsletterStore {
  readSettings(): Promise<SelectNlSetting | null>
  listIssues(limit: number): Promise<SelectNlIssue[]>
  listIssueItems(issueIds: readonly string[]): Promise<AdminIssueItemRow[]>
  listGateResults(issueIds: readonly string[]): Promise<SelectNlGateResult[]>
  listSendCounts(issueIds: readonly string[]): Promise<AdminSendCountRow[]>
  listSubscriberCounts(): Promise<AdminSubscriberCountRow[]>
}

export interface LoadAdminNewsletterOptions {
  env?: EnvRecord
  store?: AdminNewsletterStore
  issueLimit?: number
}

export const drizzleAdminNewsletterStore: AdminNewsletterStore = {
  async readSettings() {
    return drizzleSettingsStore.readSettings()
  },

  async listIssues(limit) {
    return db
      .select()
      .from(nlIssuesTable)
      .orderBy(
        desc(
          sql`COALESCE(${nlIssuesTable.scheduledFor}, ${nlIssuesTable.createdAt})`
        ),
        desc(nlIssuesTable.createdAt)
      )
      .limit(limit)
  },

  async listIssueItems(issueIds) {
    if (issueIds.length === 0) return []
    const rows = await db
      .select({
        issueId: nlIssueItemsTable.issueId,
        position: nlIssueItemsTable.position,
        item: nlItemsTable
      })
      .from(nlIssueItemsTable)
      .innerJoin(nlItemsTable, eq(nlIssueItemsTable.itemId, nlItemsTable.id))
      .where(inArray(nlIssueItemsTable.issueId, [...issueIds]))
      .orderBy(asc(nlIssueItemsTable.position), asc(nlItemsTable.id))
    return rows
  },

  async listGateResults(issueIds) {
    if (issueIds.length === 0) return []
    return db
      .select()
      .from(nlGateResultsTable)
      .where(inArray(nlGateResultsTable.issueId, [...issueIds]))
      .orderBy(
        desc(nlGateResultsTable.runAt),
        desc(nlGateResultsTable.createdAt)
      )
  },

  async listSendCounts(issueIds) {
    if (issueIds.length === 0) return []
    const rows = await db
      .select({
        issueId: nlSendsTable.issueId,
        slice: nlSendsTable.slice,
        status: nlSendsTable.status,
        count: sql<number>`count(*)::int`
      })
      .from(nlSendsTable)
      .where(inArray(nlSendsTable.issueId, [...issueIds]))
      .groupBy(nlSendsTable.issueId, nlSendsTable.slice, nlSendsTable.status)
    return rows.map(row => ({
      issueId: row.issueId,
      slice: row.slice,
      status: row.status,
      count: Number(row.count ?? 0)
    }))
  },

  async listSubscriberCounts() {
    const rows = await db
      .select({
        status: nlSubscribersTable.status,
        count: sql<number>`count(*)::int`
      })
      .from(nlSubscribersTable)
      .groupBy(nlSubscribersTable.status)
    return rows.map(row => ({
      status: row.status,
      count: Number(row.count ?? 0)
    }))
  }
}

function failClosedSendingState(env: EnvRecord): SendingState {
  const reasons: SendingBlockReason[] = ["settings_read_error"]
  if (env.NEWSLETTER_SENDING_ENABLED !== "true") {
    reasons.push("env_sending_disabled")
  }
  return { enabled: false, reasons }
}

export async function loadAdminNewsletterOverview(
  options: LoadAdminNewsletterOptions = {}
): Promise<AdminNewsletterOverview> {
  const env = options.env ?? process.env
  const store = options.store ?? drizzleAdminNewsletterStore
  const issueLimit = Math.max(
    1,
    Math.min(options.issueLimit ?? DEFAULT_ADMIN_ISSUE_LIMIT, 200)
  )

  let settings: SelectNlSetting | null = null
  let settingsReadError = false
  let sendingState: SendingState

  try {
    settings = await store.readSettings()
    sendingState = evaluateSendingState(settings, env)
  } catch (error) {
    console.error(
      "[newsletter/admin] Failed to read nl_settings; failing closed:",
      error
    )
    settingsReadError = true
    sendingState = failClosedSendingState(env)
  }

  try {
    const [issues, subscriberCounts] = await Promise.all([
      store.listIssues(issueLimit),
      store.listSubscriberCounts()
    ])

    const issueIds = issues.map(issue => issue.id)
    const [issueItems, gateResults, sendCounts] =
      issueIds.length > 0
        ? await Promise.all([
            store.listIssueItems(issueIds),
            store.listGateResults(issueIds),
            store.listSendCounts(issueIds)
          ])
        : [[], [], []]

    return buildAdminNewsletterOverview({
      settings,
      settingsReadError,
      sendingState,
      env,
      issues,
      issueItems,
      gateResults,
      sendCounts,
      subscriberCounts,
      loadError: settingsReadError
        ? "Could not read newsletter settings from the database. Sending stays blocked."
        : null
    })
  } catch (error) {
    console.error(
      "[newsletter/admin] Failed to load newsletter overview:",
      error
    )
    return buildAdminNewsletterOverview({
      settings,
      settingsReadError,
      sendingState,
      env,
      issues: [],
      issueItems: [],
      gateResults: [],
      sendCounts: [],
      subscriberCounts: [],
      loadError:
        "Could not load newsletter issues from the database. Check database connectivity and migrations."
    })
  }
}
