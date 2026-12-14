import "server-only"

import crypto from "node:crypto"
import { and, eq, isNull, sql } from "drizzle-orm"
import { MissingServerEnvError } from "@/config/server-env"
import { db } from "@/db/db"
import { circuitsTable } from "@/db/schema/circuits-schema"
import {
  nlConsentsTable,
  nlPreferencesTable,
  nlSubscribersTable,
  nlSuppressionsTable,
  nlTokensTable,
  type InsertNlConsent,
  type SelectNlConsent,
  type SelectNlSubscriber,
  type SelectNlToken
} from "@/db/schema/newsletter-schema"
import { slugify } from "@/lib/series"
import { isNewsletterSignupEnabled, type EnvRecord } from "./settings"
import {
  NEWSLETTER_CONSENT_VERSION,
  hashIpAddress,
  sanitizeUserAgent
} from "./signup"
import {
  consumeToken,
  hashToken,
  hashesEqual,
  rotateTokens,
  type TokenStore
} from "./tokens"
import { resolveTopicLabels } from "./topic-keys"
import { buildPreferencesPath } from "./urls"

export const NEWSLETTER_CONFIRM_CONSENT_TEXT =
  "Confirmed subscription to PitLane Travel race updates."

export const NEWSLETTER_CONFIRM_SOURCE_URL = "/n/confirm"

const MAX_RAW_TOKEN_LENGTH = 512
const DUMMY_HASH = "0".repeat(64)
const ROTATION_LOCK_NAMESPACE = "nl_tokens_rotate"

export type ConfirmTokenInspectionStatus =
  | "ready"
  | "used"
  | "expired"
  | "unknown"
  | "unavailable"
  | "disabled"

export type NewsletterConfirmResult =
  | {
      status: "confirmed"
      preferencesUrl: string
      topicLabels: string[]
      frequencyInstant: boolean
      frequencyWeekly: boolean
    }
  | {
      status: "used" | "expired" | "unknown" | "unavailable" | "disabled"
    }

export interface ConfirmTransactionRepo {
  findSubscriberById(subscriberId: string): Promise<SelectNlSubscriber | null>
  isEmailSuppressed(normalizedEmail: string): Promise<boolean>
  activateSubscriber(
    subscriberId: string,
    confirmedAt: Date
  ): Promise<SelectNlSubscriber | null>
  insertConsent(row: InsertNlConsent): Promise<SelectNlConsent>
  listPreferenceTopicKeys(subscriberId: string): Promise<string[]>
  listCircuitNamesBySlug(): Promise<ReadonlyMap<string, string>>
  tokenStore: TokenStore
}

export interface ConfirmStore {
  findTokenByHash(tokenHash: string): Promise<SelectNlToken | null>
  findSubscriberById(subscriberId: string): Promise<SelectNlSubscriber | null>
  isEmailSuppressed(normalizedEmail: string): Promise<boolean>
  withConfirmTransaction<T>(
    fn: (repo: ConfirmTransactionRepo) => Promise<T>
  ): Promise<T>
}

export interface ConfirmInspectOptions {
  now?: Date
  env?: EnvRecord
  store?: ConfirmStore
}

export interface ConfirmExecutionOptions {
  ip?: string | null
  userAgent?: string | null
  now?: Date
  env?: EnvRecord
  store?: ConfirmStore
}

type ConfirmLogStatus =
  | "confirmed"
  | "used"
  | "expired"
  | "unknown"
  | "config_error"
  | "error"

function logConfirmEvent(status: ConfirmLogStatus, requestId: string): void {
  console.log("newsletter_confirm", { status, requestId })
}

type ConfirmAbortResult = { status: "used" | "expired" | "unknown" }

class ConfirmAbortError extends Error {
  readonly result: ConfirmAbortResult

  constructor(result: ConfirmAbortResult) {
    super(`Confirmation aborted: ${result.status}`)
    this.name = "ConfirmAbortError"
    this.result = result
  }
}

export const drizzleConfirmStore: ConfirmStore = {
  async findTokenByHash(tokenHash) {
    const [row] = await db
      .select()
      .from(nlTokensTable)
      .where(eq(nlTokensTable.tokenHash, tokenHash))
      .limit(1)
    return row ?? null
  },

  async findSubscriberById(subscriberId) {
    const [row] = await db
      .select()
      .from(nlSubscribersTable)
      .where(eq(nlSubscribersTable.id, subscriberId))
      .limit(1)
    return row ?? null
  },

  async isEmailSuppressed(normalizedEmail) {
    const [row] = await db
      .select({ id: nlSuppressionsTable.id })
      .from(nlSuppressionsTable)
      .where(eq(sql`lower(${nlSuppressionsTable.email})`, normalizedEmail))
      .limit(1)
    return Boolean(row)
  },

  async withConfirmTransaction(fn) {
    return db.transaction(async tx => {
      const txTokenStore: TokenStore = {
        async insert(row) {
          const [inserted] = await tx
            .insert(nlTokensTable)
            .values(row)
            .returning()
          if (!inserted) {
            throw new Error("Failed to insert newsletter token")
          }
          return inserted
        },

        async findByHash(tokenHash) {
          const [row] = await tx
            .select()
            .from(nlTokensTable)
            .where(eq(nlTokensTable.tokenHash, tokenHash))
            .limit(1)
          return row ?? null
        },

        async markUsedIfUnused(id, purpose, usedAt) {
          const updated = await tx
            .update(nlTokensTable)
            .set({ usedAt })
            .where(
              and(
                eq(nlTokensTable.id, id),
                eq(nlTokensTable.purpose, purpose),
                isNull(nlTokensTable.usedAt)
              )
            )
            .returning({ id: nlTokensTable.id })
          return updated.length > 0
        },

        async replaceForPurpose(subscriberId, purpose, nextRow) {
          const lockKey = `${subscriberId}:${purpose}`
          await tx.execute(
            sql`SELECT pg_advisory_xact_lock(hashtext(${ROTATION_LOCK_NAMESPACE}::text), hashtext(${lockKey}::text))`
          )
          await tx
            .delete(nlTokensTable)
            .where(
              and(
                eq(nlTokensTable.subscriberId, subscriberId),
                eq(nlTokensTable.purpose, purpose)
              )
            )
          const [inserted] = await tx
            .insert(nlTokensTable)
            .values(nextRow)
            .returning()
          if (!inserted) {
            throw new Error("Failed to insert rotated newsletter token")
          }
          return inserted
        }
      }

      const repo: ConfirmTransactionRepo = {
        async findSubscriberById(subscriberId) {
          const [row] = await tx
            .select()
            .from(nlSubscribersTable)
            .where(eq(nlSubscribersTable.id, subscriberId))
            .limit(1)
          return row ?? null
        },

        async isEmailSuppressed(normalizedEmail) {
          const [row] = await tx
            .select({ id: nlSuppressionsTable.id })
            .from(nlSuppressionsTable)
            .where(
              eq(sql`lower(${nlSuppressionsTable.email})`, normalizedEmail)
            )
            .limit(1)
          return Boolean(row)
        },

        async activateSubscriber(subscriberId, confirmedAt) {
          const [updated] = await tx
            .update(nlSubscribersTable)
            .set({
              status: "active",
              confirmedAt,
              unsubscribedAt: null
            })
            .where(
              and(
                eq(nlSubscribersTable.id, subscriberId),
                eq(nlSubscribersTable.status, "pending")
              )
            )
            .returning()
          return updated ?? null
        },

        async insertConsent(row) {
          const [inserted] = await tx
            .insert(nlConsentsTable)
            .values(row)
            .returning()
          if (!inserted) {
            throw new Error("Failed to insert newsletter consent")
          }
          return inserted
        },

        async listPreferenceTopicKeys(subscriberId) {
          const rows = await tx
            .select({ topicKey: nlPreferencesTable.topicKey })
            .from(nlPreferencesTable)
            .where(eq(nlPreferencesTable.subscriberId, subscriberId))
          return rows.map(row => row.topicKey)
        },

        async listCircuitNamesBySlug() {
          const rows = await tx
            .select({ name: circuitsTable.name })
            .from(circuitsTable)
          const map = new Map<string, string>()
          for (const row of rows) {
            const slug = slugify(row.name)
            if (slug && !map.has(slug)) {
              map.set(slug, row.name)
            }
          }
          return map
        },

        tokenStore: txTokenStore
      }

      return fn(repo)
    })
  }
}

function isUsableRawToken(rawToken: unknown): rawToken is string {
  return (
    typeof rawToken === "string" &&
    rawToken.length > 0 &&
    rawToken.length <= MAX_RAW_TOKEN_LENGTH
  )
}

export async function inspectConfirmToken(
  rawToken: string,
  options: ConfirmInspectOptions = {}
): Promise<ConfirmTokenInspectionStatus> {
  const env = options.env ?? process.env
  if (!isNewsletterSignupEnabled(env)) {
    return "disabled"
  }

  if (!isUsableRawToken(rawToken)) {
    return "unknown"
  }

  const now = options.now ?? new Date()
  const store = options.store ?? drizzleConfirmStore
  const requestId = crypto.randomUUID()

  try {
    const expectedHash = hashToken(rawToken, env)
    const row = await store.findTokenByHash(expectedHash)

    if (!row) {
      hashesEqual(expectedHash, DUMMY_HASH)
      return "unknown"
    }

    if (!hashesEqual(row.tokenHash, expectedHash)) {
      return "unknown"
    }

    if (row.purpose !== "confirm") {
      return "unknown"
    }

    if (row.usedAt !== null) {
      return "used"
    }

    if (row.expiresAt !== null && row.expiresAt.getTime() <= now.getTime()) {
      return "expired"
    }

    const subscriber = await store.findSubscriberById(row.subscriberId)
    if (!subscriber) {
      return "unknown"
    }

    if (await store.isEmailSuppressed(subscriber.email.toLowerCase())) {
      return "unknown"
    }

    if (subscriber.status === "active") {
      return "used"
    }

    if (subscriber.status !== "pending") {
      return "unknown"
    }

    return "ready"
  } catch (error) {
    if (error instanceof MissingServerEnvError) {
      logConfirmEvent("config_error", requestId)
      return "unavailable"
    }
    logConfirmEvent("error", requestId)
    return "unavailable"
  }
}

export async function executeNewsletterConfirmation(
  rawToken: string,
  options: ConfirmExecutionOptions = {}
): Promise<NewsletterConfirmResult> {
  const env = options.env ?? process.env
  if (!isNewsletterSignupEnabled(env)) {
    return { status: "disabled" }
  }

  const requestId = crypto.randomUUID()

  if (!isUsableRawToken(rawToken)) {
    logConfirmEvent("unknown", requestId)
    return { status: "unknown" }
  }

  const now = options.now ?? new Date()
  const store = options.store ?? drizzleConfirmStore

  try {
    hashToken("preflight", env)

    const ipHash =
      options.ip && env.NEWSLETTER_IP_HASH_SALT?.trim()
        ? hashIpAddress(options.ip, env)
        : null
    const userAgent = sanitizeUserAgent(options.userAgent)

    const result = await store.withConfirmTransaction(async repo => {
      const consumed = await consumeToken(rawToken, "confirm", {
        now,
        env,
        store: repo.tokenStore
      })

      if (consumed.status !== "valid") {
        throw new ConfirmAbortError({ status: consumed.status })
      }

      const subscriber = await repo.findSubscriberById(consumed.subscriberId)
      if (!subscriber) {
        throw new ConfirmAbortError({ status: "unknown" })
      }

      if (await repo.isEmailSuppressed(subscriber.email.toLowerCase())) {
        throw new ConfirmAbortError({ status: "unknown" })
      }

      if (subscriber.status === "active") {
        throw new ConfirmAbortError({ status: "used" })
      }

      if (subscriber.status !== "pending") {
        throw new ConfirmAbortError({ status: "unknown" })
      }

      const activated = await repo.activateSubscriber(subscriber.id, now)
      if (!activated) {
        throw new ConfirmAbortError({ status: "used" })
      }

      await repo.insertConsent({
        subscriberId: activated.id,
        event: "confirm",
        consentText: NEWSLETTER_CONFIRM_CONSENT_TEXT,
        consentVersion: NEWSLETTER_CONSENT_VERSION,
        sourceUrl: NEWSLETTER_CONFIRM_SOURCE_URL,
        ipHash,
        userAgent,
        occurredAt: now
      })

      const preferencesToken = await rotateTokens(activated.id, "preferences", {
        now,
        env,
        store: repo.tokenStore
      })

      const topicKeys = await repo.listPreferenceTopicKeys(activated.id)
      const hasCircuitTopic = topicKeys.some(key => key.startsWith("circuit:"))
      const circuitNamesBySlug = hasCircuitTopic
        ? await repo.listCircuitNamesBySlug()
        : undefined
      const topicLabels = resolveTopicLabels(topicKeys, circuitNamesBySlug)

      return {
        status: "confirmed" as const,
        preferencesUrl: buildPreferencesPath(preferencesToken.token),
        topicLabels,
        frequencyInstant: activated.frequencyInstant,
        frequencyWeekly: activated.frequencyWeekly
      }
    })

    logConfirmEvent("confirmed", requestId)
    return result
  } catch (error) {
    if (error instanceof ConfirmAbortError) {
      logConfirmEvent(error.result.status, requestId)
      return error.result
    }
    if (error instanceof MissingServerEnvError) {
      logConfirmEvent("config_error", requestId)
      return { status: "unavailable" }
    }
    logConfirmEvent("error", requestId)
    return { status: "unavailable" }
  }
}
