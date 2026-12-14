/*
<ai_context>
Daily newsletter maintenance (cron): expire unconfirmed pending signups,
send one confirmation reminder, and keep nl_suppressions in step with local
subscriber state.

- Expiry: pending subscribers older than PENDING_EXPIRY_DAYS are deleted.
  Deleting the subscriber row cascades to its tokens, preferences, consents and
  sends, so nothing identifying survives (the plan's retention rule). This runs
  regardless of the sending kill switch.
- Reminder: a pending subscriber who is at least CONFIRM_REMINDER_AFTER_DAYS old
  and still holds their ORIGINAL confirm token gets one confirmation reminder,
  sent through the existing confirmation seam. Sending the reminder rotates the
  confirm token (rotateTokens), so a re-run of this job does not remind the same
  subscriber again. Reminders are transactional and gated only on
  NEWSLETTER_SIGNUP_ENABLED === "true" (not the bulk sending kill switch).
- Suppression sync: bounced and complained subscribers are mirrored into
  nl_suppressions (reason "hard bounce" / "complaint") when missing. This is a
  local, idempotent reconciliation with no Resend call.
</ai_context>
*/

import "server-only"

import { and, asc, eq, gte, inArray, isNull, lt } from "drizzle-orm"
import { db } from "@/db/db"
import {
  nlSubscribersTable,
  nlSuppressionsTable,
  nlTokensTable,
  type SelectNlSubscriber
} from "@/db/schema/newsletter-schema"
import {
  resendConfirmationEmailSender,
  type ConfirmationEmailSender
} from "./confirmation-email"
import { isNewsletterSignupEnabled, type EnvRecord } from "./settings"
import { rotateTokens } from "./tokens"

export const PENDING_EXPIRY_DAYS = 30
export const CONFIRM_REMINDER_AFTER_DAYS = 3
export const CONFIRM_ORIGIN_TOLERANCE_MS = 5 * 60 * 1000

const MS_PER_DAY = 24 * 60 * 60 * 1000

const BOUNCE_REASON = "hard bounce"
const COMPLAINT_REASON = "complaint"

export interface ReminderCandidateRow {
  subscriber: SelectNlSubscriber
  confirmTokenCreatedAt: Date | null
}

export interface MaintenanceStore {
  expirePendingSubscribers(cutoff: Date): Promise<number>
  listReminderCandidates(opts: {
    minCreatedAt: Date
    maxCreatedAt: Date
  }): Promise<ReminderCandidateRow[]>
  rotateConfirmToken(
    subscriberId: string,
    now: Date,
    env: EnvRecord
  ): Promise<string>
  syncSuppressions(): Promise<number>
}

export interface MaintenanceOptions {
  now?: Date
  env?: EnvRecord
  store?: MaintenanceStore
  confirmationEmailSender?: ConfirmationEmailSender
  warn?: (event: string, metadata: Record<string, string>) => void
}

export interface MaintenanceResult {
  expired: number
  remindersSent: number
  remindersEligible: number
  suppressionsSynced: number
}

export const drizzleMaintenanceStore: MaintenanceStore = {
  async expirePendingSubscribers(cutoff) {
    const deleted = await db
      .delete(nlSubscribersTable)
      .where(
        and(
          eq(nlSubscribersTable.status, "pending"),
          lt(nlSubscribersTable.createdAt, cutoff)
        )
      )
      .returning({ id: nlSubscribersTable.id })
    return deleted.length
  },

  async listReminderCandidates({ minCreatedAt, maxCreatedAt }) {
    const subscribers = await db
      .select()
      .from(nlSubscribersTable)
      .where(
        and(
          eq(nlSubscribersTable.status, "pending"),
          gte(nlSubscribersTable.createdAt, minCreatedAt),
          lt(nlSubscribersTable.createdAt, maxCreatedAt)
        )
      )
      .orderBy(asc(nlSubscribersTable.createdAt))

    if (subscribers.length === 0) return []

    const tokenRows = await db
      .select({
        subscriberId: nlTokensTable.subscriberId,
        createdAt: nlTokensTable.createdAt
      })
      .from(nlTokensTable)
      .where(
        and(
          inArray(
            nlTokensTable.subscriberId,
            subscribers.map(subscriber => subscriber.id)
          ),
          eq(nlTokensTable.purpose, "confirm"),
          isNull(nlTokensTable.usedAt)
        )
      )

    const confirmTokenCreatedAt = new Map<string, Date>()
    for (const row of tokenRows) {
      if (!confirmTokenCreatedAt.has(row.subscriberId)) {
        confirmTokenCreatedAt.set(row.subscriberId, row.createdAt)
      }
    }

    return subscribers.map(subscriber => ({
      subscriber,
      confirmTokenCreatedAt: confirmTokenCreatedAt.get(subscriber.id) ?? null
    }))
  },

  async rotateConfirmToken(subscriberId, now, env) {
    const issued = await rotateTokens(subscriberId, "confirm", { now, env })
    return issued.token
  },

  async syncSuppressions() {
    const rows = await db
      .select({
        email: nlSubscribersTable.email,
        status: nlSubscribersTable.status
      })
      .from(nlSubscribersTable)
      .where(inArray(nlSubscribersTable.status, ["bounced", "complained"]))

    const reasonByEmail = new Map<string, string>()
    for (const row of rows) {
      reasonByEmail.set(
        row.email.trim().toLowerCase(),
        row.status === "bounced" ? BOUNCE_REASON : COMPLAINT_REASON
      )
    }

    const existing = await db
      .select({ email: nlSuppressionsTable.email })
      .from(nlSuppressionsTable)
    const existingEmails = new Set(
      existing.map(row => row.email.trim().toLowerCase())
    )

    const toInsert = [...reasonByEmail.entries()]
      .filter(([email]) => !existingEmails.has(email))
      .map(([email, reason]) => ({ email, reason }))

    if (toInsert.length > 0) {
      await db
        .insert(nlSuppressionsTable)
        .values(toInsert)
        .onConflictDoNothing()
    }
    return toInsert.length
  }
}

/**
 * A reminder is due exactly once: when the pending subscriber still holds the
 * confirm token created at signup (its createdAt is within a small tolerance of
 * the subscriber's own createdAt). Sending rotates the token, so the original
 * token condition no longer holds on a later run.
 */
export function shouldSendReminder(
  candidate: ReminderCandidateRow,
  toleranceMs: number = CONFIRM_ORIGIN_TOLERANCE_MS
): boolean {
  if (candidate.subscriber.status !== "pending") return false
  if (!candidate.confirmTokenCreatedAt) return false
  return (
    candidate.confirmTokenCreatedAt.getTime() <=
    candidate.subscriber.createdAt.getTime() + toleranceMs
  )
}

export async function runNewsletterMaintenance(
  options: MaintenanceOptions = {}
): Promise<MaintenanceResult> {
  const now = options.now ?? new Date()
  const env = options.env ?? process.env
  const store = options.store ?? drizzleMaintenanceStore
  const sender =
    options.confirmationEmailSender ?? resendConfirmationEmailSender
  const warn =
    options.warn ??
    ((event, metadata) => {
      console.warn(event, metadata)
    })

  // Expiry always runs: retention cleanup is independent of the kill switch.
  const expired = await store.expirePendingSubscribers(
    new Date(now.getTime() - PENDING_EXPIRY_DAYS * MS_PER_DAY)
  )

  // Reminders are transactional mail, gated on the signup flag only.
  let remindersSent = 0
  let remindersEligible = 0
  if (isNewsletterSignupEnabled(env)) {
    const candidates = await store.listReminderCandidates({
      minCreatedAt: new Date(now.getTime() - PENDING_EXPIRY_DAYS * MS_PER_DAY),
      maxCreatedAt: new Date(
        now.getTime() - CONFIRM_REMINDER_AFTER_DAYS * MS_PER_DAY
      )
    })

    for (const candidate of candidates) {
      if (!shouldSendReminder(candidate)) continue
      remindersEligible += 1
      try {
        const rawToken = await store.rotateConfirmToken(
          candidate.subscriber.id,
          now,
          env
        )
        await sender.sendConfirmationEmail(candidate.subscriber, rawToken)
        remindersSent += 1
      } catch (error) {
        warn("newsletter_reminder_failed", {
          subscriberId: candidate.subscriber.id,
          reason: error instanceof Error ? error.message : String(error)
        })
      }
    }
  }

  // Suppression sync is local and idempotent; no Resend call.
  const suppressionsSynced = await store.syncSuppressions()

  return { expired, remindersSent, remindersEligible, suppressionsSynced }
}
