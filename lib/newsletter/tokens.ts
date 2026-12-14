/*
<ai_context>
Single-purpose newsletter tokens (confirm, preferences, unsubscribe).

Tokens are 32-byte cryptographically random values encoded as base64url. Only
their SHA-256 hex digest (HMAC-SHA256 keyed with NEWSLETTER_TOKEN_SECRET; plain
SHA-256 fallback is allowed only when NODE_ENV === "test") is persisted in
nl_tokens. Raw token values are returned only by issueToken / rotateTokens for
link generation and are never stored or logged.
</ai_context>
*/

import "server-only"

import crypto from "node:crypto"
import { and, eq, isNull, sql } from "drizzle-orm"
import { MissingServerEnvError } from "@/config/server-env"
import { db } from "@/db/db"
import {
  nlTokensTable,
  type InsertNlToken,
  type SelectNlToken
} from "@/db/schema/newsletter-schema"

export const TOKEN_PURPOSES = ["confirm", "preferences", "unsubscribe"] as const

export type TokenPurpose = (typeof TOKEN_PURPOSES)[number]

export const TOKEN_BYTE_LENGTH = 32
export const CONFIRM_TOKEN_TTL_DAYS = 7
export const CONFIRM_TOKEN_TTL_MS = CONFIRM_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000

const MAX_RAW_TOKEN_LENGTH = 512
const HEX_SHA256_RE = /^[0-9a-f]{64}$/i
const DUMMY_HASH = "0".repeat(64)
const ROTATION_LOCK_NAMESPACE = "nl_tokens_rotate"

const TOKEN_PURPOSE_SET: ReadonlySet<string> = new Set(TOKEN_PURPOSES)

export interface IssuedToken {
  id: string
  token: string
  purpose: TokenPurpose
  expiresAt: Date | null
}

export type ConsumeTokenResult =
  | {
      status: "valid"
      tokenId: string
      subscriberId: string
      purpose: TokenPurpose
    }
  | { status: "expired" }
  | { status: "used" }
  | { status: "unknown" }

export interface TokenStore {
  insert(row: InsertNlToken): Promise<SelectNlToken>
  findByHash(tokenHash: string): Promise<SelectNlToken | null>
  markUsedIfUnused(
    id: string,
    purpose: TokenPurpose,
    usedAt: Date
  ): Promise<boolean>
  replaceForPurpose(
    subscriberId: string,
    purpose: TokenPurpose,
    nextRow: InsertNlToken
  ): Promise<SelectNlToken>
}

export type EnvRecord = Record<string, string | undefined>

export interface TokenOptions {
  now?: Date
  env?: EnvRecord
  store?: TokenStore
}

export const drizzleTokenStore: TokenStore = {
  async insert(row) {
    const [inserted] = await db.insert(nlTokensTable).values(row).returning()
    if (!inserted) {
      throw new Error("Failed to insert newsletter token")
    }
    return inserted
  },

  async findByHash(tokenHash) {
    const [row] = await db
      .select()
      .from(nlTokensTable)
      .where(eq(nlTokensTable.tokenHash, tokenHash))
      .limit(1)
    return row ?? null
  },

  async markUsedIfUnused(id, purpose, usedAt) {
    const updated = await db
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
    return db.transaction(async tx => {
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
    })
  }
}

function isTokenPurpose(value: unknown): value is TokenPurpose {
  return typeof value === "string" && TOKEN_PURPOSE_SET.has(value)
}

function resolveTokenSecret(env: EnvRecord = process.env): string | null {
  const secret = env.NEWSLETTER_TOKEN_SECRET?.trim()
  if (secret) {
    return secret
  }
  if (env.NODE_ENV === "test") {
    return null
  }
  throw new MissingServerEnvError("NEWSLETTER_TOKEN_SECRET")
}

function expiresAtForPurpose(purpose: TokenPurpose, now: Date): Date | null {
  if (purpose === "confirm") {
    return new Date(now.getTime() + CONFIRM_TOKEN_TTL_MS)
  }
  return null
}

function generateRawToken(): string {
  return crypto.randomBytes(TOKEN_BYTE_LENGTH).toString("base64url")
}

/**
 * Derive the hex digest persisted in `nl_tokens.token_hash`. Uses HMAC-SHA256
 * with `NEWSLETTER_TOKEN_SECRET` whenever configured; plain SHA-256 fallback is
 * permitted only when `NODE_ENV === "test"`. Outside tests, an unset secret
 * throws `MissingServerEnvError` rather than silently weakening token hashes.
 */
export function hashToken(raw: string, env: EnvRecord = process.env): string {
  const secret = resolveTokenSecret(env)
  if (secret !== null) {
    return crypto.createHmac("sha256", secret).update(raw, "utf8").digest("hex")
  }
  return crypto.createHash("sha256").update(raw, "utf8").digest("hex")
}

/** Constant-time equality check for 64-character SHA-256 hex digests. */
export function hashesEqual(a: string, b: string): boolean {
  if (!HEX_SHA256_RE.test(a) || !HEX_SHA256_RE.test(b)) {
    return false
  }
  const bufA = Buffer.from(a, "hex")
  const bufB = Buffer.from(b, "hex")
  if (bufA.length !== bufB.length) {
    return false
  }
  return crypto.timingSafeEqual(bufA, bufB)
}

/**
 * Issue a new single-purpose token for a subscriber. Only the hash is written
 * to `nl_tokens`; the raw token is returned once for email link construction
 * and is never persisted or logged.
 */
export async function issueToken(
  subscriberId: string,
  purpose: TokenPurpose,
  options: TokenOptions = {}
): Promise<IssuedToken> {
  if (!subscriberId || !subscriberId.trim()) {
    throw new Error("subscriberId is required")
  }
  if (!isTokenPurpose(purpose)) {
    throw new Error(`Invalid token purpose: ${String(purpose)}`)
  }

  const now = options.now ?? new Date()
  const env = options.env ?? process.env
  const store = options.store ?? drizzleTokenStore

  const raw = generateRawToken()
  const tokenHash = hashToken(raw, env)
  const expiresAt = expiresAtForPurpose(purpose, now)

  const inserted = await store.insert({
    subscriberId,
    purpose,
    tokenHash,
    expiresAt
  })

  return {
    id: inserted.id,
    token: raw,
    purpose: inserted.purpose,
    expiresAt: inserted.expiresAt
  }
}

/**
 * Verify a raw token against `nl_tokens` for the expected purpose using
 * constant-time digest comparison. Confirmation tokens are single-use and are
 * atomically marked with `used_at`; preferences and unsubscribe tokens remain
 * reusable until rotated. Failure variants never disclose subscriber identity.
 */
export async function consumeToken(
  raw: string,
  purpose: TokenPurpose,
  options: TokenOptions = {}
): Promise<ConsumeTokenResult> {
  const now = options.now ?? new Date()
  const env = options.env ?? process.env
  const store = options.store ?? drizzleTokenStore

  resolveTokenSecret(env)

  if (
    !isTokenPurpose(purpose) ||
    typeof raw !== "string" ||
    raw.length === 0 ||
    raw.length > MAX_RAW_TOKEN_LENGTH
  ) {
    return { status: "unknown" }
  }

  const expectedHash = hashToken(raw, env)
  const row = await store.findByHash(expectedHash)

  if (!row) {
    hashesEqual(expectedHash, DUMMY_HASH)
    return { status: "unknown" }
  }

  if (!hashesEqual(row.tokenHash, expectedHash)) {
    return { status: "unknown" }
  }

  if (row.purpose !== purpose) {
    return { status: "unknown" }
  }

  if (row.usedAt !== null) {
    return { status: "used" }
  }

  if (row.expiresAt !== null && row.expiresAt.getTime() <= now.getTime()) {
    return { status: "expired" }
  }

  if (purpose === "confirm") {
    const marked = await store.markUsedIfUnused(row.id, "confirm", now)
    if (!marked) {
      return { status: "used" }
    }
  }

  return {
    status: "valid",
    tokenId: row.id,
    subscriberId: row.subscriberId,
    purpose: row.purpose
  }
}

/**
 * Replace all existing tokens of `purpose` for `subscriberId` with a freshly
 * generated token in one atomic operation (used on resubscribe or confirmation
 * resend). Other purposes and other subscribers are untouched.
 */
export async function rotateTokens(
  subscriberId: string,
  purpose: TokenPurpose,
  options: TokenOptions = {}
): Promise<IssuedToken> {
  if (!subscriberId || !subscriberId.trim()) {
    throw new Error("subscriberId is required")
  }
  if (!isTokenPurpose(purpose)) {
    throw new Error(`Invalid token purpose: ${String(purpose)}`)
  }

  const now = options.now ?? new Date()
  const env = options.env ?? process.env
  const store = options.store ?? drizzleTokenStore

  const raw = generateRawToken()
  const tokenHash = hashToken(raw, env)
  const expiresAt = expiresAtForPurpose(purpose, now)

  const inserted = await store.replaceForPurpose(subscriberId, purpose, {
    subscriberId,
    purpose,
    tokenHash,
    expiresAt
  })

  return {
    id: inserted.id,
    token: raw,
    purpose: inserted.purpose,
    expiresAt: inserted.expiresAt
  }
}
