/*
<ai_context>
Server-side wiring for the weekly newsletter cron job. The runWeeklyIssue
orchestrator (run-weekly-issue.ts) is deliberately free of database and network
imports; this module supplies the Drizzle store, the Resend batch transport, a
recipient-links builder that issues real single-purpose tokens, and the race
reader used by gate 5.

Sending stays fail-closed end to end: the orchestrator only calls the transport
after every send gate passes, and gate 8 (kill switch) fails while
nl_settings.sending_enabled is false or NEWSLETTER_SENDING_ENABLED is not
"true". During the dry-run ladder (dry_run_issues_remaining > 0) the transport
is never called.
</ai_context>
*/

import "server-only"

import { and, asc, eq, inArray, isNull, sql } from "drizzle-orm"
import { db } from "@/db/db"
import { racesTable } from "@/db/schema"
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
import {
  buildListUnsubscribeHeaders,
  buildUnsubscribePageUrl,
  resolveNewsletterSiteOrigin
} from "./list-unsubscribe"
import type { RaceRow } from "./gates/g5-database-match"
import type { FetchLike } from "./gates/types"
import {
  type BuildRecipientLinks,
  type RunWeeklyIssueResult,
  type RunWeeklyIssueStore,
  runWeeklyIssue
} from "./run-weekly-issue"
import { defaultResendBatchClient } from "./send-issue"
import type { CandidateSubscriber } from "./digest-model"
import { drizzleTokenStore, issueToken } from "./tokens"
import { buildPreferencesUrl } from "./urls"
import type { EnvRecord } from "./settings"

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

export interface RunWeeklyIssueJobOptions {
  env?: EnvRecord
  now?: () => Date
  sendDate?: Date
  fetch?: FetchLike
}

/**
 * Run the weekly newsletter issue against the real database, with the Resend
 * batch transport, a real recipient-links builder and the race reader for
 * gate 5. This is the entry point the cron route calls. Sending stays behind
 * the orchestrator's gate 8 kill switch, so with sending disabled this only
 * builds and stores dry runs (never calls the transport).
 */
export async function runWeeklyIssueJob(
  options: RunWeeklyIssueJobOptions = {}
): Promise<RunWeeklyIssueResult> {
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

  return runWeeklyIssue({
    store: drizzleRunWeeklyIssueStore,
    fetch: fetchFn,
    now,
    sendDate: options.sendDate,
    env,
    origin,
    transport: defaultResendBatchClient,
    buildRecipientLinks,
    getRaceBySlug
  })
}
