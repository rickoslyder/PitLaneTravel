import crypto from "node:crypto"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const dbMocks = vi.hoisted(() => {
  const insertReturning = vi.fn()
  const insertValues = vi.fn((_values?: unknown) => ({
    returning: insertReturning
  }))
  const insert = vi.fn(() => ({ values: insertValues }))

  const selectLimit = vi.fn()
  const selectWhere = vi.fn(() => ({ limit: selectLimit }))
  const selectFrom = vi.fn(() => ({ where: selectWhere }))
  const select = vi.fn(() => ({ from: selectFrom }))

  const updateReturning = vi.fn()
  const updateWhere = vi.fn(() => ({ returning: updateReturning }))
  const updateSet = vi.fn(() => ({ where: updateWhere }))
  const update = vi.fn(() => ({ set: updateSet }))

  const deleteWhere = vi.fn()
  const del = vi.fn(() => ({ where: deleteWhere }))

  const execute = vi.fn()

  const tx = {
    execute,
    delete: del,
    insert
  }

  const transaction = vi.fn(
    async <T>(fn: (txArg: typeof tx) => Promise<T>): Promise<T> => fn(tx)
  )

  return {
    insertReturning,
    insertValues,
    insert,
    selectLimit,
    selectWhere,
    selectFrom,
    select,
    updateReturning,
    updateWhere,
    updateSet,
    update,
    deleteWhere,
    del,
    execute,
    tx,
    transaction
  }
})

vi.mock("@/db/db", () => ({
  db: {
    insert: dbMocks.insert,
    select: dbMocks.select,
    update: dbMocks.update,
    delete: dbMocks.del,
    execute: dbMocks.execute,
    transaction: dbMocks.transaction
  }
}))

import { MissingServerEnvError } from "@/config/server-env"
import {
  nlTokensTable,
  type InsertNlToken,
  type SelectNlToken
} from "@/db/schema/newsletter-schema"
import {
  CONFIRM_TOKEN_TTL_MS,
  TOKEN_BYTE_LENGTH,
  consumeToken,
  hashToken,
  hashesEqual,
  issueToken,
  rotateTokens,
  type TokenPurpose,
  type TokenStore
} from "./tokens"

const SUBSCRIBER_A = "11111111-1111-4111-8111-111111111111"
const SUBSCRIBER_B = "22222222-2222-4222-8222-222222222222"
const BASE_TIME = new Date("2027-03-13T15:00:00.000Z")
const TEST_SECRET = "test-pepper-do-not-use-in-prod"
const ENV_WITH_SECRET: Record<string, string | undefined> = {
  NODE_ENV: "production",
  NEWSLETTER_TOKEN_SECRET: TEST_SECRET
}
const ENV_TEST_NO_SECRET: Record<string, string | undefined> = {
  NODE_ENV: "test"
}

function createMemoryTokenStore(): TokenStore & { rows: SelectNlToken[] } {
  const rows: SelectNlToken[] = []
  let seq = 0

  return {
    rows,
    async insert(row: InsertNlToken) {
      seq += 1
      const now = new Date(BASE_TIME.getTime() + seq * 1000)
      const created: SelectNlToken = {
        id: `00000000-0000-4000-8000-${String(seq).padStart(12, "0")}`,
        subscriberId: row.subscriberId,
        purpose: row.purpose,
        tokenHash: row.tokenHash,
        expiresAt: row.expiresAt ?? null,
        usedAt: row.usedAt ?? null,
        createdAt: now,
        updatedAt: now
      }
      rows.push(created)
      return created
    },

    async findByHash(tokenHash: string) {
      return rows.find(row => row.tokenHash === tokenHash) ?? null
    },

    async markUsedIfUnused(id: string, purpose: TokenPurpose, usedAt: Date) {
      const target = rows.find(
        row => row.id === id && row.purpose === purpose && row.usedAt === null
      )
      if (!target) return false
      target.usedAt = usedAt
      target.updatedAt = usedAt
      return true
    },

    async replaceForPurpose(
      subscriberId: string,
      purpose: TokenPurpose,
      nextRow: InsertNlToken
    ) {
      for (let i = rows.length - 1; i >= 0; i -= 1) {
        if (
          rows[i].subscriberId === subscriberId &&
          rows[i].purpose === purpose
        ) {
          rows.splice(i, 1)
        }
      }
      return this.insert(nextRow)
    }
  }
}

beforeEach(() => {
  vi.restoreAllMocks()
  dbMocks.insert.mockClear()
  dbMocks.insertValues.mockClear()
  dbMocks.insertReturning.mockReset()
  dbMocks.select.mockClear()
  dbMocks.selectFrom.mockClear()
  dbMocks.selectWhere.mockClear()
  dbMocks.selectLimit.mockReset()
  dbMocks.update.mockClear()
  dbMocks.updateSet.mockClear()
  dbMocks.updateWhere.mockClear()
  dbMocks.updateReturning.mockReset()
  dbMocks.del.mockClear()
  dbMocks.deleteWhere.mockReset()
  dbMocks.execute.mockReset()
  dbMocks.transaction.mockReset()
  dbMocks.transaction.mockImplementation(async fn => fn(dbMocks.tx))
})

describe("hashToken and NEWSLETTER_TOKEN_SECRET", () => {
  it("uses HMAC-SHA256 when NEWSLETTER_TOKEN_SECRET is set", () => {
    const raw = "sample-token-value"
    const expectedHmac = crypto
      .createHmac("sha256", TEST_SECRET)
      .update(raw, "utf8")
      .digest("hex")
    const plainSha = crypto
      .createHash("sha256")
      .update(raw, "utf8")
      .digest("hex")

    const digest = hashToken(raw, ENV_WITH_SECRET)
    expect(digest).toBe(expectedHmac)
    expect(digest).not.toBe(plainSha)
    expect(digest).toMatch(/^[0-9a-f]{64}$/)
  })

  it("allows plain SHA-256 fallback only when NODE_ENV is test", () => {
    const raw = "sample-token-value"
    const expectedSha = crypto
      .createHash("sha256")
      .update(raw, "utf8")
      .digest("hex")

    expect(hashToken(raw, ENV_TEST_NO_SECRET)).toBe(expectedSha)
  })

  it("throws a clear MissingServerEnvError outside tests when NEWSLETTER_TOKEN_SECRET is unset or blank", async () => {
    const store = createMemoryTokenStore()

    for (const env of [
      { NODE_ENV: "production" },
      { NODE_ENV: "production", NEWSLETTER_TOKEN_SECRET: "   " },
      { NODE_ENV: "development" },
      {}
    ] as Record<string, string | undefined>[]) {
      expect(() => hashToken("raw", env)).toThrow(MissingServerEnvError)
      await expect(
        issueToken(SUBSCRIBER_A, "confirm", { env, store })
      ).rejects.toThrow("NEWSLETTER_TOKEN_SECRET is required")
      await expect(
        rotateTokens(SUBSCRIBER_A, "preferences", { env, store })
      ).rejects.toThrow(MissingServerEnvError)
      await expect(
        consumeToken("some-raw-token", "confirm", { env, store })
      ).rejects.toThrow(MissingServerEnvError)
    }

    expect(store.rows).toHaveLength(0)
  })
})

describe("issueToken and hash-only storage", () => {
  it("generates a 32-byte base64url token and stores only its hex digest", async () => {
    const store = createMemoryTokenStore()
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => undefined)
    const warnSpy = vi
      .spyOn(console, "warn")
      .mockImplementation(() => undefined)
    const errorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined)

    const issued = await issueToken(SUBSCRIBER_A, "confirm", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })

    expect(issued.token).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(Buffer.from(issued.token, "base64url").length).toBe(
      TOKEN_BYTE_LENGTH
    )
    expect(issued.purpose).toBe("confirm")
    expect(issued.expiresAt).toEqual(
      new Date(BASE_TIME.getTime() + CONFIRM_TOKEN_TTL_MS)
    )

    expect(store.rows).toHaveLength(1)
    const stored = store.rows[0]
    expect(stored.tokenHash).toMatch(/^[0-9a-f]{64}$/)
    expect(stored.tokenHash).not.toBe(issued.token)
    expect(JSON.stringify(stored)).not.toContain(issued.token)
    expect(stored.tokenHash).toBe(hashToken(issued.token, ENV_WITH_SECRET))

    expect(logSpy).not.toHaveBeenCalled()
    expect(warnSpy).not.toHaveBeenCalled()
    expect(errorSpy).not.toHaveBeenCalled()
  })

  it("sets no expiry for preferences and unsubscribe tokens", async () => {
    const store = createMemoryTokenStore()

    const prefs = await issueToken(SUBSCRIBER_A, "preferences", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })
    const unsub = await issueToken(SUBSCRIBER_A, "unsubscribe", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })

    expect(prefs.expiresAt).toBeNull()
    expect(unsub.expiresAt).toBeNull()
    expect(prefs.token).not.toBe(unsub.token)
  })

  it("rejects empty subscriberId or unknown purpose", async () => {
    const store = createMemoryTokenStore()
    await expect(
      issueToken("   ", "confirm", { env: ENV_WITH_SECRET, store })
    ).rejects.toThrow("subscriberId is required")
    await expect(
      issueToken(SUBSCRIBER_A, "invalid" as TokenPurpose, {
        env: ENV_WITH_SECRET,
        store
      })
    ).rejects.toThrow("Invalid token purpose")
    expect(store.rows).toHaveLength(0)
  })
})

describe("consumeToken", () => {
  it("completes a confirm token round trip and marks it single-use", async () => {
    const store = createMemoryTokenStore()
    const issued = await issueToken(SUBSCRIBER_A, "confirm", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })

    const usedAt = new Date(BASE_TIME.getTime() + 60_000)
    const first = await consumeToken(issued.token, "confirm", {
      now: usedAt,
      env: ENV_WITH_SECRET,
      store
    })

    expect(first).toEqual({
      status: "valid",
      tokenId: issued.id,
      subscriberId: SUBSCRIBER_A,
      purpose: "confirm"
    })
    expect(store.rows[0].usedAt).toEqual(usedAt)

    const second = await consumeToken(issued.token, "confirm", {
      now: new Date(usedAt.getTime() + 1000),
      env: ENV_WITH_SECRET,
      store
    })
    expect(second).toEqual({ status: "used" })
    expect(Object.keys(second)).toEqual(["status"])
  })

  it("returns used when a concurrent confirmation wins the atomic update", async () => {
    const baseStore = createMemoryTokenStore()
    const issued = await issueToken(SUBSCRIBER_A, "confirm", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store: baseStore
    })

    const racingStore: TokenStore = {
      ...baseStore,
      markUsedIfUnused: async () => false
    }

    const result = await consumeToken(issued.token, "confirm", {
      now: new Date(BASE_TIME.getTime() + 1000),
      env: ENV_WITH_SECRET,
      store: racingStore
    })
    expect(result).toEqual({ status: "used" })
  })

  it("keeps preferences and unsubscribe tokens reusable until rotated", async () => {
    const store = createMemoryTokenStore()

    for (const purpose of ["preferences", "unsubscribe"] as const) {
      const issued = await issueToken(SUBSCRIBER_A, purpose, {
        now: BASE_TIME,
        env: ENV_WITH_SECRET,
        store
      })

      const farFuture = new Date(
        BASE_TIME.getTime() + 365 * 24 * 60 * 60 * 1000
      )
      const first = await consumeToken(issued.token, purpose, {
        now: BASE_TIME,
        env: ENV_WITH_SECRET,
        store
      })
      const second = await consumeToken(issued.token, purpose, {
        now: farFuture,
        env: ENV_WITH_SECRET,
        store
      })

      expect(first).toEqual({
        status: "valid",
        tokenId: issued.id,
        subscriberId: SUBSCRIBER_A,
        purpose
      })
      expect(second).toEqual(first)
      const stored = store.rows.find(row => row.id === issued.id)
      expect(stored?.usedAt).toBeNull()
    }
  })

  it("rejects tokens presented for the wrong purpose without leaking state or marking them used", async () => {
    const store = createMemoryTokenStore()
    const confirmToken = await issueToken(SUBSCRIBER_A, "confirm", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })
    const prefsToken = await issueToken(SUBSCRIBER_A, "preferences", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })

    const wrongAsPrefs = await consumeToken(confirmToken.token, "preferences", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })
    const wrongAsUnsub = await consumeToken(confirmToken.token, "unsubscribe", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })
    const wrongAsConfirm = await consumeToken(prefsToken.token, "confirm", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })

    expect(wrongAsPrefs).toEqual({ status: "unknown" })
    expect(wrongAsUnsub).toEqual({ status: "unknown" })
    expect(wrongAsConfirm).toEqual({ status: "unknown" })
    expect(Object.keys(wrongAsPrefs)).toEqual(["status"])

    const stillValid = await consumeToken(confirmToken.token, "confirm", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })
    expect(stillValid.status).toBe("valid")

    const usedConfirmAsUnsub = await consumeToken(
      confirmToken.token,
      "unsubscribe",
      {
        now: BASE_TIME,
        env: ENV_WITH_SECRET,
        store
      }
    )
    expect(usedConfirmAsUnsub).toEqual({ status: "unknown" })
  })

  it("rejects expired confirm tokens at and after the 7-day boundary without mutating usedAt", async () => {
    const store = createMemoryTokenStore()
    const issued = await issueToken(SUBSCRIBER_A, "confirm", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })

    const atExpiry = new Date(BASE_TIME.getTime() + CONFIRM_TOKEN_TTL_MS)
    const expiredAtBoundary = await consumeToken(issued.token, "confirm", {
      now: atExpiry,
      env: ENV_WITH_SECRET,
      store
    })
    expect(expiredAtBoundary).toEqual({ status: "expired" })
    expect(Object.keys(expiredAtBoundary)).toEqual(["status"])
    expect(store.rows[0].usedAt).toBeNull()

    const afterExpiry = new Date(atExpiry.getTime() + 60_000)
    const expiredAfter = await consumeToken(issued.token, "confirm", {
      now: afterExpiry,
      env: ENV_WITH_SECRET,
      store
    })
    expect(expiredAfter).toEqual({ status: "expired" })

    const justBeforeExpiry = new Date(atExpiry.getTime() - 1)
    const validBefore = await consumeToken(issued.token, "confirm", {
      now: justBeforeExpiry,
      env: ENV_WITH_SECRET,
      store
    })
    expect(validBefore.status).toBe("valid")
  })

  it("reports used rather than expired when an already-used confirm token is replayed past expiry", async () => {
    const store = createMemoryTokenStore()
    const issued = await issueToken(SUBSCRIBER_A, "confirm", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })

    await consumeToken(issued.token, "confirm", {
      now: new Date(BASE_TIME.getTime() + 5000),
      env: ENV_WITH_SECRET,
      store
    })

    const replayedLate = await consumeToken(issued.token, "confirm", {
      now: new Date(BASE_TIME.getTime() + CONFIRM_TOKEN_TTL_MS + 60_000),
      env: ENV_WITH_SECRET,
      store
    })
    expect(replayedLate).toEqual({ status: "used" })
  })

  it("returns unknown for missing, empty, overly long or differently peppered tokens", async () => {
    const store = createMemoryTokenStore()
    const issued = await issueToken(SUBSCRIBER_A, "preferences", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })

    await expect(
      consumeToken("does-not-exist", "preferences", {
        now: BASE_TIME,
        env: ENV_WITH_SECRET,
        store
      })
    ).resolves.toEqual({ status: "unknown" })

    await expect(
      consumeToken("", "preferences", {
        now: BASE_TIME,
        env: ENV_WITH_SECRET,
        store
      })
    ).resolves.toEqual({ status: "unknown" })

    await expect(
      consumeToken("a".repeat(600), "preferences", {
        now: BASE_TIME,
        env: ENV_WITH_SECRET,
        store
      })
    ).resolves.toEqual({ status: "unknown" })

    await expect(
      consumeToken(issued.token, "preferences", {
        now: BASE_TIME,
        env: {
          NODE_ENV: "production",
          NEWSLETTER_TOKEN_SECRET: "a-different-pepper"
        },
        store
      })
    ).resolves.toEqual({ status: "unknown" })
  })

  it("uses crypto.timingSafeEqual to verify stored hashes and rejects mismatched rows", async () => {
    const timingSpy = vi.spyOn(crypto, "timingSafeEqual")
    const store = createMemoryTokenStore()
    const issued = await issueToken(SUBSCRIBER_A, "preferences", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })

    const validResult = await consumeToken(issued.token, "preferences", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })
    expect(validResult.status).toBe("valid")
    expect(timingSpy).toHaveBeenCalledTimes(1)

    await consumeToken("unknown-token", "preferences", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })
    expect(timingSpy).toHaveBeenCalledTimes(2)

    const tamperedStore: TokenStore = {
      ...store,
      findByHash: async () => ({
        ...store.rows[0],
        tokenHash: "f".repeat(64)
      })
    }
    const rejected = await consumeToken(issued.token, "preferences", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store: tamperedStore
    })
    expect(rejected).toEqual({ status: "unknown" })
    expect(timingSpy).toHaveBeenCalledTimes(3)
  })

  it("rejects malformed hex digests safely in hashesEqual without throwing", () => {
    const validHex = "a".repeat(64)
    expect(hashesEqual(validHex, validHex)).toBe(true)
    expect(hashesEqual(validHex, "b".repeat(64))).toBe(false)
    expect(hashesEqual(validHex, "short")).toBe(false)
    expect(hashesEqual("z".repeat(64), validHex)).toBe(false)
    expect(hashesEqual("", "")).toBe(false)
  })
})

describe("rotateTokens", () => {
  it("invalidates previous tokens for the subscriber and purpose without affecting others", async () => {
    const store = createMemoryTokenStore()

    const oldPrefsA = await issueToken(SUBSCRIBER_A, "preferences", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })
    const unsubA = await issueToken(SUBSCRIBER_A, "unsubscribe", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })
    const prefsB = await issueToken(SUBSCRIBER_B, "preferences", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })

    const rotatedPrefsA = await rotateTokens(SUBSCRIBER_A, "preferences", {
      now: new Date(BASE_TIME.getTime() + 10_000),
      env: ENV_WITH_SECRET,
      store
    })

    expect(rotatedPrefsA.token).not.toBe(oldPrefsA.token)
    expect(rotatedPrefsA.expiresAt).toBeNull()

    await expect(
      consumeToken(oldPrefsA.token, "preferences", {
        now: BASE_TIME,
        env: ENV_WITH_SECRET,
        store
      })
    ).resolves.toEqual({ status: "unknown" })

    await expect(
      consumeToken(rotatedPrefsA.token, "preferences", {
        now: BASE_TIME,
        env: ENV_WITH_SECRET,
        store
      })
    ).resolves.toEqual({
      status: "valid",
      tokenId: rotatedPrefsA.id,
      subscriberId: SUBSCRIBER_A,
      purpose: "preferences"
    })

    await expect(
      consumeToken(unsubA.token, "unsubscribe", {
        now: BASE_TIME,
        env: ENV_WITH_SECRET,
        store
      })
    ).resolves.toMatchObject({
      status: "valid",
      subscriberId: SUBSCRIBER_A,
      purpose: "unsubscribe"
    })

    await expect(
      consumeToken(prefsB.token, "preferences", {
        now: BASE_TIME,
        env: ENV_WITH_SECRET,
        store
      })
    ).resolves.toMatchObject({
      status: "valid",
      subscriberId: SUBSCRIBER_B,
      purpose: "preferences"
    })
  })

  it("replaces multiple existing confirm tokens and applies a fresh 7-day expiry", async () => {
    const store = createMemoryTokenStore()
    const first = await issueToken(SUBSCRIBER_A, "confirm", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })
    const second = await issueToken(SUBSCRIBER_A, "confirm", {
      now: new Date(BASE_TIME.getTime() + 1000),
      env: ENV_WITH_SECRET,
      store
    })

    const rotatedAt = new Date(BASE_TIME.getTime() + 60_000)
    const replacement = await rotateTokens(SUBSCRIBER_A, "confirm", {
      now: rotatedAt,
      env: ENV_WITH_SECRET,
      store
    })

    expect(replacement.expiresAt).toEqual(
      new Date(rotatedAt.getTime() + CONFIRM_TOKEN_TTL_MS)
    )
    expect(store.rows).toHaveLength(1)

    await expect(
      consumeToken(first.token, "confirm", {
        now: rotatedAt,
        env: ENV_WITH_SECRET,
        store
      })
    ).resolves.toEqual({ status: "unknown" })
    await expect(
      consumeToken(second.token, "confirm", {
        now: rotatedAt,
        env: ENV_WITH_SECRET,
        store
      })
    ).resolves.toEqual({ status: "unknown" })
    await expect(
      consumeToken(replacement.token, "confirm", {
        now: rotatedAt,
        env: ENV_WITH_SECRET,
        store
      })
    ).resolves.toEqual({
      status: "valid",
      tokenId: replacement.id,
      subscriberId: SUBSCRIBER_A,
      purpose: "confirm"
    })
  })

  it("rejects empty subscriberId or unknown purpose without modifying existing tokens", async () => {
    const store = createMemoryTokenStore()
    const existing = await issueToken(SUBSCRIBER_A, "preferences", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET,
      store
    })

    await expect(
      rotateTokens("   ", "preferences", { env: ENV_WITH_SECRET, store })
    ).rejects.toThrow("subscriberId is required")
    await expect(
      rotateTokens(SUBSCRIBER_A, "invalid" as TokenPurpose, {
        env: ENV_WITH_SECRET,
        store
      })
    ).rejects.toThrow("Invalid token purpose")

    expect(store.rows).toHaveLength(1)
    await expect(
      consumeToken(existing.token, "preferences", {
        now: BASE_TIME,
        env: ENV_WITH_SECRET,
        store
      })
    ).resolves.toMatchObject({ status: "valid", tokenId: existing.id })
  })
})

describe("default Drizzle DB integration (mocked @/db/db)", () => {
  it("writes only hashed tokens through db.insert, queries via db.select, marks confirm via db.update, and rotates in db.transaction", async () => {
    let persistedRow: SelectNlToken | null = null

    dbMocks.insertReturning.mockImplementation(async () => {
      const insertedArg = dbMocks.insertValues.mock.calls.at(-1)?.[0] as
        | InsertNlToken
        | undefined
      if (!insertedArg) return []
      persistedRow = {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        subscriberId: insertedArg.subscriberId,
        purpose: insertedArg.purpose,
        tokenHash: insertedArg.tokenHash,
        expiresAt: insertedArg.expiresAt ?? null,
        usedAt: null,
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      }
      return [persistedRow]
    })

    const issued = await issueToken(SUBSCRIBER_A, "confirm", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET
    })

    expect(dbMocks.insert).toHaveBeenCalledWith(nlTokensTable)
    const insertPayload = dbMocks.insertValues.mock.calls[0]?.[0] as
      | InsertNlToken
      | undefined
    expect(insertPayload?.tokenHash).toBe(
      hashToken(issued.token, ENV_WITH_SECRET)
    )
    expect(JSON.stringify(insertPayload)).not.toContain(issued.token)

    dbMocks.selectLimit.mockResolvedValueOnce(
      persistedRow ? [persistedRow] : []
    )
    dbMocks.updateReturning.mockResolvedValueOnce([
      { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" }
    ])

    const consumed = await consumeToken(issued.token, "confirm", {
      now: new Date(BASE_TIME.getTime() + 1000),
      env: ENV_WITH_SECRET
    })
    expect(consumed).toEqual({
      status: "valid",
      tokenId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      subscriberId: SUBSCRIBER_A,
      purpose: "confirm"
    })
    expect(dbMocks.select).toHaveBeenCalledTimes(1)
    expect(dbMocks.selectFrom).toHaveBeenCalledWith(nlTokensTable)
    expect(dbMocks.update).toHaveBeenCalledWith(nlTokensTable)

    const callOrder: string[] = []
    dbMocks.execute.mockImplementationOnce(async () => {
      callOrder.push("lock")
    })
    dbMocks.deleteWhere.mockImplementationOnce(async () => {
      callOrder.push("delete")
    })
    const prevInsertImpl = dbMocks.insertReturning.getMockImplementation()
    dbMocks.insertReturning.mockImplementationOnce(async () => {
      callOrder.push("insert")
      return prevInsertImpl ? prevInsertImpl() : []
    })

    const rotated = await rotateTokens(SUBSCRIBER_A, "unsubscribe", {
      now: BASE_TIME,
      env: ENV_WITH_SECRET
    })
    expect(dbMocks.transaction).toHaveBeenCalledTimes(1)
    expect(dbMocks.execute).toHaveBeenCalledTimes(1)
    expect(dbMocks.del).toHaveBeenCalledWith(nlTokensTable)
    expect(callOrder).toEqual(["lock", "delete", "insert"])

    const lockQuery = dbMocks.execute.mock.calls[0]?.[0] as
      | { queryChunks?: unknown[] }
      | undefined
    const serializedLock = JSON.stringify(lockQuery?.queryChunks ?? [])
    expect(serializedLock).toContain("pg_advisory_xact_lock")
    expect(serializedLock).toContain("nl_tokens_rotate")
    expect(serializedLock).toContain(`${SUBSCRIBER_A}:unsubscribe`)

    expect(rotated.purpose).toBe("unsubscribe")
    expect(rotated.expiresAt).toBeNull()
  })

  it("serializes overlapping rotateTokens transactions on the advisory lock so only the final replacement survives", async () => {
    const rows: SelectNlToken[] = []
    const lockQueues = new Map<string, Promise<void>>()
    let seq = 0

    const extractLockKey = (query: unknown): string => {
      const chunks = (query as { queryChunks?: unknown[] })?.queryChunks ?? []
      for (const chunk of chunks) {
        if (typeof chunk === "string" && chunk.includes(":")) {
          return chunk
        }
        if (
          typeof chunk === "object" &&
          chunk !== null &&
          "value" in chunk &&
          typeof (chunk as { value: unknown }).value === "string" &&
          (chunk as { value: string }).value.includes(":")
        ) {
          return (chunk as { value: string }).value
        }
      }
      throw new Error("Expected advisory lock key in SQL query chunks")
    }

    const acquiredKeys: string[] = []
    dbMocks.transaction.mockImplementation(async fn => {
      let releaseLock: (() => void) | undefined
      const lockedTx = {
        execute: vi.fn(async (query: unknown) => {
          const key = extractLockKey(query)
          acquiredKeys.push(key)
          const prior = lockQueues.get(key) ?? Promise.resolve()
          let nextRelease!: () => void
          const next = new Promise<void>(resolve => {
            nextRelease = resolve
          })
          lockQueues.set(
            key,
            prior.then(() => next)
          )
          await prior
          releaseLock = nextRelease
        }),
        delete: vi.fn(() => ({
          where: vi.fn(async () => {
            await Promise.resolve()
            rows.length = 0
          })
        })),
        insert: vi.fn(() => ({
          values: vi.fn((row: InsertNlToken) => ({
            returning: vi.fn(async () => {
              await Promise.resolve()
              seq += 1
              const created: SelectNlToken = {
                id: `bbbbbbbb-bbbb-4bbb-8bbb-${String(seq).padStart(12, "0")}`,
                subscriberId: row.subscriberId,
                purpose: row.purpose,
                tokenHash: row.tokenHash,
                expiresAt: row.expiresAt ?? null,
                usedAt: null,
                createdAt: BASE_TIME,
                updatedAt: BASE_TIME
              }
              rows.push(created)
              return [created]
            })
          }))
        }))
      }
      try {
        return await fn(lockedTx as unknown as Parameters<typeof fn>[0])
      } finally {
        releaseLock?.()
      }
    })

    const [first, second] = await Promise.all([
      rotateTokens(SUBSCRIBER_A, "preferences", {
        now: BASE_TIME,
        env: ENV_WITH_SECRET
      }),
      rotateTokens(SUBSCRIBER_A, "preferences", {
        now: BASE_TIME,
        env: ENV_WITH_SECRET
      })
    ])

    expect(acquiredKeys).toEqual([
      `${SUBSCRIBER_A}:preferences`,
      `${SUBSCRIBER_A}:preferences`
    ])
    expect(rows).toHaveLength(1)
    expect(rows[0].tokenHash).toBe(hashToken(second.token, ENV_WITH_SECRET))
    expect(rows[0].tokenHash).not.toBe(hashToken(first.token, ENV_WITH_SECRET))
  })
})
