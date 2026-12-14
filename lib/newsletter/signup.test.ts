import crypto from "node:crypto"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const dbMocks = vi.hoisted(() => {
  const selectFromResolved = vi.fn()
  const selectLimit = vi.fn()
  const selectWhere = vi.fn(() => ({ limit: selectLimit }))
  const selectFrom = vi.fn((table?: unknown) => {
    const chain = {
      where: selectWhere,
      then: (
        onFulfilled: (value: unknown) => unknown,
        onRejected?: (reason: unknown) => unknown
      ) =>
        Promise.resolve(selectFromResolved(table)).then(onFulfilled, onRejected)
    }
    return chain
  })
  const select = vi.fn(() => ({ from: selectFrom }))

  const insertReturning = vi.fn()
  const insertValues = vi.fn((_values?: unknown) => ({
    returning: insertReturning,
    then: (
      onFulfilled: (value: unknown) => unknown,
      onRejected?: (reason: unknown) => unknown
    ) => Promise.resolve(undefined).then(onFulfilled, onRejected)
  }))
  const insert = vi.fn((_table?: unknown) => ({ values: insertValues }))

  const updateReturning = vi.fn()
  const updateWhere = vi.fn(() => ({ returning: updateReturning }))
  const updateSet = vi.fn(() => ({ where: updateWhere }))
  const update = vi.fn(() => ({ set: updateSet }))

  const deleteWhere = vi.fn()
  const del = vi.fn(() => ({ where: deleteWhere }))

  const execute = vi.fn()

  const tx = {
    select,
    insert,
    update,
    delete: del,
    execute
  }

  const transaction = vi.fn(
    async <T>(fn: (txArg: typeof tx) => Promise<T>): Promise<T> => fn(tx)
  )

  return {
    selectFromResolved,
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

import { MissingServerEnvError } from "@/config/server-env"
import { circuitsTable } from "@/db/schema/circuits-schema"
import {
  nlConsentsTable,
  nlPreferencesTable,
  nlSubscribersTable,
  nlSuppressionsTable,
  nlTokensTable,
  type InsertNlConsent,
  type InsertNlSubscriber,
  type InsertNlToken,
  type SelectNlConsent,
  type SelectNlPreference,
  type SelectNlSubscriber,
  type SelectNlToken
} from "@/db/schema/newsletter-schema"
import {
  ConfirmationEmailNotWiredError,
  NewsletterSignupDisabledError,
  createNoopConfirmationEmailSender,
  sendConfirmationEmail,
  unconfiguredConfirmationEmailSender,
  type ConfirmationEmailSender
} from "./confirmation-email"
import {
  MAX_TOPIC_KEYS,
  MAX_USER_AGENT_LENGTH,
  NEWSLETTER_CONSENT_TEXT,
  NEWSLETTER_CONSENT_VERSION,
  NEWSLETTER_HONEYPOT_FIELD,
  NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
  NEWSLETTER_SIGNUP_DISABLED_RESPONSE,
  canaryBucketForSubscriberId,
  createSignupRateLimiter,
  drizzleSignupStore,
  executeNewsletterSignup,
  hashEmailForRateLimit,
  hashIpAddress,
  normalizeAndValidateEmail,
  parseSignupFormData,
  sanitizeCountryHint,
  sanitizeSourceUrl,
  sanitizeUserAgent,
  type NewsletterSignupInput,
  type PendingSubscriberUpdate,
  type SignupStore
} from "./signup"
import {
  CONFIRM_TOKEN_TTL_MS,
  consumeToken,
  hashToken,
  type TokenPurpose,
  type TokenStore
} from "./tokens"

const BASE_TIME = new Date("2027-03-13T15:00:00.000Z")
const IP_HASH_SALT = "test-ip-hash-salt-secret-value"
const TOKEN_SECRET = "test-token-pepper-secret-value"
const RAW_IP = "203.0.113.42"
const RAW_EMAIL = "Fan.Reader+f1@Example.TEST"
const NORMALIZED_EMAIL = "fan.reader+f1@example.test"
const TEST_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"

const ENABLED_ENV: Record<string, string | undefined> = {
  NODE_ENV: "production",
  NEWSLETTER_SIGNUP_ENABLED: "true",
  NEWSLETTER_IP_HASH_SALT: IP_HASH_SALT,
  NEWSLETTER_TOKEN_SECRET: TOKEN_SECRET
}

const VALID_CIRCUITS = new Set([
  "circuit-de-spa-francorchamps",
  "silverstone-circuit",
  "circuit-de-monaco",
  "indianapolis-motor-speedway"
])

interface MemorySignupStore extends SignupStore {
  subscribers: SelectNlSubscriber[]
  consents: SelectNlConsent[]
  preferences: SelectNlPreference[]
  tokens: SelectNlToken[]
  suppressions: Set<string>
  circuitSlugs: Set<string>
  listCircuitCalls: number
  transactionCalls: number
}

function createMemorySignupStore(
  circuitSlugs: Iterable<string> = VALID_CIRCUITS
): MemorySignupStore {
  const subscribers: SelectNlSubscriber[] = []
  const consents: SelectNlConsent[] = []
  const preferences: SelectNlPreference[] = []
  const tokens: SelectNlToken[] = []
  const suppressions = new Set<string>()
  const validCircuits = new Set(circuitSlugs)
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

    async findByHash(tokenHash: string) {
      return tokens.find(t => t.tokenHash === tokenHash) ?? null
    },

    async markUsedIfUnused(id: string, purpose: TokenPurpose, usedAt: Date) {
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

  const store: MemorySignupStore = {
    subscribers,
    consents,
    preferences,
    tokens,
    suppressions,
    circuitSlugs: validCircuits,
    listCircuitCalls: 0,
    transactionCalls: 0,

    async listValidCircuitSlugs() {
      store.listCircuitCalls += 1
      return validCircuits
    },

    async withEmailTransaction(_email, fn) {
      store.transactionCalls += 1
      return fn({
        async isEmailSuppressed(normalizedEmail) {
          return suppressions.has(normalizedEmail)
        },

        async findSubscriberByEmail(normalizedEmail) {
          return (
            subscribers.find(s => s.email.toLowerCase() === normalizedEmail) ??
            null
          )
        },

        async createPendingSubscriber(row: InsertNlSubscriber) {
          const created: SelectNlSubscriber = {
            id: row.id ?? nextId(),
            email: row.email,
            userId: row.userId ?? null,
            status: row.status ?? "pending",
            confirmedAt: row.confirmedAt ?? null,
            unsubscribedAt: row.unsubscribedAt ?? null,
            frequencyInstant: row.frequencyInstant ?? false,
            frequencyWeekly: row.frequencyWeekly ?? false,
            frequencyMonthly: row.frequencyMonthly ?? false,
            canaryBucket: row.canaryBucket ?? null,
            countryHint: row.countryHint ?? null,
            createdAt: BASE_TIME,
            updatedAt: BASE_TIME
          }
          subscribers.push(created)
          return created
        },

        async updateSubscriberToPending(
          subscriberId: string,
          patch: PendingSubscriberUpdate
        ) {
          const existing = subscribers.find(s => s.id === subscriberId)
          if (!existing) throw new Error("Subscriber not found")
          existing.status = "pending"
          existing.confirmedAt = null
          existing.unsubscribedAt = null
          existing.userId = patch.userId
          existing.frequencyInstant = patch.frequencyInstant
          existing.frequencyWeekly = patch.frequencyWeekly
          existing.frequencyMonthly = false
          existing.canaryBucket = patch.canaryBucket
          existing.countryHint = patch.countryHint
          existing.updatedAt = new Date(BASE_TIME.getTime() + 1000)
          return { ...existing }
        },

        async setPreferences(subscriberId, topicKeys, replaceExisting) {
          if (replaceExisting) {
            for (let i = preferences.length - 1; i >= 0; i -= 1) {
              if (preferences[i].subscriberId === subscriberId) {
                preferences.splice(i, 1)
              }
            }
          }
          for (const topicKey of topicKeys) {
            preferences.push({
              id: nextId(),
              subscriberId,
              topicKey,
              createdAt: BASE_TIME,
              updatedAt: BASE_TIME
            })
          }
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
            occurredAt: row.occurredAt ?? BASE_TIME,
            createdAt: BASE_TIME
          }
          consents.push(created)
          return created
        },

        tokenStore
      })
    }
  }

  return store
}

function createRecordingSender() {
  const sent: Array<{ subscriber: SelectNlSubscriber; rawToken: string }> = []
  const sender: ConfirmationEmailSender = {
    async sendConfirmationEmail(subscriber, rawToken) {
      sent.push({ subscriber, rawToken })
    }
  }
  return { sender, sent }
}

function createLogSpies() {
  return {
    log: vi.spyOn(console, "log").mockImplementation(() => undefined),
    info: vi.spyOn(console, "info").mockImplementation(() => undefined),
    warn: vi.spyOn(console, "warn").mockImplementation(() => undefined),
    error: vi.spyOn(console, "error").mockImplementation(() => undefined),
    debug: vi.spyOn(console, "debug").mockImplementation(() => undefined)
  }
}

function combinedLogOutput(spies: ReturnType<typeof createLogSpies>): string {
  return Object.values(spies)
    .flatMap(spy => spy.mock.calls)
    .map(args =>
      args
        .map(arg => {
          if (typeof arg === "string") return arg
          try {
            return JSON.stringify(arg)
          } catch {
            return String(arg)
          }
        })
        .join(" ")
    )
    .join("\n")
}

function validInput(
  overrides: Partial<NewsletterSignupInput> = {}
): NewsletterSignupInput {
  return {
    email: RAW_EMAIL,
    topicKeys: [
      "series:f1",
      "circuit:circuit-de-spa-francorchamps",
      "type:on-sale"
    ],
    frequencyWeekly: true,
    frequencyInstant: false,
    consent: true,
    sourceUrl: "/circuits/circuit-de-spa-francorchamps",
    honeypot: "",
    ...overrides
  }
}

beforeEach(() => {
  vi.restoreAllMocks()
  dbMocks.selectFromResolved.mockReset()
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
  it("returns the exact stub message and does nothing when the flag is unset or not strictly 'true'", async () => {
    const spies = createLogSpies()
    const store = createMemorySignupStore()
    const { sender, sent } = createRecordingSender()
    const rateLimiter = createSignupRateLimiter()
    const checkIpSpy = vi.spyOn(rateLimiter, "checkIpHash")
    const checkEmailSpy = vi.spyOn(rateLimiter, "checkEmail")

    for (const flagValue of [
      undefined,
      "",
      "false",
      "TRUE",
      "1",
      "yes",
      " true "
    ]) {
      const env: Record<string, string | undefined> =
        flagValue === undefined ? {} : { NEWSLETTER_SIGNUP_ENABLED: flagValue }

      const result = await executeNewsletterSignup(validInput(), {
        env,
        store,
        rateLimiter,
        confirmationEmailSender: sender,
        ip: RAW_IP,
        userAgent: TEST_UA,
        now: BASE_TIME
      })

      expect(result).toEqual(NEWSLETTER_SIGNUP_DISABLED_RESPONSE)
      expect(result).toEqual({
        success: false,
        message: "Newsletter signup is not available yet.",
        validating: false
      })
    }

    expect(store.transactionCalls).toBe(0)
    expect(store.listCircuitCalls).toBe(0)
    expect(store.subscribers).toHaveLength(0)
    expect(store.consents).toHaveLength(0)
    expect(store.preferences).toHaveLength(0)
    expect(store.tokens).toHaveLength(0)
    expect(sent).toHaveLength(0)
    expect(checkIpSpy).not.toHaveBeenCalled()
    expect(checkEmailSpy).not.toHaveBeenCalled()
    expect(combinedLogOutput(spies)).toBe("")
  })
})

describe("happy path signup", () => {
  it("writes a pending subscriber, signup consent with salted IP hash, deduplicated preferences, hashed confirm token, and invokes the email seam", async () => {
    const spies = createLogSpies()
    const store = createMemorySignupStore()
    const { sender, sent } = createRecordingSender()
    const longUa = `${TEST_UA} ${"X".repeat(400)}`

    const result = await executeNewsletterSignup(
      validInput({
        email: `  ${RAW_EMAIL}  `,
        topicKeys: [
          "series:f1",
          "series:f1",
          "circuit:circuit-de-spa-francorchamps",
          "type:on-sale"
        ],
        frequencyWeekly: true,
        frequencyInstant: true,
        frequencyMonthly: true,
        sourceUrl: "/circuits/circuit-de-spa-francorchamps?utm_source=test#top"
      }),
      {
        env: ENABLED_ENV,
        store,
        rateLimiter: createSignupRateLimiter(),
        confirmationEmailSender: sender,
        ip: RAW_IP,
        userAgent: longUa,
        countryHint: "gb",
        userId: "user_123",
        now: BASE_TIME
      }
    )

    expect(result).toEqual({
      success: true,
      message: NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
      validating: false
    })

    expect(store.subscribers).toHaveLength(1)
    const sub = store.subscribers[0]
    expect(sub.email).toBe(NORMALIZED_EMAIL)
    expect(sub.status).toBe("pending")
    expect(sub.confirmedAt).toBeNull()
    expect(sub.unsubscribedAt).toBeNull()
    expect(sub.userId).toBe("user_123")
    expect(sub.frequencyWeekly).toBe(true)
    expect(sub.frequencyInstant).toBe(true)
    expect(sub.frequencyMonthly).toBe(false)
    expect(sub.countryHint).toBe("GB")
    expect(sub.canaryBucket).toBe(canaryBucketForSubscriberId(sub.id))
    expect(sub.canaryBucket).toBeGreaterThanOrEqual(0)
    expect(sub.canaryBucket).toBeLessThan(100)

    expect(store.preferences.map(p => p.topicKey)).toEqual([
      "series:f1",
      "circuit:circuit-de-spa-francorchamps",
      "type:on-sale"
    ])

    expect(store.consents).toHaveLength(1)
    const consent = store.consents[0]
    expect(consent.subscriberId).toBe(sub.id)
    expect(consent.event).toBe("signup")
    expect(consent.consentText).toBe(NEWSLETTER_CONSENT_TEXT)
    expect(consent.consentVersion).toBe(NEWSLETTER_CONSENT_VERSION)
    expect(consent.sourceUrl).toBe("/circuits/circuit-de-spa-francorchamps")
    expect(consent.ipHash).toBe(hashIpAddress(RAW_IP, ENABLED_ENV))
    expect(consent.ipHash).toMatch(/^[0-9a-f]{64}$/)
    expect(consent.ipHash).not.toContain(RAW_IP)
    expect(JSON.stringify(store.consents)).not.toContain(RAW_IP)
    expect(consent.userAgent).toHaveLength(MAX_USER_AGENT_LENGTH)
    expect(consent.occurredAt).toEqual(BASE_TIME)

    expect(store.tokens).toHaveLength(1)
    const storedToken = store.tokens[0]
    expect(storedToken.subscriberId).toBe(sub.id)
    expect(storedToken.purpose).toBe("confirm")
    expect(storedToken.usedAt).toBeNull()
    expect(storedToken.expiresAt).toEqual(
      new Date(BASE_TIME.getTime() + CONFIRM_TOKEN_TTL_MS)
    )

    expect(sent).toHaveLength(1)
    expect(sent[0].subscriber.id).toBe(sub.id)
    const rawToken = sent[0].rawToken
    expect(storedToken.tokenHash).toBe(hashToken(rawToken, ENABLED_ENV))
    expect(storedToken.tokenHash).not.toBe(rawToken)
    expect(JSON.stringify(store.tokens)).not.toContain(rawToken)

    const logs = combinedLogOutput(spies)
    expect(logs).not.toContain(RAW_EMAIL)
    expect(logs).not.toContain(NORMALIZED_EMAIL)
    expect(logs).not.toContain(RAW_IP)
    expect(logs).not.toContain(rawToken)
    expect(logs).not.toContain(IP_HASH_SALT)
    expect(logs).not.toContain(TOKEN_SECRET)
  })

  it("defaults to weekly digest when frequency booleans are omitted and skips circuit query when no circuit keys are chosen", async () => {
    createLogSpies()
    const store = createMemorySignupStore()
    const { sender } = createRecordingSender()

    const result = await executeNewsletterSignup(
      {
        email: "weekly-default@example.test",
        topicKeys: ["series:indycar"],
        consent: true
      },
      {
        env: ENABLED_ENV,
        store,
        rateLimiter: createSignupRateLimiter(),
        confirmationEmailSender: sender,
        ip: RAW_IP,
        referer: "https://www.pitlanetravel.com/newsletter?ref=nav",
        now: BASE_TIME
      }
    )

    expect(result.success).toBe(true)
    expect(store.listCircuitCalls).toBe(0)
    expect(store.subscribers[0].frequencyWeekly).toBe(true)
    expect(store.subscribers[0].frequencyInstant).toBe(false)
    expect(store.subscribers[0].frequencyMonthly).toBe(false)
    expect(store.consents[0].sourceUrl).toBe(
      "https://www.pitlanetravel.com/newsletter"
    )
  })
})

describe("anti-enumeration and subscriber state transitions", () => {
  it("returns the identical neutral message for new, duplicate pending, active, unsubscribed, bounced, complained and suppressed addresses", async () => {
    createLogSpies()
    const store = createMemorySignupStore()
    const { sender, sent } = createRecordingSender()
    const baseOpts = () => ({
      env: ENABLED_ENV,
      store,
      rateLimiter: createSignupRateLimiter(),
      confirmationEmailSender: sender,
      ip: RAW_IP,
      userAgent: TEST_UA,
      now: BASE_TIME
    })

    const newResult = await executeNewsletterSignup(
      validInput({ email: "new-reader@example.test" }),
      baseOpts()
    )

    const duplicatePendingResult = await executeNewsletterSignup(
      validInput({
        email: "NEW-READER@example.test",
        topicKeys: ["series:motogp"],
        frequencyInstant: true,
        frequencyWeekly: false
      }),
      baseOpts()
    )

    store.subscribers.push(
      {
        id: "11111111-1111-4111-8111-111111111111",
        email: "active@example.test",
        userId: null,
        status: "active",
        confirmedAt: new Date("2027-01-10T10:00:00.000Z"),
        unsubscribedAt: null,
        frequencyInstant: false,
        frequencyWeekly: true,
        frequencyMonthly: false,
        canaryBucket: 42,
        countryHint: "US",
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      },
      {
        id: "22222222-2222-4222-8222-222222222222",
        email: "unsub@example.test",
        userId: null,
        status: "unsubscribed",
        confirmedAt: new Date("2027-01-10T10:00:00.000Z"),
        unsubscribedAt: new Date("2027-02-01T10:00:00.000Z"),
        frequencyInstant: false,
        frequencyWeekly: true,
        frequencyMonthly: false,
        canaryBucket: 17,
        countryHint: "GB",
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      },
      {
        id: "33333333-3333-4333-8333-333333333333",
        email: "bounced@example.test",
        userId: null,
        status: "bounced",
        confirmedAt: null,
        unsubscribedAt: null,
        frequencyInstant: false,
        frequencyWeekly: true,
        frequencyMonthly: false,
        canaryBucket: 8,
        countryHint: null,
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      },
      {
        id: "44444444-4444-4444-8444-444444444444",
        email: "complained@example.test",
        userId: null,
        status: "complained",
        confirmedAt: null,
        unsubscribedAt: null,
        frequencyInstant: false,
        frequencyWeekly: true,
        frequencyMonthly: false,
        canaryBucket: 9,
        countryHint: null,
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      },
      {
        id: "55555555-5555-4555-8555-555555555555",
        email: "suppressed-row@example.test",
        userId: null,
        status: "suppressed",
        confirmedAt: null,
        unsubscribedAt: null,
        frequencyInstant: false,
        frequencyWeekly: true,
        frequencyMonthly: false,
        canaryBucket: 10,
        countryHint: null,
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      }
    )
    store.preferences.push({
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      subscriberId: "11111111-1111-4111-8111-111111111111",
      topicKey: "series:f1",
      createdAt: BASE_TIME,
      updatedAt: BASE_TIME
    })
    store.suppressions.add("suppressed-list@example.test")

    const activeResult = await executeNewsletterSignup(
      validInput({
        email: "active@example.test",
        topicKeys: ["series:wec"],
        frequencyInstant: true,
        frequencyWeekly: false
      }),
      baseOpts()
    )
    const unsubResult = await executeNewsletterSignup(
      validInput({
        email: "unsub@example.test",
        topicKeys: ["series:wec", "circuit:silverstone-circuit"],
        frequencyInstant: true,
        frequencyWeekly: true
      }),
      baseOpts()
    )
    const bouncedResult = await executeNewsletterSignup(
      validInput({ email: "bounced@example.test" }),
      baseOpts()
    )
    const complainedResult = await executeNewsletterSignup(
      validInput({ email: "complained@example.test" }),
      baseOpts()
    )
    const suppressedRowResult = await executeNewsletterSignup(
      validInput({ email: "suppressed-row@example.test" }),
      baseOpts()
    )
    const suppressedListResult = await executeNewsletterSignup(
      validInput({ email: "suppressed-list@example.test" }),
      baseOpts()
    )

    const expected = {
      success: true,
      message: NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
      validating: false
    }
    expect(newResult).toEqual(expected)
    expect(duplicatePendingResult).toEqual(expected)
    expect(activeResult).toEqual(expected)
    expect(unsubResult).toEqual(expected)
    expect(bouncedResult).toEqual(expected)
    expect(complainedResult).toEqual(expected)
    expect(suppressedRowResult).toEqual(expected)
    expect(suppressedListResult).toEqual(expected)

    const refreshedPending = store.subscribers.find(
      s => s.email === "new-reader@example.test"
    )!
    expect(refreshedPending.status).toBe("pending")
    expect(refreshedPending.frequencyInstant).toBe(true)
    expect(refreshedPending.frequencyWeekly).toBe(false)
    expect(
      store.preferences
        .filter(p => p.subscriberId === refreshedPending.id)
        .map(p => p.topicKey)
    ).toEqual(["series:motogp"])
    expect(
      store.consents
        .filter(c => c.subscriberId === refreshedPending.id)
        .map(c => c.event)
    ).toEqual(["signup", "signup"])

    const active = store.subscribers.find(
      s => s.email === "active@example.test"
    )!
    expect(active.status).toBe("active")
    expect(active.frequencyWeekly).toBe(true)
    expect(active.frequencyInstant).toBe(false)
    expect(
      store.preferences
        .filter(p => p.subscriberId === active.id)
        .map(p => p.topicKey)
    ).toEqual(["series:f1"])
    expect(
      store.consents.filter(c => c.subscriberId === active.id)
    ).toHaveLength(0)

    const resubscribed = store.subscribers.find(
      s => s.email === "unsub@example.test"
    )!
    expect(resubscribed.status).toBe("pending")
    expect(resubscribed.confirmedAt).toBeNull()
    expect(resubscribed.unsubscribedAt).toBeNull()
    expect(resubscribed.canaryBucket).toBe(17)
    expect(
      store.preferences
        .filter(p => p.subscriberId === resubscribed.id)
        .map(p => p.topicKey)
    ).toEqual(["series:wec", "circuit:silverstone-circuit"])
    expect(
      store.consents
        .filter(c => c.subscriberId === resubscribed.id)
        .map(c => c.event)
    ).toEqual(["resubscribe"])

    for (const blockedEmail of [
      "bounced@example.test",
      "complained@example.test",
      "suppressed-row@example.test"
    ]) {
      const row = store.subscribers.find(s => s.email === blockedEmail)!
      expect(row.status).not.toBe("pending")
      expect(
        store.consents.filter(c => c.subscriberId === row.id)
      ).toHaveLength(0)
      expect(store.tokens.filter(t => t.subscriberId === row.id)).toHaveLength(
        0
      )
    }
    expect(
      store.subscribers.find(s => s.email === "suppressed-list@example.test")
    ).toBeUndefined()

    expect(sent.map(entry => entry.subscriber.email)).toEqual([
      "new-reader@example.test",
      "new-reader@example.test",
      "unsub@example.test"
    ])
    expect(sent[0].rawToken).not.toBe(sent[1].rawToken)
    expect(
      store.tokens.filter(t => t.subscriberId === refreshedPending.id)
    ).toHaveLength(1)
  })

  it("invalidates prior confirm token when refreshing a pending subscriber", async () => {
    createLogSpies()
    const store = createMemorySignupStore()
    const { sender, sent } = createRecordingSender()
    const rateLimiter = createSignupRateLimiter()

    await executeNewsletterSignup(
      validInput({ email: "pending-rotate@example.test" }),
      {
        env: ENABLED_ENV,
        store,
        rateLimiter,
        confirmationEmailSender: sender,
        ip: RAW_IP,
        now: BASE_TIME
      }
    )

    const secondTime = new Date(BASE_TIME.getTime() + 60_000)
    await executeNewsletterSignup(
      validInput({ email: "pending-rotate@example.test" }),
      {
        env: ENABLED_ENV,
        store,
        rateLimiter,
        confirmationEmailSender: sender,
        ip: RAW_IP,
        now: secondTime
      }
    )

    const firstToken = sent[0].rawToken
    const secondToken = sent[1].rawToken

    let capturedTokenStore: TokenStore | undefined
    await store.withEmailTransaction("pending-rotate@example.test", async r => {
      capturedTokenStore = r.tokenStore
    })

    await expect(
      consumeToken(firstToken, "confirm", {
        now: secondTime,
        env: ENABLED_ENV,
        store: capturedTokenStore
      })
    ).resolves.toEqual({ status: "unknown" })

    await expect(
      consumeToken(secondToken, "confirm", {
        now: secondTime,
        env: ENABLED_ENV,
        store: capturedTokenStore
      })
    ).resolves.toMatchObject({
      status: "valid",
      purpose: "confirm"
    })
  })
})

describe("honeypot and input validation", () => {
  it("returns the neutral message and touches nothing when the honeypot is filled", async () => {
    const spies = createLogSpies()
    const store = createMemorySignupStore()
    const { sender, sent } = createRecordingSender()
    const rateLimiter = createSignupRateLimiter()
    const checkIpSpy = vi.spyOn(rateLimiter, "checkIpHash")

    const result = await executeNewsletterSignup(
      validInput({
        email: "bot@example.test",
        consent: false,
        honeypot: "https://spam.example.com"
      }),
      {
        env: ENABLED_ENV,
        store,
        rateLimiter,
        confirmationEmailSender: sender,
        ip: RAW_IP,
        now: BASE_TIME
      }
    )

    expect(result).toEqual({
      success: true,
      message: NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
      validating: false
    })
    expect(store.transactionCalls).toBe(0)
    expect(store.listCircuitCalls).toBe(0)
    expect(store.subscribers).toHaveLength(0)
    expect(sent).toHaveLength(0)
    expect(checkIpSpy).not.toHaveBeenCalled()
    expect(combinedLogOutput(spies)).not.toContain("bot@example.test")
    expect(combinedLogOutput(spies)).not.toContain(RAW_IP)
  })

  it("rejects unticked consent without touching the database or sending email", async () => {
    createLogSpies()
    const store = createMemorySignupStore()
    const { sender, sent } = createRecordingSender()

    const result = await executeNewsletterSignup(
      validInput({ consent: false }),
      {
        env: ENABLED_ENV,
        store,
        rateLimiter: createSignupRateLimiter(),
        confirmationEmailSender: sender,
        ip: RAW_IP,
        now: BASE_TIME
      }
    )

    expect(result.success).toBe(false)
    expect(result.validating).toBe(false)
    expect(result.fieldErrors?.consent).toBeDefined()
    expect(store.transactionCalls).toBe(0)
    expect(store.subscribers).toHaveLength(0)
    expect(sent).toHaveLength(0)
  })

  it("rejects malformed, oversized, non-routable and disposable emails with the same generic error", async () => {
    createLogSpies()
    const store = createMemorySignupStore()
    const { sender, sent } = createRecordingSender()

    const badEmails = [
      "",
      "   ",
      "not-an-email",
      "missing-tld@localhost",
      "user@foo.invalid",
      "user@127.0.0.1",
      ".leadingdot@example.com",
      "trailingdot.@example.com",
      "double..dot@example.com",
      "header@example.com\r\nBcc: evil@example.com",
      `${"a".repeat(65)}@example.com`,
      `a@${"b".repeat(250)}.com`,
      "throwaway@mailinator.com",
      "nested@sub.yopmail.com",
      "temp@10minutemail.com"
    ]

    const messages = new Set<string>()
    for (const bad of badEmails) {
      const result = await executeNewsletterSignup(validInput({ email: bad }), {
        env: ENABLED_ENV,
        store,
        rateLimiter: createSignupRateLimiter(),
        confirmationEmailSender: sender,
        ip: RAW_IP,
        now: BASE_TIME
      })

      expect(result.success, `should reject ${bad}`).toBe(false)
      expect(result.fieldErrors?.email).toBeDefined()
      expect(result.message.toLowerCase()).not.toContain("disposable")
      expect(result.message.toLowerCase()).not.toContain("blocked")
      messages.add(result.message)
    }

    expect(messages.size).toBe(1)
    expect(store.transactionCalls).toBe(0)
    expect(sent).toHaveLength(0)
  })

  it("rejects race keys, unknown series/change types, malformed keys, unknown circuits and excessive topic counts", async () => {
    createLogSpies()
    const store = createMemorySignupStore()
    const { sender, sent } = createRecordingSender()

    const invalidSets: string[][] = [
      ["race:belgian-grand-prix-2027-f1-2027"],
      ["series:nascar"],
      ["type:price-cut"],
      ["series:F1"],
      ["circuit:not-a-real-circuit"],
      ["circuit:circuit-de-spa-francorchamps", "circuit:fake-track"],
      ["not-a-topic-key"],
      Array.from({ length: MAX_TOPIC_KEYS + 1 }, () => "series:f1")
    ]

    for (const topicKeys of invalidSets) {
      const result = await executeNewsletterSignup(validInput({ topicKeys }), {
        env: ENABLED_ENV,
        store,
        rateLimiter: createSignupRateLimiter(),
        confirmationEmailSender: sender,
        ip: RAW_IP,
        now: BASE_TIME
      })

      expect(result.success, `should reject ${topicKeys[0]}`).toBe(false)
      expect(result.fieldErrors?.topicKeys).toBeDefined()
    }

    expect(store.transactionCalls).toBe(0)
    expect(store.subscribers).toHaveLength(0)
    expect(sent).toHaveLength(0)
  })

  it("rejects explicit empty frequency selection and never enables frequency_monthly", async () => {
    createLogSpies()
    const store = createMemorySignupStore()
    const { sender, sent } = createRecordingSender()

    const rejected = await executeNewsletterSignup(
      validInput({
        frequencyInstant: false,
        frequencyWeekly: false,
        frequencyMonthly: true
      }),
      {
        env: ENABLED_ENV,
        store,
        rateLimiter: createSignupRateLimiter(),
        confirmationEmailSender: sender,
        ip: RAW_IP,
        now: BASE_TIME
      }
    )

    expect(rejected.success).toBe(false)
    expect(rejected.fieldErrors?.frequency).toBeDefined()
    expect(store.transactionCalls).toBe(0)
    expect(sent).toHaveLength(0)
  })
})

describe("IP hash salt, rate limiting, and secret-free logging", () => {
  it("fails closed without writing to DB when NEWSLETTER_IP_HASH_SALT is missing or blank", async () => {
    const spies = createLogSpies()
    const store = createMemorySignupStore()
    const { sender, sent } = createRecordingSender()

    for (const salt of [undefined, "", "   "]) {
      const env: Record<string, string | undefined> = {
        ...ENABLED_ENV,
        NEWSLETTER_IP_HASH_SALT: salt
      }
      expect(() => hashIpAddress(RAW_IP, env)).toThrow(MissingServerEnvError)

      const result = await executeNewsletterSignup(validInput(), {
        env,
        store,
        rateLimiter: createSignupRateLimiter(),
        confirmationEmailSender: sender,
        ip: RAW_IP,
        now: BASE_TIME
      })

      expect(result.success).toBe(false)
      expect(result.message).not.toContain("NEWSLETTER_IP_HASH_SALT")
    }

    expect(store.transactionCalls).toBe(0)
    expect(store.subscribers).toHaveLength(0)
    expect(sent).toHaveLength(0)
    expect(combinedLogOutput(spies)).not.toContain(RAW_IP)
    expect(combinedLogOutput(spies)).not.toContain(RAW_EMAIL)
  })

  it("fails closed without writing to DB when NEWSLETTER_TOKEN_SECRET is missing outside tests", async () => {
    const spies = createLogSpies()
    const store = createMemorySignupStore()
    const { sender, sent } = createRecordingSender()

    const result = await executeNewsletterSignup(validInput(), {
      env: {
        NODE_ENV: "production",
        NEWSLETTER_SIGNUP_ENABLED: "true",
        NEWSLETTER_IP_HASH_SALT: IP_HASH_SALT
      },
      store,
      rateLimiter: createSignupRateLimiter(),
      confirmationEmailSender: sender,
      ip: RAW_IP,
      now: BASE_TIME
    })

    expect(result.success).toBe(false)
    expect(result.message).not.toContain("NEWSLETTER_TOKEN_SECRET")
    expect(store.transactionCalls).toBe(0)
    expect(store.subscribers).toHaveLength(0)
    expect(sent).toHaveLength(0)
    expect(combinedLogOutput(spies)).not.toContain(IP_HASH_SALT)
    expect(combinedLogOutput(spies)).not.toContain(RAW_IP)
    expect(combinedLogOutput(spies)).not.toContain(RAW_EMAIL)
  })

  it("enforces per-IP-hash and per-email rate limits", async () => {
    const spies = createLogSpies()
    const store = createMemorySignupStore()
    const { sender, sent } = createRecordingSender()
    const rateLimiter = createSignupRateLimiter({
      ipLimit: 2,
      ipWindowMs: 60_000,
      emailLimit: 2,
      emailWindowMs: 60_000
    })

    const first = await executeNewsletterSignup(
      validInput({ email: "one@example.test" }),
      {
        env: ENABLED_ENV,
        store,
        rateLimiter,
        confirmationEmailSender: sender,
        ip: "198.51.100.1",
        now: BASE_TIME
      }
    )
    const second = await executeNewsletterSignup(
      validInput({ email: "two@example.test" }),
      {
        env: ENABLED_ENV,
        store,
        rateLimiter,
        confirmationEmailSender: sender,
        ip: "198.51.100.1",
        now: BASE_TIME
      }
    )
    const ipBlocked = await executeNewsletterSignup(
      validInput({ email: "three@example.test" }),
      {
        env: ENABLED_ENV,
        store,
        rateLimiter,
        confirmationEmailSender: sender,
        ip: "198.51.100.1",
        now: BASE_TIME
      }
    )

    expect(first.success).toBe(true)
    expect(second.success).toBe(true)
    expect(ipBlocked.success).toBe(false)
    expect(ipBlocked.message).toMatch(/too many/i)

    const emailFirst = await executeNewsletterSignup(
      validInput({ email: "shared@example.test" }),
      {
        env: ENABLED_ENV,
        store,
        rateLimiter,
        confirmationEmailSender: sender,
        ip: "198.51.100.2",
        now: BASE_TIME
      }
    )
    const emailSecond = await executeNewsletterSignup(
      validInput({ email: "SHARED@example.test" }),
      {
        env: ENABLED_ENV,
        store,
        rateLimiter,
        confirmationEmailSender: sender,
        ip: "198.51.100.3",
        now: BASE_TIME
      }
    )
    const emailBlocked = await executeNewsletterSignup(
      validInput({ email: "shared@example.test" }),
      {
        env: ENABLED_ENV,
        store,
        rateLimiter,
        confirmationEmailSender: sender,
        ip: "198.51.100.4",
        now: BASE_TIME
      }
    )

    expect(emailFirst.success).toBe(true)
    expect(emailSecond.success).toBe(true)
    expect(emailBlocked.success).toBe(false)
    expect(emailBlocked.message).toMatch(/too many/i)
    expect(sent).toHaveLength(4)

    const logs = combinedLogOutput(spies)
    expect(logs).not.toContain("198.51.100.")
    expect(logs).not.toContain("shared@example.test")
    expect(logs).not.toContain(IP_HASH_SALT)
  })

  it("uses distinct salted digests for IP hashes vs email rate-limit keys", () => {
    const ipDigest = hashIpAddress("fan@example.test", ENABLED_ENV)
    const emailDigest = hashEmailForRateLimit("fan@example.test", ENABLED_ENV)
    expect(ipDigest).not.toBe(emailDigest)
    expect(ipDigest).toBe(
      crypto
        .createHmac("sha256", IP_HASH_SALT)
        .update("fan@example.test", "utf8")
        .digest("hex")
    )
  })
})

describe("confirmation email seam", () => {
  const sampleSubscriber: SelectNlSubscriber = {
    id: "99999999-9999-4999-8999-999999999999",
    email: NORMALIZED_EMAIL,
    userId: null,
    status: "pending",
    confirmedAt: null,
    unsubscribedAt: null,
    frequencyInstant: false,
    frequencyWeekly: true,
    frequencyMonthly: false,
    canaryBucket: 55,
    countryHint: null,
    createdAt: BASE_TIME,
    updatedAt: BASE_TIME
  }

  it("gates the default confirmation sender on NEWSLETTER_SIGNUP_ENABLED while keeping unconfiguredConfirmationEmailSender failing closed", async () => {
    const prevFlag = process.env.NEWSLETTER_SIGNUP_ENABLED
    delete process.env.NEWSLETTER_SIGNUP_ENABLED
    try {
      await expect(
        sendConfirmationEmail(sampleSubscriber, "raw-secret-token-value")
      ).rejects.toThrow(NewsletterSignupDisabledError)
    } finally {
      if (prevFlag === undefined) delete process.env.NEWSLETTER_SIGNUP_ENABLED
      else process.env.NEWSLETTER_SIGNUP_ENABLED = prevFlag
    }

    await expect(
      unconfiguredConfirmationEmailSender.sendConfirmationEmail(
        sampleSubscriber,
        "raw-secret-token-value"
      )
    ).rejects.toThrow(ConfirmationEmailNotWiredError)
  })

  it("rejects all addresses uniformly before DB access when an unwired confirmation sender is passed", async () => {
    const spies = createLogSpies()
    const store = createMemorySignupStore()
    store.subscribers.push({
      ...sampleSubscriber,
      email: "active@example.test",
      status: "active"
    })
    store.suppressions.add("suppressed@example.test")

    const results = await Promise.all(
      [RAW_EMAIL, "active@example.test", "suppressed@example.test"].map(email =>
        executeNewsletterSignup(validInput({ email }), {
          env: ENABLED_ENV,
          store,
          rateLimiter: createSignupRateLimiter(),
          confirmationEmailSender: unconfiguredConfirmationEmailSender,
          ip: RAW_IP,
          now: BASE_TIME
        })
      )
    )

    for (const result of results) {
      expect(result).toEqual(results[0])
      expect(result.success).toBe(false)
      expect(result.message).not.toContain("not wired")
    }
    expect(store.transactionCalls).toBe(0)

    const logs = combinedLogOutput(spies)
    expect(logs).toContain("config_error")
    expect(logs).not.toContain(RAW_EMAIL)
    expect(logs).not.toContain(NORMALIZED_EMAIL)
    expect(logs).not.toContain(RAW_IP)
    expect(logs).not.toContain(IP_HASH_SALT)
    expect(logs).not.toContain(TOKEN_SECRET)
  })

  it("preserves the neutral response across subscriber states when confirmation delivery throws without logging tokens or emails", async () => {
    const spies = createLogSpies()
    const store = createMemorySignupStore()
    store.subscribers.push({
      ...sampleSubscriber,
      email: "active@example.test",
      status: "active"
    })
    store.suppressions.add("suppressed@example.test")

    let capturedToken = ""
    const failingSender: ConfirmationEmailSender = {
      async sendConfirmationEmail(subscriber, rawToken) {
        capturedToken = rawToken
        throw new Error(
          `Provider error for ${subscriber.email} with token ${rawToken}`
        )
      }
    }

    const newResult = await executeNewsletterSignup(validInput(), {
      env: ENABLED_ENV,
      store,
      rateLimiter: createSignupRateLimiter(),
      confirmationEmailSender: failingSender,
      ip: RAW_IP,
      now: BASE_TIME
    })
    const activeResult = await executeNewsletterSignup(
      validInput({ email: "active@example.test" }),
      {
        env: ENABLED_ENV,
        store,
        rateLimiter: createSignupRateLimiter(),
        confirmationEmailSender: failingSender,
        ip: RAW_IP,
        now: BASE_TIME
      }
    )
    const suppressedResult = await executeNewsletterSignup(
      validInput({ email: "suppressed@example.test" }),
      {
        env: ENABLED_ENV,
        store,
        rateLimiter: createSignupRateLimiter(),
        confirmationEmailSender: failingSender,
        ip: RAW_IP,
        now: BASE_TIME
      }
    )

    const expected = {
      success: true,
      message: NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
      validating: false
    }
    expect(newResult).toEqual(expected)
    expect(activeResult).toEqual(expected)
    expect(suppressedResult).toEqual(expected)
    expect(capturedToken.length).toBeGreaterThan(0)

    const logs = combinedLogOutput(spies)
    expect(logs).toContain("email_error")
    expect(logs).not.toContain(RAW_EMAIL)
    expect(logs).not.toContain(NORMALIZED_EMAIL)
    expect(logs).not.toContain(capturedToken)
    expect(logs).not.toContain(RAW_IP)
    expect(logs).not.toContain(IP_HASH_SALT)
    expect(logs).not.toContain(TOKEN_SECRET)
  })

  it("provides a no-op logger implementation for tests that never logs tokens, emails or secrets", async () => {
    const spies = createLogSpies()
    const store = createMemorySignupStore()
    const noopSender = createNoopConfirmationEmailSender()

    const result = await executeNewsletterSignup(validInput(), {
      env: ENABLED_ENV,
      store,
      rateLimiter: createSignupRateLimiter(),
      confirmationEmailSender: noopSender,
      ip: RAW_IP,
      now: BASE_TIME
    })

    expect(result).toEqual({
      success: true,
      message: NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
      validating: false
    })
    expect(spies.info).toHaveBeenCalledWith(
      "newsletter_confirmation_email_noop",
      {
        subscriberId: store.subscribers[0].id,
        status: "pending"
      }
    )

    const logs = combinedLogOutput(spies)
    expect(logs).not.toContain(RAW_EMAIL)
    expect(logs).not.toContain(NORMALIZED_EMAIL)
    expect(logs).not.toContain(RAW_IP)
    expect(logs).not.toContain(IP_HASH_SALT)
    expect(logs).not.toContain(TOKEN_SECRET)
  })
})

describe("form data and sanitization helpers", () => {
  it("parses FormData with multiple topicKeys, hidden+checkbox frequencies, consent and honeypot", () => {
    const formData = new FormData()
    formData.set("email", "  Driver@Example.COM ")
    formData.append("topicKeys", "series:f1")
    formData.append("topicKeys", "circuit:silverstone-circuit")
    formData.append("frequencyWeekly", "false")
    formData.append("frequencyWeekly", "true")
    formData.append("frequencyInstant", "false")
    formData.set("consent", "on")
    formData.set("sourceUrl", "/circuits/silverstone-circuit")
    formData.set(NEWSLETTER_HONEYPOT_FIELD, "")

    expect(parseSignupFormData(formData)).toEqual({
      email: "  Driver@Example.COM ",
      topicKeys: ["series:f1", "circuit:silverstone-circuit"],
      frequencyInstant: false,
      frequencyWeekly: true,
      frequencyMonthly: undefined,
      consent: true,
      sourceUrl: "/circuits/silverstone-circuit",
      honeypot: null
    })
  })

  it("sanitizes email, user agent, source URL and country hint safely", () => {
    expect(normalizeAndValidateEmail("  Fan@Example.TEST ")).toBe(
      "fan@example.test"
    )
    expect(sanitizeUserAgent("Agent\r\nInjected")).toBe("Agent Injected")
    expect(sanitizeUserAgent("a".repeat(500))).toHaveLength(
      MAX_USER_AGENT_LENGTH
    )
    expect(sanitizeSourceUrl("/races/monaco?token=secret#section")).toBe(
      "/races/monaco"
    )
    expect(
      sanitizeSourceUrl("https://www.pitlanetravel.com/newsletter?a=1")
    ).toBe("https://www.pitlanetravel.com/newsletter")
    expect(sanitizeSourceUrl("javascript:alert(1)")).toBeNull()
    expect(sanitizeSourceUrl("//evil.example.com/path")).toBeNull()
    expect(sanitizeCountryHint("us")).toBe("US")
    expect(sanitizeCountryHint("USA")).toBeNull()
  })
})

describe("default Drizzle signup store (mocked @/db/db)", () => {
  it("validates circuits via circuitsTable and persists subscriber, preferences, consent and hashed token inside a locked transaction", async () => {
    createLogSpies()
    const { sender, sent } = createRecordingSender()

    dbMocks.selectFromResolved.mockImplementation(table => {
      if (table === circuitsTable) {
        return [{ name: "Circuit de Spa-Francorchamps" }]
      }
      return []
    })

    dbMocks.selectLimit.mockResolvedValueOnce([]).mockResolvedValueOnce([])

    dbMocks.insertReturning.mockImplementation(async () => {
      const table = dbMocks.insert.mock.calls.at(-1)?.[0]
      const values = dbMocks.insertValues.mock.calls.at(-1)?.[0] as Record<
        string,
        unknown
      >
      if (table === nlSubscribersTable) {
        return [
          {
            id: values.id,
            email: values.email,
            userId: values.userId ?? null,
            status: "pending",
            confirmedAt: null,
            unsubscribedAt: null,
            frequencyInstant: values.frequencyInstant,
            frequencyWeekly: values.frequencyWeekly,
            frequencyMonthly: false,
            canaryBucket: values.canaryBucket,
            countryHint: values.countryHint ?? null,
            createdAt: BASE_TIME,
            updatedAt: BASE_TIME
          }
        ]
      }
      if (table === nlConsentsTable) {
        return [{ id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc", ...values }]
      }
      if (table === nlTokensTable) {
        return [
          {
            id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
            subscriberId: values.subscriberId,
            purpose: values.purpose,
            tokenHash: values.tokenHash,
            expiresAt: values.expiresAt ?? null,
            usedAt: null,
            createdAt: BASE_TIME,
            updatedAt: BASE_TIME
          }
        ]
      }
      return []
    })

    const result = await executeNewsletterSignup(validInput(), {
      env: ENABLED_ENV,
      store: drizzleSignupStore,
      rateLimiter: createSignupRateLimiter(),
      confirmationEmailSender: sender,
      ip: RAW_IP,
      userAgent: TEST_UA,
      now: BASE_TIME
    })

    expect(result).toEqual({
      success: true,
      message: NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
      validating: false
    })

    expect(dbMocks.selectFrom).toHaveBeenCalledWith(circuitsTable)
    expect(dbMocks.transaction).toHaveBeenCalledTimes(1)
    expect(dbMocks.execute).toHaveBeenCalledTimes(1)
    const lockChunks = JSON.stringify(
      (dbMocks.execute.mock.calls[0]?.[0] as { queryChunks?: unknown[] })
        ?.queryChunks ?? []
    )
    expect(lockChunks).toContain("pg_advisory_xact_lock")
    expect(lockChunks).toContain("nl_signup")
    expect(lockChunks).toContain(NORMALIZED_EMAIL)

    expect(dbMocks.selectFrom).toHaveBeenCalledWith(nlSuppressionsTable)
    expect(dbMocks.selectFrom).toHaveBeenCalledWith(nlSubscribersTable)
    expect(dbMocks.insert).toHaveBeenCalledWith(nlSubscribersTable)
    expect(dbMocks.insert).toHaveBeenCalledWith(nlPreferencesTable)
    expect(dbMocks.insert).toHaveBeenCalledWith(nlConsentsTable)
    expect(dbMocks.insert).toHaveBeenCalledWith(nlTokensTable)

    const tokenInsertIndex = dbMocks.insert.mock.calls.findIndex(
      call => call[0] === nlTokensTable
    )
    const tokenPayload = dbMocks.insertValues.mock.calls[
      tokenInsertIndex
    ]?.[0] as InsertNlToken
    expect(sent).toHaveLength(1)
    expect(tokenPayload.tokenHash).toBe(
      hashToken(sent[0].rawToken, ENABLED_ENV)
    )
    expect(JSON.stringify(tokenPayload)).not.toContain(sent[0].rawToken)

    const consentInsertIndex = dbMocks.insert.mock.calls.findIndex(
      call => call[0] === nlConsentsTable
    )
    const consentPayload = dbMocks.insertValues.mock.calls[
      consentInsertIndex
    ]?.[0] as InsertNlConsent
    expect(consentPayload.ipHash).toBe(hashIpAddress(RAW_IP, ENABLED_ENV))
    expect(JSON.stringify(consentPayload)).not.toContain(RAW_IP)
  })

  it("resubscribes an unsubscribed row via Drizzle with a resubscribe consent and rotated confirm token", async () => {
    createLogSpies()
    const { sender, sent } = createRecordingSender()
    const existingUnsub: SelectNlSubscriber = {
      id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
      email: NORMALIZED_EMAIL,
      userId: null,
      status: "unsubscribed",
      confirmedAt: new Date("2027-01-01T00:00:00.000Z"),
      unsubscribedAt: new Date("2027-02-01T00:00:00.000Z"),
      frequencyInstant: false,
      frequencyWeekly: true,
      frequencyMonthly: false,
      canaryBucket: 23,
      countryHint: "GB",
      createdAt: BASE_TIME,
      updatedAt: BASE_TIME
    }

    dbMocks.selectLimit
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([existingUnsub])

    dbMocks.updateReturning.mockResolvedValueOnce([
      {
        ...existingUnsub,
        status: "pending",
        confirmedAt: null,
        unsubscribedAt: null,
        frequencyInstant: true,
        frequencyWeekly: true,
        frequencyMonthly: false
      }
    ])

    dbMocks.insertReturning.mockImplementation(async () => {
      const table = dbMocks.insert.mock.calls.at(-1)?.[0]
      const values = dbMocks.insertValues.mock.calls.at(-1)?.[0] as Record<
        string,
        unknown
      >
      if (table === nlConsentsTable) {
        return [{ id: "ffffffff-ffff-4fff-8fff-ffffffffffff", ...values }]
      }
      if (table === nlTokensTable) {
        return [
          {
            id: "12121212-1212-4121-8121-121212121212",
            subscriberId: values.subscriberId,
            purpose: values.purpose,
            tokenHash: values.tokenHash,
            expiresAt: values.expiresAt ?? null,
            usedAt: null,
            createdAt: BASE_TIME,
            updatedAt: BASE_TIME
          }
        ]
      }
      return []
    })

    const result = await executeNewsletterSignup(
      validInput({
        topicKeys: ["series:f1"],
        frequencyInstant: true,
        frequencyWeekly: true
      }),
      {
        env: ENABLED_ENV,
        store: drizzleSignupStore,
        rateLimiter: createSignupRateLimiter(),
        confirmationEmailSender: sender,
        ip: RAW_IP,
        userAgent: TEST_UA,
        now: BASE_TIME
      }
    )

    expect(result).toEqual({
      success: true,
      message: NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
      validating: false
    })
    expect(dbMocks.update).toHaveBeenCalledWith(nlSubscribersTable)
    expect(dbMocks.del).toHaveBeenCalledWith(nlPreferencesTable)
    expect(dbMocks.del).toHaveBeenCalledWith(nlTokensTable)
    expect(dbMocks.execute).toHaveBeenCalledTimes(2)

    const consentInsertIndex = dbMocks.insert.mock.calls.findIndex(
      call => call[0] === nlConsentsTable
    )
    const consentPayload = dbMocks.insertValues.mock.calls[
      consentInsertIndex
    ]?.[0] as InsertNlConsent
    expect(consentPayload.event).toBe("resubscribe")
    expect(sent).toHaveLength(1)
  })
})
