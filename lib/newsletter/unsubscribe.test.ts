import crypto from "node:crypto"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const dbMocks = vi.hoisted(() => {
  const updateReturning = vi.fn()
  const updateWhere = vi.fn(() => ({ returning: updateReturning }))
  const updateSet = vi.fn(() => ({ where: updateWhere }))
  const update = vi.fn(() => ({ set: updateSet }))

  const insertValues = vi.fn()
  const insert = vi.fn(() => ({ values: insertValues }))

  const selectLimit = vi.fn()
  const selectWhere = vi.fn(() => ({ limit: selectLimit }))
  const selectFrom = vi.fn(() => ({ where: selectWhere }))
  const select = vi.fn(() => ({ from: selectFrom }))

  const tx = {
    update,
    insert,
    select
  }

  const transaction = vi.fn(
    async <T>(fn: (txArg: typeof tx) => Promise<T>): Promise<T> => fn(tx)
  )

  return {
    updateReturning,
    updateWhere,
    updateSet,
    update,
    insertValues,
    insert,
    selectLimit,
    selectWhere,
    selectFrom,
    select,
    tx,
    transaction
  }
})

vi.mock("@/db/db", () => ({
  db: {
    update: dbMocks.update,
    insert: dbMocks.insert,
    select: dbMocks.select,
    transaction: dbMocks.transaction
  }
}))

import {
  nlConsentsTable,
  nlSubscribersTable,
  type InsertNlConsent,
  type InsertNlToken,
  type SelectNlSubscriber,
  type SelectNlToken
} from "@/db/schema/newsletter-schema"
import { issueToken, type TokenStore } from "./tokens"
import {
  UNSUBSCRIBE_CONSENT_TEXT,
  UNSUBSCRIBE_CONSENT_VERSION,
  UNSUBSCRIBE_SOURCE_URL,
  extractClientIp,
  hashClientIp,
  sanitizeUserAgent,
  unsubscribeByToken,
  type UnsubscribeRecordInput,
  type UnsubscribeStore
} from "./unsubscribe"

const SUBSCRIBER_ID = "11111111-1111-4111-8111-111111111111"
const BASE_TIME = new Date("2027-03-13T15:00:00.000Z")
const TEST_SECRET = "test-unsubscribe-secret-do-not-use-in-prod"
const TEST_ENV: Record<string, string | undefined> = {
  NODE_ENV: "production",
  NEWSLETTER_TOKEN_SECRET: TEST_SECRET
}

function createMemoryTokenStore(): TokenStore & { rows: SelectNlToken[] } {
  const rows: SelectNlToken[] = []
  let seq = 0

  return {
    rows,
    async insert(row: InsertNlToken) {
      seq += 1
      const created: SelectNlToken = {
        id: `00000000-0000-4000-8000-${String(seq).padStart(12, "0")}`,
        subscriberId: row.subscriberId,
        purpose: row.purpose,
        tokenHash: row.tokenHash,
        expiresAt: row.expiresAt ?? null,
        usedAt: row.usedAt ?? null,
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      }
      rows.push(created)
      return created
    },
    async findByHash(tokenHash: string) {
      return rows.find(row => row.tokenHash === tokenHash) ?? null
    },
    async markUsedIfUnused(id, purpose, usedAt) {
      const target = rows.find(
        row => row.id === id && row.purpose === purpose && row.usedAt === null
      )
      if (!target) return false
      target.usedAt = usedAt
      return true
    },
    async replaceForPurpose(subscriberId, purpose, nextRow) {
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

function buildSubscriber(
  overrides: Partial<SelectNlSubscriber> = {}
): SelectNlSubscriber {
  return {
    id: SUBSCRIBER_ID,
    email: "reader@example.test",
    userId: null,
    status: "active",
    confirmedAt: new Date("2027-03-01T10:00:00.000Z"),
    unsubscribedAt: null,
    frequencyInstant: false,
    frequencyWeekly: true,
    frequencyMonthly: false,
    canaryBucket: 42,
    countryHint: "GB",
    createdAt: new Date("2027-03-01T09:00:00.000Z"),
    updatedAt: new Date("2027-03-01T10:00:00.000Z"),
    ...overrides
  }
}

function createMemoryUnsubscribeStore(
  initialSubscribers: SelectNlSubscriber[]
): UnsubscribeStore & {
  subscribers: Map<string, SelectNlSubscriber>
  consents: InsertNlConsent[]
} {
  const subscribers = new Map(
    initialSubscribers.map(sub => [sub.id, { ...sub }])
  )
  const consents: InsertNlConsent[] = []

  return {
    subscribers,
    consents,
    async unsubscribeSubscriber(input: UnsubscribeRecordInput) {
      const existing = subscribers.get(input.subscriberId)
      if (!existing) return "not_found"

      if (existing.status === "pending" || existing.status === "active") {
        existing.status = "unsubscribed"
        existing.unsubscribedAt = input.occurredAt
        existing.updatedAt = input.occurredAt
        consents.push({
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

      if (
        existing.status === "unsubscribed" ||
        existing.unsubscribedAt !== null
      ) {
        return "already_unsubscribed"
      }

      existing.unsubscribedAt = input.occurredAt
      existing.updatedAt = input.occurredAt
      consents.push({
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
  }
}

beforeEach(() => {
  vi.restoreAllMocks()
  dbMocks.update.mockClear()
  dbMocks.updateSet.mockClear()
  dbMocks.updateWhere.mockClear()
  dbMocks.updateReturning.mockReset()
  dbMocks.insert.mockClear()
  dbMocks.insertValues.mockReset()
  dbMocks.select.mockClear()
  dbMocks.selectFrom.mockClear()
  dbMocks.selectWhere.mockClear()
  dbMocks.selectLimit.mockReset()
  dbMocks.transaction.mockReset()
  dbMocks.transaction.mockImplementation(async fn => fn(dbMocks.tx))
})

describe("unsubscribeByToken", () => {
  it("unsubscribes an active subscriber, stamps unsubscribedAt and appends a consent row without storing raw token or raw IP", async () => {
    const tokenStore = createMemoryTokenStore()
    const unsubStore = createMemoryUnsubscribeStore([buildSubscriber()])
    const issued = await issueToken(SUBSCRIBER_ID, "unsubscribe", {
      now: BASE_TIME,
      env: TEST_ENV,
      store: tokenStore
    })

    const when = new Date("2027-03-14T12:30:00.000Z")
    const result = await unsubscribeByToken(issued.token, {
      channel: "one_click",
      ip: "203.0.113.42",
      userAgent: "MailClient/1.0",
      now: when,
      env: TEST_ENV,
      tokenStore,
      unsubscribeStore: unsubStore
    })

    expect(result).toEqual({ status: "unsubscribed" })

    const updated = unsubStore.subscribers.get(SUBSCRIBER_ID)
    expect(updated?.status).toBe("unsubscribed")
    expect(updated?.unsubscribedAt).toEqual(when)

    expect(unsubStore.consents).toHaveLength(1)
    const consent = unsubStore.consents[0]
    expect(consent.subscriberId).toBe(SUBSCRIBER_ID)
    expect(consent.event).toBe("unsubscribe")
    expect(consent.consentText).toBe(UNSUBSCRIBE_CONSENT_TEXT.one_click)
    expect(consent.consentVersion).toBe(UNSUBSCRIBE_CONSENT_VERSION)
    expect(consent.sourceUrl).toBe(UNSUBSCRIBE_SOURCE_URL.one_click)
    expect(consent.userAgent).toBe("MailClient/1.0")
    expect(consent.occurredAt).toEqual(when)
    expect(consent.ipHash).toMatch(/^[0-9a-f]{64}$/)
    expect(JSON.stringify(consent)).not.toContain(issued.token)
    expect(JSON.stringify(consent)).not.toContain("203.0.113.42")
  })

  it("unsubscribes a pending subscriber immediately", async () => {
    const tokenStore = createMemoryTokenStore()
    const unsubStore = createMemoryUnsubscribeStore([
      buildSubscriber({ status: "pending", confirmedAt: null })
    ])
    const issued = await issueToken(SUBSCRIBER_ID, "unsubscribe", {
      now: BASE_TIME,
      env: TEST_ENV,
      store: tokenStore
    })

    const result = await unsubscribeByToken(issued.token, {
      channel: "web",
      now: BASE_TIME,
      env: TEST_ENV,
      tokenStore,
      unsubscribeStore: unsubStore
    })

    expect(result).toEqual({ status: "unsubscribed" })
    expect(unsubStore.subscribers.get(SUBSCRIBER_ID)?.status).toBe(
      "unsubscribed"
    )
    expect(unsubStore.consents).toHaveLength(1)
    expect(unsubStore.consents[0].sourceUrl).toBe(UNSUBSCRIBE_SOURCE_URL.web)
  })

  it("is idempotent on repeat unsubscribe calls without altering unsubscribedAt or duplicating consent rows", async () => {
    const tokenStore = createMemoryTokenStore()
    const unsubStore = createMemoryUnsubscribeStore([buildSubscriber()])
    const issued = await issueToken(SUBSCRIBER_ID, "unsubscribe", {
      now: BASE_TIME,
      env: TEST_ENV,
      store: tokenStore
    })

    const firstTime = new Date("2027-03-14T12:00:00.000Z")
    const secondTime = new Date("2027-03-15T12:00:00.000Z")

    const first = await unsubscribeByToken(issued.token, {
      channel: "one_click",
      now: firstTime,
      env: TEST_ENV,
      tokenStore,
      unsubscribeStore: unsubStore
    })
    const second = await unsubscribeByToken(issued.token, {
      channel: "web",
      now: secondTime,
      env: TEST_ENV,
      tokenStore,
      unsubscribeStore: unsubStore
    })

    expect(first).toEqual({ status: "unsubscribed" })
    expect(second).toEqual({ status: "already_unsubscribed" })
    expect(unsubStore.subscribers.get(SUBSCRIBER_ID)?.unsubscribedAt).toEqual(
      firstTime
    )
    expect(unsubStore.consents).toHaveLength(1)
  })

  it("has no side effects for unknown tokens or tokens issued for confirm/preferences", async () => {
    const tokenStore = createMemoryTokenStore()
    const unsubStore = createMemoryUnsubscribeStore([buildSubscriber()])

    const confirmToken = await issueToken(SUBSCRIBER_ID, "confirm", {
      now: BASE_TIME,
      env: TEST_ENV,
      store: tokenStore
    })
    const prefsToken = await issueToken(SUBSCRIBER_ID, "preferences", {
      now: BASE_TIME,
      env: TEST_ENV,
      store: tokenStore
    })

    for (const token of [
      "not-a-real-token",
      "",
      confirmToken.token,
      prefsToken.token
    ]) {
      const result = await unsubscribeByToken(token, {
        channel: "one_click",
        now: BASE_TIME,
        env: TEST_ENV,
        tokenStore,
        unsubscribeStore: unsubStore
      })
      expect(result).toEqual({ status: "ignored" })
    }

    expect(unsubStore.subscribers.get(SUBSCRIBER_ID)?.status).toBe("active")
    expect(unsubStore.subscribers.get(SUBSCRIBER_ID)?.unsubscribedAt).toBeNull()
    expect(unsubStore.consents).toHaveLength(0)
  })

  it("preserves stricter suppression status while recording unsubscribedAt and one consent row", async () => {
    const tokenStore = createMemoryTokenStore()
    const unsubStore = createMemoryUnsubscribeStore([
      buildSubscriber({ status: "complained", unsubscribedAt: null })
    ])
    const issued = await issueToken(SUBSCRIBER_ID, "unsubscribe", {
      now: BASE_TIME,
      env: TEST_ENV,
      store: tokenStore
    })

    const first = await unsubscribeByToken(issued.token, {
      channel: "web",
      now: BASE_TIME,
      env: TEST_ENV,
      tokenStore,
      unsubscribeStore: unsubStore
    })
    const second = await unsubscribeByToken(issued.token, {
      channel: "web",
      now: new Date(BASE_TIME.getTime() + 60_000),
      env: TEST_ENV,
      tokenStore,
      unsubscribeStore: unsubStore
    })

    expect(first).toEqual({ status: "unsubscribed" })
    expect(second).toEqual({ status: "already_unsubscribed" })
    expect(unsubStore.subscribers.get(SUBSCRIBER_ID)?.status).toBe("complained")
    expect(unsubStore.subscribers.get(SUBSCRIBER_ID)?.unsubscribedAt).toEqual(
      BASE_TIME
    )
    expect(unsubStore.consents).toHaveLength(1)
  })
})

describe("drizzleUnsubscribeStore (mocked @/db/db)", () => {
  it("updates nl_subscribers and inserts nl_consents inside a transaction", async () => {
    const tokenStore = createMemoryTokenStore()
    const issued = await issueToken(SUBSCRIBER_ID, "unsubscribe", {
      now: BASE_TIME,
      env: TEST_ENV,
      store: tokenStore
    })

    dbMocks.updateReturning.mockResolvedValueOnce([{ id: SUBSCRIBER_ID }])
    dbMocks.insertValues.mockResolvedValueOnce(undefined)

    const result = await unsubscribeByToken(issued.token, {
      channel: "one_click",
      ip: "198.51.100.9",
      userAgent: "TestAgent/2.0",
      now: BASE_TIME,
      env: TEST_ENV,
      tokenStore
    })

    expect(result).toEqual({ status: "unsubscribed" })
    expect(dbMocks.transaction).toHaveBeenCalledTimes(1)
    expect(dbMocks.update).toHaveBeenCalledWith(nlSubscribersTable)
    expect(dbMocks.updateSet).toHaveBeenCalledWith({
      status: "unsubscribed",
      unsubscribedAt: BASE_TIME,
      updatedAt: BASE_TIME
    })
    expect(dbMocks.insert).toHaveBeenCalledWith(nlConsentsTable)
    const insertedConsent = dbMocks.insertValues.mock.calls[0]?.[0] as
      | InsertNlConsent
      | undefined
    expect(insertedConsent).toMatchObject({
      subscriberId: SUBSCRIBER_ID,
      event: "unsubscribe",
      consentText: UNSUBSCRIBE_CONSENT_TEXT.one_click,
      consentVersion: UNSUBSCRIBE_CONSENT_VERSION,
      sourceUrl: "/n/u/[token]",
      userAgent: "TestAgent/2.0",
      occurredAt: BASE_TIME
    })
    expect(JSON.stringify(insertedConsent)).not.toContain(issued.token)
    expect(JSON.stringify(insertedConsent)).not.toContain("198.51.100.9")
  })

  it("skips consent insert when subscriber is already unsubscribed", async () => {
    const tokenStore = createMemoryTokenStore()
    const issued = await issueToken(SUBSCRIBER_ID, "unsubscribe", {
      now: BASE_TIME,
      env: TEST_ENV,
      store: tokenStore
    })

    dbMocks.updateReturning.mockResolvedValueOnce([])
    dbMocks.selectLimit.mockResolvedValueOnce([
      {
        id: SUBSCRIBER_ID,
        status: "unsubscribed",
        unsubscribedAt: new Date("2027-03-10T00:00:00.000Z")
      }
    ])

    const result = await unsubscribeByToken(issued.token, {
      channel: "web",
      now: BASE_TIME,
      env: TEST_ENV,
      tokenStore
    })

    expect(result).toEqual({ status: "already_unsubscribed" })
    expect(dbMocks.insert).not.toHaveBeenCalled()
  })
})

describe("request metadata helpers", () => {
  it("extracts the first forwarded IP or x-real-ip", () => {
    expect(
      extractClientIp(
        new Headers({ "x-forwarded-for": "203.0.113.5, 10.0.0.1" })
      )
    ).toBe("203.0.113.5")
    expect(extractClientIp(new Headers({ "x-real-ip": "198.51.100.7" }))).toBe(
      "198.51.100.7"
    )
    expect(extractClientIp(new Headers())).toBeNull()
  })

  it("hashes client IPs with HMAC-SHA256 using configured secret and returns null outside tests if unset", () => {
    const expected = crypto
      .createHmac("sha256", TEST_SECRET)
      .update("nl_ip_hash:203.0.113.5", "utf8")
      .digest("hex")
    expect(hashClientIp("203.0.113.5", TEST_ENV)).toBe(expected)
    expect(hashClientIp("203.0.113.5", { NODE_ENV: "production" })).toBeNull()
    expect(hashClientIp("203.0.113.5", { NODE_ENV: "test" })).toMatch(
      /^[0-9a-f]{64}$/
    )
    expect(hashClientIp("", TEST_ENV)).toBeNull()
  })

  it("trims and caps user-agent strings", () => {
    expect(sanitizeUserAgent("  Browser/1.0  ")).toBe("Browser/1.0")
    expect(sanitizeUserAgent("   ")).toBeNull()
    expect(sanitizeUserAgent("a".repeat(1000))?.length).toBe(512)
  })
})
