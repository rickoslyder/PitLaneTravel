import "server-only"

import crypto from "node:crypto"
import { and, eq, inArray, isNull } from "drizzle-orm"
import { db } from "@/db/db"
import {
  nlConsentsTable,
  nlSubscribersTable
} from "@/db/schema/newsletter-schema"
import { consumeToken, type EnvRecord, type TokenStore } from "./tokens"

export const UNSUBSCRIBE_CHANNELS = ["web", "one_click"] as const
export type UnsubscribeChannel = (typeof UNSUBSCRIBE_CHANNELS)[number]

export const UNSUBSCRIBE_CONSENT_VERSION = "unsubscribe-v1"

export const UNSUBSCRIBE_CONSENT_TEXT: Record<UnsubscribeChannel, string> = {
  web: "Unsubscribed from PitLane Travel email updates via the unsubscribe confirmation page.",
  one_click:
    "Unsubscribed from PitLane Travel email updates via RFC 8058 one-click List-Unsubscribe."
}

export const UNSUBSCRIBE_SOURCE_URL: Record<UnsubscribeChannel, string> = {
  web: "/n/unsubscribe/[token]",
  one_click: "/n/u/[token]"
}

const IP_HASH_DOMAIN = "nl_ip_hash:"
const MAX_USER_AGENT_LENGTH = 512

export interface UnsubscribeRecordInput {
  subscriberId: string
  occurredAt: Date
  consentText: string
  consentVersion: string
  sourceUrl: string
  ipHash: string | null
  userAgent: string | null
}

export type UnsubscribeStoreOutcome =
  | "unsubscribed"
  | "already_unsubscribed"
  | "not_found"

export interface UnsubscribeStore {
  unsubscribeSubscriber(
    input: UnsubscribeRecordInput
  ): Promise<UnsubscribeStoreOutcome>
}

export interface UnsubscribeOptions {
  channel?: UnsubscribeChannel
  ip?: string | null
  userAgent?: string | null
  now?: Date
  env?: EnvRecord
  tokenStore?: TokenStore
  unsubscribeStore?: UnsubscribeStore
}

export interface UnsubscribeResult {
  status: "unsubscribed" | "already_unsubscribed" | "ignored"
}

export function extractClientIp(headers: Pick<Headers, "get">): string | null {
  const forwarded = headers.get("x-forwarded-for")
  const first = forwarded?.split(",")[0]?.trim()
  if (first) return first
  const real = headers.get("x-real-ip")?.trim()
  return real || null
}

export function hashClientIp(
  ip: string | null | undefined,
  env: EnvRecord = process.env
): string | null {
  const trimmed = ip?.trim()
  if (!trimmed) return null

  const secret =
    env.NEWSLETTER_IP_HASH_SECRET?.trim() || env.NEWSLETTER_TOKEN_SECRET?.trim()

  if (secret) {
    return crypto
      .createHmac("sha256", secret)
      .update(`${IP_HASH_DOMAIN}${trimmed}`, "utf8")
      .digest("hex")
  }

  if (env.NODE_ENV === "test") {
    return crypto
      .createHash("sha256")
      .update(`${IP_HASH_DOMAIN}${trimmed}`, "utf8")
      .digest("hex")
  }

  return null
}

export function sanitizeUserAgent(
  userAgent: string | null | undefined
): string | null {
  const trimmed = userAgent?.trim()
  if (!trimmed) return null
  return trimmed.slice(0, MAX_USER_AGENT_LENGTH)
}

export const drizzleUnsubscribeStore: UnsubscribeStore = {
  async unsubscribeSubscriber(input) {
    return db.transaction(async tx => {
      const transitioned = await tx
        .update(nlSubscribersTable)
        .set({
          status: "unsubscribed",
          unsubscribedAt: input.occurredAt,
          updatedAt: input.occurredAt
        })
        .where(
          and(
            eq(nlSubscribersTable.id, input.subscriberId),
            inArray(nlSubscribersTable.status, ["pending", "active"])
          )
        )
        .returning({ id: nlSubscribersTable.id })

      if (transitioned.length > 0) {
        await tx.insert(nlConsentsTable).values({
          subscriberId: input.subscriberId,
          event: "unsubscribe",
          consentText: input.consentText,
          consentVersion: input.consentVersion,
          sourceUrl: input.sourceUrl,
          ipHash: input.ipHash,
          userAgent: input.userAgent,
          occurredAt: input.occurredAt
        })
        return "unsubscribed"
      }

      const [existing] = await tx
        .select({
          id: nlSubscribersTable.id,
          status: nlSubscribersTable.status,
          unsubscribedAt: nlSubscribersTable.unsubscribedAt
        })
        .from(nlSubscribersTable)
        .where(eq(nlSubscribersTable.id, input.subscriberId))
        .limit(1)

      if (!existing) {
        return "not_found"
      }

      if (
        existing.status === "unsubscribed" ||
        existing.unsubscribedAt !== null
      ) {
        return "already_unsubscribed"
      }

      const stamped = await tx
        .update(nlSubscribersTable)
        .set({
          unsubscribedAt: input.occurredAt,
          updatedAt: input.occurredAt
        })
        .where(
          and(
            eq(nlSubscribersTable.id, input.subscriberId),
            isNull(nlSubscribersTable.unsubscribedAt)
          )
        )
        .returning({ id: nlSubscribersTable.id })

      if (stamped.length === 0) {
        return "already_unsubscribed"
      }

      await tx.insert(nlConsentsTable).values({
        subscriberId: input.subscriberId,
        event: "unsubscribe",
        consentText: input.consentText,
        consentVersion: input.consentVersion,
        sourceUrl: input.sourceUrl,
        ipHash: input.ipHash,
        userAgent: input.userAgent,
        occurredAt: input.occurredAt
      })

      return "unsubscribed"
    })
  }
}

export async function unsubscribeByToken(
  rawToken: string,
  options: UnsubscribeOptions = {}
): Promise<UnsubscribeResult> {
  const now = options.now ?? new Date()
  const env = options.env ?? process.env
  const channel = options.channel ?? "web"
  const store = options.unsubscribeStore ?? drizzleUnsubscribeStore

  const verified = await consumeToken(rawToken, "unsubscribe", {
    now,
    env,
    store: options.tokenStore
  })

  if (verified.status !== "valid") {
    return { status: "ignored" }
  }

  const outcome = await store.unsubscribeSubscriber({
    subscriberId: verified.subscriberId,
    occurredAt: now,
    consentText: UNSUBSCRIBE_CONSENT_TEXT[channel],
    consentVersion: UNSUBSCRIBE_CONSENT_VERSION,
    sourceUrl: UNSUBSCRIBE_SOURCE_URL[channel],
    ipHash: hashClientIp(options.ip, env),
    userAgent: sanitizeUserAgent(options.userAgent)
  })

  if (outcome === "not_found") {
    return { status: "ignored" }
  }

  return { status: outcome }
}
