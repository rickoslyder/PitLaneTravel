/*
<ai_context>
Server-side wiring for the weekly newsletter cron job and canary resumption.
The runWeeklyIssue orchestrator (run-weekly-issue.ts) is deliberately free of
database and network imports; this module supplies the Drizzle store, the
Resend batch transport, a recipient-links builder that issues real
single-purpose tokens, and the race, ticket, and grandstand readers used by
gate 5.

Sending stays fail-closed end to end: the orchestrator only calls the transport
after every send gate passes, and gate 8 (kill switch) fails while
nl_settings.sending_enabled is false or NEWSLETTER_SENDING_ENABLED is not
"true". During the dry-run ladder (dry_run_issues_remaining > 0) the transport
is never called.
</ai_context>
*/

import "server-only"

import {
  and,
  asc,
  eq,
  gte,
  inArray,
  isNotNull,
  isNull,
  lte,
  or,
  sql
} from "drizzle-orm"
import { db } from "@/db/db"
import { circuitsTable, grandstandsTable, racesTable } from "@/db/schema"
import {
  nlGateResultsTable,
  nlIssueItemsTable,
  nlIssuesTable,
  nlItemsTable,
  nlPreferencesTable,
  nlSendsTable,
  nlSettingsTable,
  nlSubscribersTable,
  nlSuppressionsTable,
  type SelectNlIssue,
  type SelectNlSend,
  type SelectNlSetting
} from "@/db/schema/newsletter-schema"
import { slugify } from "@/lib/series"
import { resolveTicketState } from "./collect-items"
import { COUNTED_SENT_STATUSES, type CandidateSubscriber } from "./digest-model"
import type { GrandstandRow, RaceRow } from "./gates/g5-database-match"
import type { FetchLike } from "./gates/types"
import {
  buildListUnsubscribeHeaders,
  buildUnsubscribePageUrl,
  resolveNewsletterSiteOrigin
} from "./list-unsubscribe"
import {
  buildWeeklyIssueKey,
  resumeDueCanaryIssues,
  runWeeklyIssue,
  type BuildRecipientLinks,
  type ResumeDueCanaryIssuesResult,
  type RunWeeklyIssueResult,
  type RunWeeklyIssueStore
} from "./run-weekly-issue"
import { defaultResendBatchClient } from "./send-issue"
import type { EnvRecord } from "./settings"
import { drizzleTokenStore, issueToken } from "./tokens"
import { buildPreferencesUrl } from "./urls"

const DB_CHUNK_SIZE = 500

type DrizzleExecutor = Pick<
  typeof db,
  "select" | "insert" | "update" | "delete" | "execute" | "transaction"
>

function createDrizzleRunWeeklyIssueStore(
  executor: DrizzleExecutor
): RunWeeklyIssueStore {
  const store: RunWeeklyIssueStore = {
    async readSettings() {
      const [row] = await executor
        .select()
        .from(nlSettingsTable)
        .where(eq(nlSettingsTable.id, 1))
        .limit(1)
      return row ?? null
    },

    async getIssue(issueId) {
      const [row] = await executor
        .select()
        .from(nlIssuesTable)
        .where(eq(nlIssuesTable.id, issueId))
        .limit(1)
      return row ?? null
    },

    async findIssueByKey(issueKey) {
      const [row] = await executor
        .select()
        .from(nlIssuesTable)
        .where(eq(nlIssuesTable.issueKey, issueKey))
        .limit(1)
      return row ?? null
    },

    async listDueCanaryWaitIssues(now) {
      return executor
        .select()
        .from(nlIssuesTable)
        .where(
          or(
            and(
              eq(nlIssuesTable.status, "canary_wait"),
              isNotNull(nlIssuesTable.resumeAfter),
              lte(nlIssuesTable.resumeAfter, now)
            ),
            and(
              inArray(nlIssuesTable.status, ["sending", "canary_sending"]),
              sql`EXISTS (
                SELECT 1 FROM ${nlSendsTable}
                WHERE ${nlSendsTable.issueId} = ${nlIssuesTable.id}
                  AND ${nlSendsTable.status} = 'queued'
              )`
            )
          )
        )
        .orderBy(
          asc(nlIssuesTable.resumeAfter),
          asc(nlIssuesTable.createdAt),
          asc(nlIssuesTable.id)
        )
    },

    async claimCanaryWaitIssue(issueId, now) {
      const claimed = await executor
        .update(nlIssuesTable)
        .set({ status: "sending", updatedAt: now })
        .where(
          and(
            eq(nlIssuesTable.id, issueId),
            eq(nlIssuesTable.status, "canary_wait"),
            isNotNull(nlIssuesTable.resumeAfter),
            lte(nlIssuesTable.resumeAfter, now)
          )
        )
        .returning({ id: nlIssuesTable.id })
      return claimed.length > 0
    },

    async createIssue(input) {
      const [inserted] = await executor
        .insert(nlIssuesTable)
        .values({
          kind: input.kind,
          issueKey: input.issueKey,
          scheduledFor: input.scheduledFor
        })
        .returning()
      if (!inserted) {
        throw new Error("Failed to create newsletter issue")
      }
      return inserted
    },

    async listVerifiedItems() {
      return executor
        .select()
        .from(nlItemsTable)
        .where(eq(nlItemsTable.status, "verified"))
        .orderBy(asc(nlItemsTable.createdAt), asc(nlItemsTable.id))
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

    async linkIssueItems(issueId, itemIds) {
      const uniqueIds = [...new Set(itemIds)]
      if (uniqueIds.length === 0) return
      await executor
        .insert(nlIssueItemsTable)
        .values(
          uniqueIds.map((itemId, index) => ({
            issueId,
            itemId,
            position: index + 1
          }))
        )
        .onConflictDoNothing({
          target: [nlIssueItemsTable.issueId, nlIssueItemsTable.itemId]
        })
    },

    async markItemsPublished(itemIds, now) {
      const uniqueIds = [...new Set(itemIds)]
      if (uniqueIds.length === 0) return
      for (let i = 0; i < uniqueIds.length; i += DB_CHUNK_SIZE) {
        const chunk = uniqueIds.slice(i, i + DB_CHUNK_SIZE)
        await executor
          .update(nlItemsTable)
          .set({ status: "published", updatedAt: now })
          .where(
            and(
              inArray(nlItemsTable.id, chunk),
              eq(nlItemsTable.status, "verified")
            )
          )
      }
    },

    async updateIssue(issueId, patch) {
      const values: Partial<SelectNlIssue> = {}
      if (patch.status !== undefined) values.status = patch.status
      if (patch.holdReason !== undefined) values.holdReason = patch.holdReason
      if (patch.dryRunReport !== undefined) {
        values.dryRunReport = patch.dryRunReport
      }
      if (patch.resumeAfter !== undefined) {
        values.resumeAfter = patch.resumeAfter
      }
      if (patch.sentAt !== undefined) values.sentAt = patch.sentAt
      if (Object.keys(values).length === 0) return
      await executor
        .update(nlIssuesTable)
        .set(values)
        .where(eq(nlIssuesTable.id, issueId))
    },

    async updateSettings(patch) {
      const values: Partial<SelectNlSetting> = {}
      if (patch.dryRunIssuesRemaining !== undefined) {
        values.dryRunIssuesRemaining = patch.dryRunIssuesRemaining
      }
      if (patch.sendingEnabled !== undefined) {
        values.sendingEnabled = patch.sendingEnabled
      }
      if (Object.keys(values).length === 0) return
      await executor.update(nlSettingsTable).set(values)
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
      const ids = subscribers.map(subscriber => subscriber.id)
      for (let i = 0; i < ids.length; i += DB_CHUNK_SIZE) {
        const chunk = ids.slice(i, i + DB_CHUNK_SIZE)
        const prefRows = await executor
          .select({
            subscriberId: nlPreferencesTable.subscriberId,
            topicKey: nlPreferencesTable.topicKey
          })
          .from(nlPreferencesTable)
          .where(inArray(nlPreferencesTable.subscriberId, chunk))
        for (const row of prefRows) {
          const list = prefsBySubscriber.get(row.subscriberId)
          if (list) {
            list.push(row.topicKey)
          } else {
            prefsBySubscriber.set(row.subscriberId, [row.topicKey])
          }
        }
      }

      const candidates: CandidateSubscriber[] = subscribers.map(subscriber => ({
        subscriber,
        topicKeys: (prefsBySubscriber.get(subscriber.id) ?? []).sort()
      }))
      return candidates
    },

    async listSendsForIssue(issueId) {
      return executor
        .select()
        .from(nlSendsTable)
        .where(eq(nlSendsTable.issueId, issueId))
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

    async insertSendsIfAbsent(rows) {
      if (rows.length === 0) return []
      const inserted: SelectNlSend[] = []
      for (let i = 0; i < rows.length; i += DB_CHUNK_SIZE) {
        const chunk = rows.slice(i, i + DB_CHUNK_SIZE)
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
      await executor.transaction(async tx => {
        for (const update of updates) {
          await tx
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
      })
    },

    async markSendsSent(updates) {
      if (updates.length === 0) return
      await executor.transaction(async tx => {
        for (const update of updates) {
          await tx
            .update(nlSendsTable)
            .set({
              status: "sent",
              resendEmailId: update.resendEmailId,
              sentAt: update.sentAt,
              updatedAt: update.sentAt
            })
            .where(eq(nlSendsTable.id, update.sendId))
        }
      })
    },

    async writeGateResult(record) {
      if (!record.issueId) return
      await executor.insert(nlGateResultsTable).values({
        issueId: record.issueId,
        itemId: record.itemId,
        gate: record.gate,
        passed: record.passed,
        detail: record.detail
      })
    }
  }

  return store
}

export const drizzleRunWeeklyIssueStore: RunWeeklyIssueStore =
  createDrizzleRunWeeklyIssueStore(db)

async function getRaceBySlug(slug: string): Promise<RaceRow | null> {
  const [row] = await db
    .select({
      slug: racesTable.slug,
      status: racesTable.status,
      date: racesTable.date,
      weekendStart: racesTable.weekendStart,
      weekendEnd: racesTable.weekendEnd,
      round: racesTable.round,
      cancellationReason: racesTable.cancellationReason
    })
    .from(racesTable)
    .where(eq(racesTable.slug, slug))
    .limit(1)
  return row ?? null
}

async function getGrandstandsByCircuitSlug(
  circuitSlug: string
): Promise<GrandstandRow[] | null> {
  const circuits = await db
    .select({ id: circuitsTable.id, name: circuitsTable.name })
    .from(circuitsTable)
  const circuit = circuits.find(row => slugify(row.name) === circuitSlug)
  if (!circuit) return null

  return db
    .select({ name: grandstandsTable.name, slug: grandstandsTable.slug })
    .from(grandstandsTable)
    .where(eq(grandstandsTable.circuitId, circuit.id))
    .orderBy(asc(grandstandsTable.slug))
}

function buildDbJobDeps(options: RunWeeklyIssueJobOptions) {
  const env = options.env ?? process.env
  const now = options.now ?? (() => new Date())
  const fetchFn: FetchLike =
    options.fetch ?? ((input, init) => fetch(input, init))
  const origin = resolveNewsletterSiteOrigin({ env })

  const buildRecipientLinks: BuildRecipientLinks = async subscriber => {
    const [preferencesToken, unsubscribeToken] = await Promise.all([
      issueToken(subscriber.id, "preferences", {
        now: now(),
        env,
        store: drizzleTokenStore
      }),
      issueToken(subscriber.id, "unsubscribe", {
        now: now(),
        env,
        store: drizzleTokenStore
      })
    ])
    return {
      preferencesUrl: buildPreferencesUrl(preferencesToken.token, origin),
      unsubscribeUrl: buildUnsubscribePageUrl(unsubscribeToken.token, {
        siteOrigin: origin
      }),
      listUnsubscribeHeaders: buildListUnsubscribeHeaders(
        unsubscribeToken.token,
        { siteOrigin: origin }
      )
    }
  }

  return {
    store: drizzleRunWeeklyIssueStore,
    fetch: fetchFn,
    now,
    sendDate: options.sendDate,
    env,
    origin,
    transport: defaultResendBatchClient,
    buildRecipientLinks,
    getRaceBySlug,
    getTicketStateBySlug: resolveTicketState,
    getGrandstandsByCircuitSlug
  }
}

export interface RunWeeklyIssueJobOptions {
  env?: EnvRecord
  now?: () => Date
  sendDate?: Date
  fetch?: FetchLike
}

export interface RunWeeklyIssueJobResult extends RunWeeklyIssueResult {
  resumedCanaries: RunWeeklyIssueResult[]
}

/**
 * Resume any issues waiting in `canary_wait` whose `resume_after` has passed.
 * Refuses to do anything while sending is disabled.
 */
export async function resumeDueCanaryIssuesJob(
  options: RunWeeklyIssueJobOptions = {}
): Promise<ResumeDueCanaryIssuesResult> {
  return resumeDueCanaryIssues(buildDbJobDeps(options))
}

/**
 * Run the weekly newsletter issue against the real database. First resumes any
 * due `canary_wait` issues (when sending is enabled), then runs today's weekly
 * issue if it was not already resumed. Sending stays fail-closed behind gate 8.
 */
export async function runWeeklyIssueJob(
  options: RunWeeklyIssueJobOptions = {}
): Promise<RunWeeklyIssueJobResult> {
  const deps = buildDbJobDeps(options)
  const resumeResult = await resumeDueCanaryIssues(deps)

  if (resumeResult.skippedReason === "settings_missing") {
    return {
      issueId: null,
      status: "settings_missing",
      resumedCanaries: []
    }
  }

  const sendDate = deps.sendDate ?? deps.now()
  const todayIssueKey = buildWeeklyIssueKey(sendDate)
  const existingToday = await deps.store.findIssueByKey(todayIssueKey)
  const resumedToday = existingToday
    ? resumeResult.resumed.find(entry => entry.issueId === existingToday.id)
    : undefined

  if (resumedToday) {
    return {
      ...resumedToday,
      resumedCanaries: resumeResult.resumed
    }
  }

  const weekly = await runWeeklyIssue(deps)
  return {
    ...weekly,
    resumedCanaries: resumeResult.resumed
  }
}
