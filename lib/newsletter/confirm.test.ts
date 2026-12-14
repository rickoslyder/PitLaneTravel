import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const dbMocks = vi.hoisted(() => {
  const selectFromResolved = vi.fn()
  const selectWhereResolved = vi.fn()
  const selectLimit = vi.fn()
  const selectWhere = vi.fn(() => ({
    limit: selectLimit,
    then: (
      onFulfilled: (value: unknown) => unknown,
      onRejected?: (reason: unknown) => unknown
    ) => Promise.resolve(selectWhereResolved()).then(onFulfilled, onRejected)
  }))
  const selectFrom = vi.fn((table?: unknown) => ({
    where: selectWhere,
    then: (
      onFulfilled: (value: unknown) => unknown,
      onRejected?: (reason: unknown) => unknown
    ) =>
      Promise.resolve(selectFromResolved(table)).then(onFulfilled, onRejected)
  }))
  const select = vi.fn(() => ({ from: selectFrom }))

  const insertReturning = vi.fn()
  const insertValues = vi.fn((_values?: unknown) => ({
    returning: insertReturning
  }))
  const insert = vi.fn((_table?: unknown) => ({ values: insertValues }))

  const updateReturning = vi.fn()
  const updateWhere = vi.fn(() => ({ returning: updateReturning }))
  const updateSet = vi.fn(() => ({ where: updateWhere }))
  const update = vi.fn((_table?: unknown) => ({ set: updateSet }))

  const deleteWhere = vi.fn()
  const del = vi.fn((_table?: unknown) => ({ where: deleteWhere }))

  const execute = vi.fn()
  const tx = { select, insert, update, delete: del, execute }
  const transaction = vi.fn(
    async <T>(fn: (txArg: typeof tx) => Promise<T>): Promise<T> => fn(tx)
  )

  return {
    selectFromResolved,
    selectWhereResolved,
    selectLimit,
    selectWhere,
    selectFrom,
    select,
    insertReturning,
    insertValues,
    insert,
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
    select: dbMocks.select,
    insert: dbMocks.insert,
    update: dbMocks.update,
    delete: dbMocks.del,
    execute: dbMocks.execute,
    transaction: dbMocks.transaction
  }
}))

import { circuitsTable } from "@/db/schema/circuits-schema"
import {
  nlConsentsTable,
  nlPreferencesTable,
  nlSubscribersTable,
  nlSuppressionsTable,
  nlTokensTable,
  type InsertNlConsent,
  type InsertNlToken,
  type SelectNlConsent,
  type SelectNlPreference,
  type SelectNlSubscriber,
  type SelectNlToken
} from "@/db/schema/newsletter-schema"
import {
  NEWSLETTER_CONFIRM_CONSENT_TEXT,
  NEWSLETTER_CONFIRM_SOURCE_URL,
  drizzleConfirmStore,
  executeNewsletterConfirmation,
  inspectConfirmToken,
  type ConfirmStore
} from "./confirm"
import {
  MAX_USER_AGENT_LENGTH,
  NEWSLETTER_CONSENT_VERSION,
  hashIpAddress
} from "./signup"
import {
  CONFIRM_TOKEN_TTL_MS,
  consumeToken,
  hashToken,
  issueToken,
  type TokenPurpose,
  type TokenStore
} from "./tokens"

const BASE_TIME = new Date("2027-03-13T15:00:00.000Z")
const CONFIRM_TIME = new Date("2027-03-13T16:00:00.000Z")
const TOKEN_SECRET = "test-confirm-token-pepper-value"
const IP_HASH_SALT = "test-confirm-ip-hash-salt-value"
const RAW_IP = "203.0.113.55"
const TEST_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"
const SUBSCRIBER_ID = "11111111-1111-4111-8111-111111111111"

const ENABLED_ENV: Record<string, string | undefined> = {
  NODE_ENV: "production",
  NEWSLETTER_SIGNUP_ENABLED: "true",
  NEWSLETTER_TOKEN_SECRET: TOKEN_SECRET,
  NEWSLETTER_IP_HASH_SALT: IP_HASH_SALT
}

interface MemoryConfirmStore extends ConfirmStore {
  subscribers: SelectNlSubscriber[]
  consents: SelectNlConsent[]
  preferences: SelectNlPreference[]
  tokens: SelectNlToken[]
  suppressions: Set<string>
  circuitNames: Map<string, string>
  tokenStore: TokenStore
  transactionCalls: number
}

function createPendingSubscriber(
  overrides: Partial<SelectNlSubscriber> = {}
): SelectNlSubscriber {
  return {
    id: SUBSCRIBER_ID,
    email: "fan@example.test",
    userId: null,
    status: "pending",
    confirmedAt: null,
    unsubscribedAt: null,
    frequencyInstant: false,
    frequencyWeekly: true,
    frequencyMonthly: false,
    canaryBucket: 42,
    countryHint: "GB",
    createdAt: BASE_TIME,
    updatedAt: BASE_TIME,
    ...overrides
  }
}

function createMemoryConfirmStore(): MemoryConfirmStore {
  const subscribers: SelectNlSubscriber[] = []
  const consents: SelectNlConsent[] = []
  const preferences: SelectNlPreference[] = []
  const tokens: SelectNlToken[] = []
  const suppressions = new Set<string>()
  const circuitNames = new Map<string, string>([
    ["circuit-de-spa-francorchamps", "Circuit de Spa-Francorchamps"],
    ["silverstone-circuit", "Silverstone Circuit"]
  ])
  let seq = 0

  const nextId = () => {
    seq += 1
    return `00000000-0000-4000-8000-${String(seq).padStart(12, "0")}`
  }

  const tokenStore: TokenStore = {
    async insert(row: InsertNlToken) {
      const created: SelectNlToken = {
        id: nextId(),
        subscriberId: row.subscriberId,
        purpose: row.purpose,
        tokenHash: row.tokenHash,
        expiresAt: row.expiresAt ?? null,
        usedAt: row.usedAt ?? null,
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      }
      tokens.push(created)
      return created
    },
    async findByHash(tokenHash) {
      return tokens.find(t => t.tokenHash === tokenHash) ?? null
    },
    async markUsedIfUnused(id, purpose, usedAt) {
      const target = tokens.find(
        t => t.id === id && t.purpose === purpose && t.usedAt === null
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
      for (let i = tokens.length - 1; i >= 0; i -= 1) {
        if (
          tokens[i].subscriberId === subscriberId &&
          tokens[i].purpose === purpose
        ) {
          tokens.splice(i, 1)
        }
      }
      return this.insert(nextRow)
    }
  }

  const store: MemoryConfirmStore = {
    subscribers,
    consents,
    preferences,
    tokens,
    suppressions,
    circuitNames,
    tokenStore,
    transactionCalls: 0,

    async findTokenByHash(tokenHash) {
      return tokens.find(t => t.tokenHash === tokenHash) ?? null
    },

    async findSubscriberById(subscriberId) {
      return subscribers.find(s => s.id === subscriberId) ?? null
    },

    async isEmailSuppressed(normalizedEmail) {
      return suppressions.has(normalizedEmail)
    },

    async withConfirmTransaction(fn) {
      store.transactionCalls += 1
      const subSnap = subscribers.map(s => ({ ...s }))
      const consentSnap = consents.map(c => ({ ...c }))
      const tokenSnap = tokens.map(t => ({ ...t }))

      try {
        return await fn({
          async findSubscriberById(subscriberId) {
            return subscribers.find(s => s.id === subscriberId) ?? null
          },
          async isEmailSuppressed(normalizedEmail) {
            return suppressions.has(normalizedEmail)
          },
          async activateSubscriber(subscriberId, confirmedAt) {
            const sub = subscribers.find(
              s => s.id === subscriberId && s.status === "pending"
            )
            if (!sub) return null
            sub.status = "active"
            sub.confirmedAt = confirmedAt
            sub.unsubscribedAt = null
            sub.updatedAt = confirmedAt
            return { ...sub }
          },
          async insertConsent(row: InsertNlConsent) {
            const created: SelectNlConsent = {
              id: nextId(),
              subscriberId: row.subscriberId,
              event: row.event,
              consentText: row.consentText,
              consentVersion: row.consentVersion ?? null,
              sourceUrl: row.sourceUrl ?? null,
              ipHash: row.ipHash ?? null,
              userAgent: row.userAgent ?? null,
              occurredAt: row.occurredAt ?? CONFIRM_TIME,
              createdAt: CONFIRM_TIME
            }
            consents.push(created)
            return created
          },
          async listPreferenceTopicKeys(subscriberId) {
            return preferences
              .filter(p => p.subscriberId === subscriberId)
              .map(p => p.topicKey)
          },
          async listCircuitNamesBySlug() {
            return circuitNames
          },
          tokenStore
        })
      } catch (error) {
        subscribers.splice(0, subscribers.length, ...subSnap)
        consents.splice(0, consents.length, ...consentSnap)
        tokens.splice(0, tokens.length, ...tokenSnap)
        throw error
      }
    }
  }

  return store
}

function createLogSpies() {
  return {
    log: vi.spyOn(console, "log").mockImplementation(() => undefined),
    info: vi.spyOn(console, "info").mockImplementation(() => undefined),
    warn: vi.spyOn(console, "warn").mockImplementation(() => undefined),
    error: vi.spyOn(console, "error").mockImplementation(() => undefined)
  }
}

function combinedLogs(spies: ReturnType<typeof createLogSpies>): string {
  return Object.values(spies)
    .flatMap(spy => spy.mock.calls)
    .map(args =>
      args
        .map(arg => (typeof arg === "string" ? arg : JSON.stringify(arg)))
        .join(" ")
    )
    .join("\n")
}

beforeEach(() => {
  vi.restoreAllMocks()
  dbMocks.selectFromResolved.mockReset()
  dbMocks.selectWhereResolved.mockReset()
  dbMocks.selectLimit.mockReset()
  dbMocks.selectWhere.mockClear()
  dbMocks.selectFrom.mockClear()
  dbMocks.select.mockClear()
  dbMocks.insertReturning.mockReset()
  dbMocks.insertValues.mockClear()
  dbMocks.insert.mockClear()
  dbMocks.updateReturning.mockReset()
  dbMocks.updateWhere.mockClear()
  dbMocks.updateSet.mockClear()
  dbMocks.update.mockClear()
  dbMocks.deleteWhere.mockReset()
  dbMocks.del.mockClear()
  dbMocks.execute.mockReset()
  dbMocks.transaction.mockReset()
  dbMocks.transaction.mockImplementation(async fn => fn(dbMocks.tx))
})

describe("feature flag gate (NEWSLETTER_SIGNUP_ENABLED)", () => {
  it("returns disabled and touches nothing when NEWSLETTER_SIGNUP_ENABLED is off", async () => {
    const store = createMemoryConfirmStore()
    store.subscribers.push(createPendingSubscriber())
    const issued = await issueToken(SUBSCRIBER_ID, "confirm", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: store.tokenStore
    })

    for (const flag of [undefined, "", "false", "TRUE", "1"]) {
      const env: Record<string, string | undefined> = {
        NODE_ENV: "production",
        NEWSLETTER_TOKEN_SECRET: TOKEN_SECRET,
        ...(flag !== undefined ? { NEWSLETTER_SIGNUP_ENABLED: flag } : {})
      }

      await expect(
        inspectConfirmToken(issued.token, { now: CONFIRM_TIME, env, store })
      ).resolves.toBe("disabled")
      await expect(
        executeNewsletterConfirmation(issued.token, {
          now: CONFIRM_TIME,
          env,
          store
        })
      ).resolves.toEqual({ status: "disabled" })
    }

    expect(store.transactionCalls).toBe(0)
    expect(store.subscribers[0].status).toBe("pending")
    expect(store.tokens[0].usedAt).toBeNull()
    expect(store.consents).toHaveLength(0)
  })
})

describe("GET inspection vs POST confirmation (email-scanner prefetch protection)", () => {
  it("inspectConfirmToken does not consume the token or mutate state, while executeNewsletterConfirmation activates the subscriber and issues a preferences token", async () => {
    const spies = createLogSpies()
    const store = createMemoryConfirmStore()
    store.subscribers.push(
      createPendingSubscriber({
        frequencyInstant: true,
        frequencyWeekly: true
      })
    )
    store.preferences.push(
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
        subscriberId: SUBSCRIBER_ID,
        topicKey: "series:f1",
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
        subscriberId: SUBSCRIBER_ID,
        topicKey: "circuit:circuit-de-spa-francorchamps",
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      }
    )

    const confirmIssued = await issueToken(SUBSCRIBER_ID, "confirm", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: store.tokenStore
    })

    for (let i = 0; i < 3; i += 1) {
      await expect(
        inspectConfirmToken(confirmIssued.token, {
          now: CONFIRM_TIME,
          env: ENABLED_ENV,
          store
        })
      ).resolves.toBe("ready")
    }

    expect(store.transactionCalls).toBe(0)
    expect(store.tokens).toHaveLength(1)
    expect(store.tokens[0].usedAt).toBeNull()
    expect(store.subscribers[0].status).toBe("pending")
    expect(store.subscribers[0].confirmedAt).toBeNull()
    expect(store.consents).toHaveLength(0)

    const longUa = `${TEST_UA} ${"A".repeat(400)}`
    const result = await executeNewsletterConfirmation(confirmIssued.token, {
      ip: RAW_IP,
      userAgent: longUa,
      now: CONFIRM_TIME,
      env: ENABLED_ENV,
      store
    })

    expect(result.status).toBe("confirmed")
    if (result.status !== "confirmed") throw new Error("expected confirmed")

    expect(result.topicLabels).toEqual([
      "Formula 1",
      "Circuit de Spa-Francorchamps"
    ])
    expect(result.frequencyInstant).toBe(true)
    expect(result.frequencyWeekly).toBe(true)
    expect(result.preferencesUrl).toMatch(
      /^\/n\/preferences\/[A-Za-z0-9_-]{43}$/
    )
    expect(result.preferencesUrl).not.toContain("utm_")

    expect(store.subscribers[0].status).toBe("active")
    expect(store.subscribers[0].confirmedAt).toEqual(CONFIRM_TIME)
    expect(store.subscribers[0].unsubscribedAt).toBeNull()

    expect(store.consents).toHaveLength(1)
    const consent = store.consents[0]
    expect(consent.subscriberId).toBe(SUBSCRIBER_ID)
    expect(consent.event).toBe("confirm")
    expect(consent.consentText).toBe(NEWSLETTER_CONFIRM_CONSENT_TEXT)
    expect(consent.consentVersion).toBe(NEWSLETTER_CONSENT_VERSION)
    expect(consent.sourceUrl).toBe(NEWSLETTER_CONFIRM_SOURCE_URL)
    expect(consent.sourceUrl).not.toContain(confirmIssued.token)
    expect(consent.ipHash).toBe(hashIpAddress(RAW_IP, ENABLED_ENV))
    expect(consent.ipHash).not.toContain(RAW_IP)
    expect(consent.userAgent).toHaveLength(MAX_USER_AGENT_LENGTH)
    expect(consent.occurredAt).toEqual(CONFIRM_TIME)

    const confirmRow = store.tokens.find(t => t.purpose === "confirm")!
    expect(confirmRow.usedAt).toEqual(CONFIRM_TIME)

    const prefsRawToken = result.preferencesUrl.replace("/n/preferences/", "")
    const prefsRow = store.tokens.find(t => t.purpose === "preferences")!
    expect(prefsRow.tokenHash).toBe(hashToken(prefsRawToken, ENABLED_ENV))
    expect(prefsRow.expiresAt).toBeNull()
    expect(JSON.stringify(store.tokens)).not.toContain(prefsRawToken)

    await expect(
      consumeToken(prefsRawToken, "preferences", {
        now: CONFIRM_TIME,
        env: ENABLED_ENV,
        store: store.tokenStore
      })
    ).resolves.toMatchObject({
      status: "valid",
      subscriberId: SUBSCRIBER_ID,
      purpose: "preferences"
    })

    const logs = combinedLogs(spies)
    expect(logs).not.toContain(confirmIssued.token)
    expect(logs).not.toContain(prefsRawToken)
    expect(logs).not.toContain("fan@example.test")
    expect(logs).not.toContain(RAW_IP)
    expect(logs).not.toContain(TOKEN_SECRET)
    expect(logs).not.toContain(IP_HASH_SALT)
  })
})

describe("reused, expired, unknown and blocked confirm token states", () => {
  it("reports used on replay and changes nothing", async () => {
    createLogSpies()
    const store = createMemoryConfirmStore()
    store.subscribers.push(createPendingSubscriber())
    const issued = await issueToken(SUBSCRIBER_ID, "confirm", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: store.tokenStore
    })

    const first = await executeNewsletterConfirmation(issued.token, {
      now: CONFIRM_TIME,
      env: ENABLED_ENV,
      store
    })
    expect(first.status).toBe("confirmed")

    const prefsHashBefore = store.tokens.find(
      t => t.purpose === "preferences"
    )!.tokenHash

    const inspectAfter = await inspectConfirmToken(issued.token, {
      now: new Date(CONFIRM_TIME.getTime() + 60_000),
      env: ENABLED_ENV,
      store
    })
    expect(inspectAfter).toBe("used")

    const replay = await executeNewsletterConfirmation(issued.token, {
      now: new Date(CONFIRM_TIME.getTime() + 60_000),
      env: ENABLED_ENV,
      store
    })
    expect(replay).toEqual({ status: "used" })
    expect(store.consents).toHaveLength(1)
    expect(store.subscribers[0].confirmedAt).toEqual(CONFIRM_TIME)
    expect(store.tokens.find(t => t.purpose === "preferences")!.tokenHash).toBe(
      prefsHashBefore
    )
  })

  it("reports expired at and after 7 days and changes nothing", async () => {
    createLogSpies()
    const store = createMemoryConfirmStore()
    store.subscribers.push(createPendingSubscriber())
    const issued = await issueToken(SUBSCRIBER_ID, "confirm", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: store.tokenStore
    })

    const atExpiry = new Date(BASE_TIME.getTime() + CONFIRM_TOKEN_TTL_MS)
    await expect(
      inspectConfirmToken(issued.token, {
        now: atExpiry,
        env: ENABLED_ENV,
        store
      })
    ).resolves.toBe("expired")

    await expect(
      executeNewsletterConfirmation(issued.token, {
        now: atExpiry,
        env: ENABLED_ENV,
        store
      })
    ).resolves.toEqual({ status: "expired" })

    expect(store.subscribers[0].status).toBe("pending")
    expect(store.subscribers[0].confirmedAt).toBeNull()
    expect(store.tokens[0].usedAt).toBeNull()
    expect(store.consents).toHaveLength(0)
    expect(store.tokens.filter(t => t.purpose === "preferences")).toHaveLength(
      0
    )
  })

  it("reports unknown for nonexistent, empty, wrong-purpose or differently-peppered tokens and changes nothing", async () => {
    createLogSpies()
    const store = createMemoryConfirmStore()
    store.subscribers.push(createPendingSubscriber())
    const prefsToken = await issueToken(SUBSCRIBER_ID, "preferences", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: store.tokenStore
    })
    const unsubToken = await issueToken(SUBSCRIBER_ID, "unsubscribe", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: store.tokenStore
    })

    for (const candidate of [
      "",
      "not-a-known-token",
      "a".repeat(600),
      prefsToken.token,
      unsubToken.token
    ]) {
      await expect(
        inspectConfirmToken(candidate, {
          now: CONFIRM_TIME,
          env: ENABLED_ENV,
          store
        })
      ).resolves.toBe("unknown")

      await expect(
        executeNewsletterConfirmation(candidate, {
          now: CONFIRM_TIME,
          env: ENABLED_ENV,
          store
        })
      ).resolves.toEqual({ status: "unknown" })
    }

    expect(store.subscribers[0].status).toBe("pending")
    expect(store.consents).toHaveLength(0)
  })

  it("refuses to activate unsubscribed, bounced, complained or suppressed subscribers and rolls back token usage", async () => {
    createLogSpies()

    for (const status of [
      "unsubscribed",
      "bounced",
      "complained",
      "suppressed"
    ] as const) {
      const store = createMemoryConfirmStore()
      store.subscribers.push(createPendingSubscriber({ status }))
      const issued = await issueToken(SUBSCRIBER_ID, "confirm", {
        now: BASE_TIME,
        env: ENABLED_ENV,
        store: store.tokenStore
      })

      await expect(
        inspectConfirmToken(issued.token, {
          now: CONFIRM_TIME,
          env: ENABLED_ENV,
          store
        })
      ).resolves.toBe("unknown")

      await expect(
        executeNewsletterConfirmation(issued.token, {
          now: CONFIRM_TIME,
          env: ENABLED_ENV,
          store
        })
      ).resolves.toEqual({ status: "unknown" })

      expect(store.subscribers[0].status).toBe(status)
      expect(store.tokens[0].usedAt).toBeNull()
      expect(store.consents).toHaveLength(0)
    }

    const suppressedListStore = createMemoryConfirmStore()
    suppressedListStore.subscribers.push(createPendingSubscriber())
    suppressedListStore.suppressions.add("fan@example.test")
    const issued = await issueToken(SUBSCRIBER_ID, "confirm", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: suppressedListStore.tokenStore
    })

    await expect(
      inspectConfirmToken(issued.token, {
        now: CONFIRM_TIME,
        env: ENABLED_ENV,
        store: suppressedListStore
      })
    ).resolves.toBe("unknown")

    await expect(
      executeNewsletterConfirmation(issued.token, {
        now: CONFIRM_TIME,
        env: ENABLED_ENV,
        store: suppressedListStore
      })
    ).resolves.toEqual({ status: "unknown" })

    expect(suppressedListStore.subscribers[0].status).toBe("pending")
    expect(suppressedListStore.tokens[0].usedAt).toBeNull()
    expect(suppressedListStore.consents).toHaveLength(0)
  })

  it("treats an already-active subscriber as used without writing a second confirm consent row", async () => {
    createLogSpies()
    const store = createMemoryConfirmStore()
    store.subscribers.push(
      createPendingSubscriber({
        status: "active",
        confirmedAt: BASE_TIME
      })
    )
    const issued = await issueToken(SUBSCRIBER_ID, "confirm", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: store.tokenStore
    })

    await expect(
      inspectConfirmToken(issued.token, {
        now: CONFIRM_TIME,
        env: ENABLED_ENV,
        store
      })
    ).resolves.toBe("used")

    await expect(
      executeNewsletterConfirmation(issued.token, {
        now: CONFIRM_TIME,
        env: ENABLED_ENV,
        store
      })
    ).resolves.toEqual({ status: "used" })

    expect(store.consents).toHaveLength(0)
    expect(store.subscribers[0].confirmedAt).toEqual(BASE_TIME)
  })

  it("fails cleanly with unavailable when NEWSLETTER_TOKEN_SECRET is missing outside tests", async () => {
    const spies = createLogSpies()
    const store = createMemoryConfirmStore()

    const env = {
      NODE_ENV: "production",
      NEWSLETTER_SIGNUP_ENABLED: "true"
    }

    await expect(
      inspectConfirmToken("some-token", { now: CONFIRM_TIME, env, store })
    ).resolves.toBe("unavailable")
    await expect(
      executeNewsletterConfirmation("some-token", {
        now: CONFIRM_TIME,
        env,
        store
      })
    ).resolves.toEqual({ status: "unavailable" })

    expect(store.transactionCalls).toBe(0)
    const logs = combinedLogs(spies)
    expect(logs).toContain("config_error")
    expect(logs).not.toContain("some-token")
  })
})

describe("default Drizzle confirm store (mocked @/db/db)", () => {
  it("inspects read-only via select and confirms inside a single Drizzle transaction", async () => {
    createLogSpies()
    const rawToken = "valid-drizzle-confirm-token-value"
    const tokenRow: SelectNlToken = {
      id: "22222222-2222-4222-8222-222222222222",
      subscriberId: SUBSCRIBER_ID,
      purpose: "confirm",
      tokenHash: hashToken(rawToken, ENABLED_ENV),
      expiresAt: new Date(BASE_TIME.getTime() + CONFIRM_TOKEN_TTL_MS),
      usedAt: null,
      createdAt: BASE_TIME,
      updatedAt: BASE_TIME
    }
    const pendingSub = createPendingSubscriber()

    dbMocks.selectLimit
      .mockResolvedValueOnce([tokenRow])
      .mockResolvedValueOnce([pendingSub])
      .mockResolvedValueOnce([])

    const inspected = await inspectConfirmToken(rawToken, {
      now: CONFIRM_TIME,
      env: ENABLED_ENV,
      store: drizzleConfirmStore
    })
    expect(inspected).toBe("ready")
    expect(dbMocks.update).not.toHaveBeenCalled()
    expect(dbMocks.insert).not.toHaveBeenCalled()
    expect(dbMocks.transaction).not.toHaveBeenCalled()

    dbMocks.selectLimit
      .mockResolvedValueOnce([tokenRow])
      .mockResolvedValueOnce([pendingSub])
      .mockResolvedValueOnce([])
    dbMocks.updateReturning
      .mockResolvedValueOnce([{ id: tokenRow.id }])
      .mockResolvedValueOnce([
        { ...pendingSub, status: "active", confirmedAt: CONFIRM_TIME }
      ])
    dbMocks.insertReturning.mockImplementation(async () => {
      const table = dbMocks.insert.mock.calls.at(-1)?.[0]
      const values = dbMocks.insertValues.mock.calls.at(-1)?.[0] as Record<
        string,
        unknown
      >
      if (table === nlConsentsTable) {
        return [{ id: "33333333-3333-4333-8333-333333333333", ...values }]
      }
      if (table === nlTokensTable) {
        return [
          {
            id: "44444444-4444-4444-8444-444444444444",
            subscriberId: values.subscriberId,
            purpose: values.purpose,
            tokenHash: values.tokenHash,
            expiresAt: null,
            usedAt: null,
            createdAt: CONFIRM_TIME,
            updatedAt: CONFIRM_TIME
          }
        ]
      }
      return []
    })
    dbMocks.selectWhereResolved.mockResolvedValueOnce([
      { topicKey: "series:f1" },
      { topicKey: "circuit:circuit-de-spa-francorchamps" }
    ])
    dbMocks.selectFromResolved.mockImplementation(table => {
      if (table === circuitsTable) {
        return [{ name: "Circuit de Spa-Francorchamps" }]
      }
      return []
    })

    const confirmed = await executeNewsletterConfirmation(rawToken, {
      ip: RAW_IP,
      userAgent: TEST_UA,
      now: CONFIRM_TIME,
      env: ENABLED_ENV,
      store: drizzleConfirmStore
    })

    expect(confirmed.status).toBe("confirmed")
    if (confirmed.status !== "confirmed") throw new Error("expected confirmed")
    expect(confirmed.topicLabels).toEqual([
      "Formula 1",
      "Circuit de Spa-Francorchamps"
    ])
    expect(confirmed.preferencesUrl).toMatch(/^\/n\/preferences\//)

    expect(dbMocks.transaction).toHaveBeenCalledTimes(1)
    expect(dbMocks.selectFrom).toHaveBeenCalledWith(nlTokensTable)
    expect(dbMocks.selectFrom).toHaveBeenCalledWith(nlSubscribersTable)
    expect(dbMocks.selectFrom).toHaveBeenCalledWith(nlSuppressionsTable)
    expect(dbMocks.selectFrom).toHaveBeenCalledWith(nlPreferencesTable)
    expect(dbMocks.selectFrom).toHaveBeenCalledWith(circuitsTable)
    expect(dbMocks.update).toHaveBeenCalledWith(nlTokensTable)
    expect(dbMocks.update).toHaveBeenCalledWith(nlSubscribersTable)
    expect(dbMocks.insert).toHaveBeenCalledWith(nlConsentsTable)
    expect(dbMocks.insert).toHaveBeenCalledWith(nlTokensTable)
    expect(dbMocks.del).toHaveBeenCalledWith(nlTokensTable)
  })
})
