import crypto from "node:crypto"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const dbMocks = vi.hoisted(() => {
  const selectLimit = vi.fn()
  const selectWhere = vi.fn(() => {
    const promise = Promise.resolve([])
    return Object.assign(promise, { limit: selectLimit })
  })
  const selectInnerJoin2 = vi.fn(() => ({ where: selectWhere }))
  const selectInnerJoin1 = vi.fn(() => ({ innerJoin: selectInnerJoin2 }))
  const selectFrom = vi.fn(() => ({
    where: selectWhere,
    innerJoin: selectInnerJoin1
  }))
  const select = vi.fn(() => ({ from: selectFrom }))
  const selectDistinct = vi.fn(() => ({ from: selectFrom }))

  const updateReturning = vi.fn()
  const updateWhere = vi.fn(() => ({ returning: updateReturning }))
  const updateSet = vi.fn(() => ({ where: updateWhere }))
  const update = vi.fn(() => ({ set: updateSet }))

  const deleteWhere = vi.fn()
  const del = vi.fn(() => ({ where: deleteWhere }))

  const insertValues = vi.fn()
  const insert = vi.fn(() => ({ values: insertValues }))

  const execute = vi.fn()

  const tx = {
    execute,
    update,
    delete: del,
    insert
  }

  const transaction = vi.fn(
    async <T>(fn: (txArg: typeof tx) => Promise<T>): Promise<T> => fn(tx)
  )

  return {
    select,
    selectDistinct,
    selectFrom,
    selectWhere,
    selectLimit,
    selectInnerJoin1,
    selectInnerJoin2,
    update,
    updateSet,
    updateWhere,
    updateReturning,
    del,
    deleteWhere,
    insert,
    insertValues,
    execute,
    tx,
    transaction
  }
})

vi.mock("@/db/db", () => ({
  db: {
    select: dbMocks.select,
    selectDistinct: dbMocks.selectDistinct,
    update: dbMocks.update,
    delete: dbMocks.del,
    insert: dbMocks.insert,
    execute: dbMocks.execute,
    transaction: dbMocks.transaction
  }
}))

import {
  nlConsentsTable,
  nlPreferencesTable,
  nlSubscribersTable,
  type InsertNlConsent,
  type InsertNlToken,
  type SelectNlSubscriber,
  type SelectNlToken
} from "@/db/schema/newsletter-schema"
import {
  PREFERENCES_CONSENT_STATEMENT,
  PREFERENCES_CONSENT_VERSION,
  NEUTRAL_INVALID_TOKEN_MESSAGE,
  SIGNUP_DISABLED_MESSAGE,
  UNSUBSCRIBE_CONSENT_STATEMENT,
  type CircuitOption
} from "./preferences-summary"
import {
  PREFERENCES_SOURCE_PATH,
  buildCircuitOptions,
  drizzlePreferencesStore,
  hashRequestIp,
  loadPreferencesForToken,
  savePreferencesForToken,
  unsubscribeForPreferencesToken,
  validatePreferenceSaveInput,
  type PreferencesStore,
  type ReplacePreferencesParams,
  type UnsubscribeSubscriberParams
} from "./preferences"
import { issueToken, type TokenPurpose, type TokenStore } from "./tokens"
import { circuitKeyFromName, itemMatchesPreferences } from "./topic-keys"

const SUBSCRIBER_ID = "11111111-1111-4111-8111-111111111111"
const BASE_TIME = new Date("2027-03-13T15:00:00.000Z")
const ENABLED_ENV: Record<string, string | undefined> = {
  NODE_ENV: "production",
  NEWSLETTER_SIGNUP_ENABLED: "true",
  NEWSLETTER_TOKEN_SECRET: "test-token-pepper-value",
  NEWSLETTER_IP_HASH_SALT: "test-ip-salt-value"
}

const TEST_CIRCUITS: CircuitOption[] = buildCircuitOptions(
  [
    {
      name: "Circuit de Spa-Francorchamps",
      location: "Stavelot",
      country: "Belgium",
      series: [
        { slug: "f1", name: "Formula 1" },
        { slug: "wec", name: "World Endurance Championship" }
      ]
    },
    {
      name: "Silverstone Circuit",
      location: "Silverstone",
      country: "United Kingdom",
      series: [
        { slug: "f1", name: "Formula 1" },
        { slug: "motogp", name: "MotoGP" },
        { slug: "wec", name: "World Endurance Championship" }
      ]
    },
    {
      name: "Autódromo Hermanos Rodríguez",
      location: "Mexico City",
      country: "Mexico",
      series: [
        { slug: "f1", name: "Formula 1" },
        { slug: "formula-e", name: "Formula E" }
      ]
    }
  ],
  [
    {
      name: "Phillip Island Grand Prix Circuit",
      location: "Phillip Island",
      country: "Australia"
    }
  ]
)

function buildSubscriber(
  overrides: Partial<SelectNlSubscriber> = {}
): SelectNlSubscriber {
  return {
    id: SUBSCRIBER_ID,
    email: "reader@example.test",
    userId: null,
    status: "active",
    confirmedAt: BASE_TIME,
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
    async markUsedIfUnused(id: string, purpose: TokenPurpose, usedAt: Date) {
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

function createMemoryPreferencesStore(
  initial: {
    subscribers?: SelectNlSubscriber[]
    preferences?: Record<string, string[]>
    circuits?: CircuitOption[]
  } = {}
): PreferencesStore & {
  subscribers: Map<string, SelectNlSubscriber>
  preferences: Map<string, string[]>
  consents: Array<InsertNlConsent>
} {
  const subscribers = new Map(
    (initial.subscribers ?? [buildSubscriber()]).map(sub => [
      sub.id,
      { ...sub }
    ])
  )
  const preferences = new Map(
    Object.entries(initial.preferences ?? {}).map(([id, keys]) => [
      id,
      [...keys]
    ])
  )
  const consents: Array<InsertNlConsent> = []
  const circuits = initial.circuits ?? TEST_CIRCUITS

  return {
    subscribers,
    preferences,
    consents,
    async findSubscriberById(subscriberId) {
      const found = subscribers.get(subscriberId)
      return found ? { ...found } : null
    },
    async listPreferenceKeys(subscriberId) {
      return [...(preferences.get(subscriberId) ?? [])].sort()
    },
    async listCircuits() {
      return [...circuits]
    },
    async replacePreferencesAndRecordConsent(params: ReplacePreferencesParams) {
      const current = subscribers.get(params.subscriberId)
      if (!current || current.status !== "active") {
        return null
      }
      const next: SelectNlSubscriber = {
        ...current,
        frequencyInstant: params.frequencyInstant,
        frequencyWeekly: params.frequencyWeekly,
        frequencyMonthly: false,
        updatedAt: params.now
      }
      subscribers.set(params.subscriberId, next)
      preferences.set(params.subscriberId, [...params.topicKeys])
      consents.push({
        subscriberId: params.subscriberId,
        event: "preferences_change",
        consentText: params.consentText,
        consentVersion: params.consentVersion,
        sourceUrl: params.sourceUrl,
        ipHash: params.ipHash,
        userAgent: params.userAgent,
        occurredAt: params.now
      })
      return { ...next }
    },
    async unsubscribeActiveSubscriber(params: UnsubscribeSubscriberParams) {
      const current = subscribers.get(params.subscriberId)
      if (!current || current.status !== "active") {
        return null
      }
      const next: SelectNlSubscriber = {
        ...current,
        status: "unsubscribed",
        unsubscribedAt: params.now,
        frequencyInstant: false,
        frequencyWeekly: false,
        frequencyMonthly: false,
        updatedAt: params.now
      }
      subscribers.set(params.subscriberId, next)
      consents.push({
        subscriberId: params.subscriberId,
        event: "unsubscribe",
        consentText: params.consentText,
        consentVersion: params.consentVersion,
        sourceUrl: params.sourceUrl,
        ipHash: params.ipHash,
        userAgent: params.userAgent,
        occurredAt: params.now
      })
      return { ...next }
    }
  }
}

beforeEach(() => {
  vi.restoreAllMocks()
  dbMocks.select.mockClear()
  dbMocks.selectDistinct.mockClear()
  dbMocks.selectFrom.mockClear()
  dbMocks.selectWhere.mockClear()
  dbMocks.selectLimit.mockReset()
  dbMocks.update.mockClear()
  dbMocks.updateSet.mockClear()
  dbMocks.updateWhere.mockClear()
  dbMocks.updateReturning.mockReset()
  dbMocks.del.mockClear()
  dbMocks.deleteWhere.mockReset()
  dbMocks.insert.mockClear()
  dbMocks.insertValues.mockReset()
  dbMocks.execute.mockReset()
  dbMocks.transaction.mockReset()
  dbMocks.transaction.mockImplementation(async fn => fn(dbMocks.tx))
})

describe("buildCircuitOptions", () => {
  it("derives keys via circuitKeyFromName and merges hub + extra circuits alphabetically", () => {
    expect(TEST_CIRCUITS.map(circuit => circuit.key)).toEqual([
      circuitKeyFromName("Autódromo Hermanos Rodríguez"),
      circuitKeyFromName("Circuit de Spa-Francorchamps"),
      circuitKeyFromName("Phillip Island Grand Prix Circuit"),
      circuitKeyFromName("Silverstone Circuit")
    ])
    const spa = TEST_CIRCUITS.find(
      circuit => circuit.key === "circuit:circuit-de-spa-francorchamps"
    )
    expect(spa?.label).toBe("Circuit de Spa-Francorchamps")
    expect(spa?.place).toBe("Stavelot, Belgium")
    expect(spa?.seriesLabels).toEqual(["Formula 1", "WEC"])
  })
})

describe("save/restore round trip and consent recording", () => {
  it("replaces preferences rows, updates frequencies, writes a preferences_change consent row, and restores identically", async () => {
    const tokenStore = createMemoryTokenStore()
    const prefStore = createMemoryPreferencesStore({
      subscribers: [
        buildSubscriber({
          frequencyInstant: false,
          frequencyWeekly: true,
          frequencyMonthly: true
        })
      ],
      preferences: {
        [SUBSCRIBER_ID]: ["series:motogp", "circuit:silverstone-circuit"]
      }
    })

    const issued = await issueToken(SUBSCRIBER_ID, "preferences", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: tokenStore
    })

    const initialLoad = await loadPreferencesForToken(issued.token, {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: prefStore,
      tokenStore
    })
    expect(initialLoad).toMatchObject({
      status: "ready",
      maskedEmail: "r***@example.test",
      frequencyInstant: false,
      frequencyWeekly: true,
      topicKeys: ["circuit:silverstone-circuit", "series:motogp"]
    })

    const savedAt = new Date(BASE_TIME.getTime() + 60_000)
    const saveResult = await savePreferencesForToken(
      issued.token,
      {
        frequencyInstant: true,
        frequencyWeekly: true,
        topicKeys: [
          "series:f1",
          "circuit:circuit-de-spa-francorchamps",
          "type:on-sale",
          "type:cancelled"
        ]
      },
      { ip: "203.0.113.45", userAgent: "PitLaneTestBrowser/1.0" },
      { now: savedAt, env: ENABLED_ENV, store: prefStore, tokenStore }
    )

    expect(saveResult).toEqual({
      ok: true,
      frequencyInstant: true,
      frequencyWeekly: true,
      topicKeys: [
        "series:f1",
        "circuit:circuit-de-spa-francorchamps",
        "type:cancelled",
        "type:on-sale"
      ],
      savedAt: savedAt.toISOString()
    })

    const persistedSub = prefStore.subscribers.get(SUBSCRIBER_ID)
    expect(persistedSub?.frequencyInstant).toBe(true)
    expect(persistedSub?.frequencyWeekly).toBe(true)
    expect(persistedSub?.frequencyMonthly).toBe(false)

    expect(prefStore.preferences.get(SUBSCRIBER_ID)).toEqual([
      "series:f1",
      "circuit:circuit-de-spa-francorchamps",
      "type:cancelled",
      "type:on-sale"
    ])

    expect(prefStore.consents).toHaveLength(1)
    const consent = prefStore.consents[0]
    expect(consent.event).toBe("preferences_change")
    expect(consent.consentVersion).toBe(PREFERENCES_CONSENT_VERSION)
    expect(consent.consentText).toContain(PREFERENCES_CONSENT_STATEMENT)
    expect(consent.consentText).not.toContain(issued.token)
    expect(consent.consentText).not.toContain("reader@example.test")
    expect(consent.consentText.toLowerCase()).not.toContain("monthly")
    expect(consent.sourceUrl).toBe(PREFERENCES_SOURCE_PATH)
    expect(consent.sourceUrl).not.toContain(issued.token)
    expect(consent.ipHash).toBe(
      crypto
        .createHmac("sha256", ENABLED_ENV.NEWSLETTER_IP_HASH_SALT!)
        .update("203.0.113.45", "utf8")
        .digest("hex")
    )
    expect(consent.ipHash).not.toContain("203.0.113.45")
    expect(consent.userAgent).toBe("PitLaneTestBrowser/1.0")

    const reloaded = await loadPreferencesForToken(issued.token, {
      now: new Date(savedAt.getTime() + 5000),
      env: ENABLED_ENV,
      store: prefStore,
      tokenStore
    })
    expect(reloaded).toMatchObject({
      status: "ready",
      frequencyInstant: true,
      frequencyWeekly: true,
      topicKeys: [
        "circuit:circuit-de-spa-francorchamps",
        "series:f1",
        "type:cancelled",
        "type:on-sale"
      ]
    })
  })

  it("saves an only-instant subscriber with weekly off and monthly off", async () => {
    const tokenStore = createMemoryTokenStore()
    const prefStore = createMemoryPreferencesStore({
      subscribers: [
        buildSubscriber({ frequencyInstant: false, frequencyWeekly: true })
      ]
    })
    const issued = await issueToken(SUBSCRIBER_ID, "preferences", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: tokenStore
    })

    const saved = await savePreferencesForToken(
      issued.token,
      {
        frequencyInstant: true,
        frequencyWeekly: false,
        topicKeys: ["series:f1"]
      },
      {},
      { now: BASE_TIME, env: ENABLED_ENV, store: prefStore, tokenStore }
    )

    expect(saved).toMatchObject({
      ok: true,
      frequencyInstant: true,
      frequencyWeekly: false,
      topicKeys: ["series:f1"]
    })

    const stored = prefStore.subscribers.get(SUBSCRIBER_ID)!
    expect(stored.frequencyInstant).toBe(true)
    expect(stored.frequencyWeekly).toBe(false)
    expect(stored.frequencyMonthly).toBe(false)

    const reloaded = await loadPreferencesForToken(issued.token, {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: prefStore,
      tokenStore
    })
    expect(reloaded).toMatchObject({
      status: "ready",
      frequencyInstant: true,
      frequencyWeekly: false
    })
    expect(
      itemMatchesPreferences(
        { series: "f1", circuit: "silverstone-circuit", type: "on-sale" },
        reloaded.status === "ready" ? reloaded.topicKeys : []
      )
    ).toBe(true)
  })
})

describe("validation and invalid key rejection", () => {
  it("rejects race keys, unknown series, unknown change types, unknown circuits, and malformed keys without writing to the DB", async () => {
    const tokenStore = createMemoryTokenStore()
    const prefStore = createMemoryPreferencesStore({
      preferences: { [SUBSCRIBER_ID]: ["series:f1"] }
    })
    const issued = await issueToken(SUBSCRIBER_ID, "preferences", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: tokenStore
    })

    const badPayloads = [
      ["race:belgian-grand-prix-2027-f1-2027"],
      ["series:nascar"],
      ["type:price-cut"],
      ["circuit:made-up-oval-circuit"],
      ["series:F1"],
      ["circuit:Circuit de Spa-Francorchamps"],
      [""],
      ["series:f1", "circuit:not-real"]
    ]

    for (const topicKeys of badPayloads) {
      const result = await savePreferencesForToken(
        issued.token,
        {
          frequencyInstant: false,
          frequencyWeekly: true,
          topicKeys
        },
        {},
        { now: BASE_TIME, env: ENABLED_ENV, store: prefStore, tokenStore }
      )
      expect(result.ok).toBe(false)
      if (!result.ok) {
        expect(result.code).toBe("validation_error")
      }
    }

    expect(prefStore.preferences.get(SUBSCRIBER_ID)).toEqual(["series:f1"])
    expect(prefStore.consents).toHaveLength(0)
  })

  it("rejects saving with both frequencies turned off or empty narrowed change types", () => {
    const known = new Set(TEST_CIRCUITS.map(circuit => circuit.key))

    const noFreq = validatePreferenceSaveInput(
      { frequencyInstant: false, frequencyWeekly: false, topicKeys: [] },
      known
    )
    expect(noFreq.ok).toBe(false)

    const noTypes = validatePreferenceSaveInput(
      {
        frequencyInstant: false,
        frequencyWeekly: true,
        topicKeys: ["series:f1"],
        allChangeTypes: false
      },
      known
    )
    expect(noTypes.ok).toBe(false)
  })
})

describe("feature flag, token verification and unsubscribe", () => {
  it("stays inert when NEWSLETTER_SIGNUP_ENABLED is not strictly 'true'", async () => {
    const tokenStore = createMemoryTokenStore()
    const prefStore = createMemoryPreferencesStore()
    const issued = await issueToken(SUBSCRIBER_ID, "preferences", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: tokenStore
    })

    for (const flag of [undefined, "", "false", "TRUE", "1"]) {
      const env: Record<string, string | undefined> = {
        ...ENABLED_ENV,
        NEWSLETTER_SIGNUP_ENABLED: flag
      }
      await expect(
        loadPreferencesForToken(issued.token, {
          env,
          store: prefStore,
          tokenStore
        })
      ).resolves.toEqual({ status: "disabled" })

      await expect(
        savePreferencesForToken(
          issued.token,
          { frequencyInstant: true, frequencyWeekly: false, topicKeys: [] },
          {},
          { env, store: prefStore, tokenStore }
        )
      ).resolves.toEqual({
        ok: false,
        code: "disabled",
        error: SIGNUP_DISABLED_MESSAGE
      })

      await expect(
        unsubscribeForPreferencesToken(
          issued.token,
          {},
          { env, store: prefStore, tokenStore }
        )
      ).resolves.toEqual({
        ok: false,
        code: "disabled",
        error: SIGNUP_DISABLED_MESSAGE
      })
    }
    expect(prefStore.consents).toHaveLength(0)
  })

  it("rejects unknown tokens, wrong-purpose tokens and inactive subscribers with the same neutral error", async () => {
    const tokenStore = createMemoryTokenStore()
    const confirmToken = await issueToken(SUBSCRIBER_ID, "confirm", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: tokenStore
    })
    const unsubToken = await issueToken(SUBSCRIBER_ID, "unsubscribe", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: tokenStore
    })
    const prefToken = await issueToken(SUBSCRIBER_ID, "preferences", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: tokenStore
    })

    const activeStore = createMemoryPreferencesStore()
    for (const badToken of [
      "not-a-real-token",
      confirmToken.token,
      unsubToken.token
    ]) {
      await expect(
        loadPreferencesForToken(badToken, {
          now: BASE_TIME,
          env: ENABLED_ENV,
          store: activeStore,
          tokenStore
        })
      ).resolves.toEqual({ status: "invalid" })

      await expect(
        savePreferencesForToken(
          badToken,
          { frequencyInstant: false, frequencyWeekly: true, topicKeys: [] },
          {},
          { now: BASE_TIME, env: ENABLED_ENV, store: activeStore, tokenStore }
        )
      ).resolves.toEqual({
        ok: false,
        code: "invalid_token",
        error: NEUTRAL_INVALID_TOKEN_MESSAGE
      })
    }

    for (const status of [
      "pending",
      "unsubscribed",
      "bounced",
      "complained",
      "suppressed"
    ] as const) {
      const inactiveStore = createMemoryPreferencesStore({
        subscribers: [buildSubscriber({ status })]
      })
      await expect(
        loadPreferencesForToken(prefToken.token, {
          now: BASE_TIME,
          env: ENABLED_ENV,
          store: inactiveStore,
          tokenStore
        })
      ).resolves.toEqual({ status: "invalid" })

      await expect(
        savePreferencesForToken(
          prefToken.token,
          {
            frequencyInstant: false,
            frequencyWeekly: true,
            topicKeys: ["series:nascar"]
          },
          {},
          { now: BASE_TIME, env: ENABLED_ENV, store: inactiveStore, tokenStore }
        )
      ).resolves.toEqual({
        ok: false,
        code: "invalid_token",
        error: NEUTRAL_INVALID_TOKEN_MESSAGE
      })
    }
  })

  it("unsubscribes an active subscriber, records an unsubscribe consent row, and blocks further edits", async () => {
    const tokenStore = createMemoryTokenStore()
    const prefStore = createMemoryPreferencesStore()
    const issued = await issueToken(SUBSCRIBER_ID, "preferences", {
      now: BASE_TIME,
      env: ENABLED_ENV,
      store: tokenStore
    })

    const unsubAt = new Date(BASE_TIME.getTime() + 120_000)
    const result = await unsubscribeForPreferencesToken(
      issued.token,
      { ip: "198.51.100.12", userAgent: "PitLaneTest/1.0" },
      { now: unsubAt, env: ENABLED_ENV, store: prefStore, tokenStore }
    )
    expect(result).toEqual({ ok: true })

    const stored = prefStore.subscribers.get(SUBSCRIBER_ID)!
    expect(stored.status).toBe("unsubscribed")
    expect(stored.unsubscribedAt).toEqual(unsubAt)
    expect(stored.frequencyInstant).toBe(false)
    expect(stored.frequencyWeekly).toBe(false)
    expect(stored.frequencyMonthly).toBe(false)

    expect(prefStore.consents).toHaveLength(1)
    expect(prefStore.consents[0].event).toBe("unsubscribe")
    expect(prefStore.consents[0].consentText).toBe(
      UNSUBSCRIBE_CONSENT_STATEMENT
    )
    expect(prefStore.consents[0].sourceUrl).toBe(PREFERENCES_SOURCE_PATH)

    await expect(
      loadPreferencesForToken(issued.token, {
        now: unsubAt,
        env: ENABLED_ENV,
        store: prefStore,
        tokenStore
      })
    ).resolves.toEqual({ status: "invalid" })
  })

  it("never stores raw IP and returns null in production if salt is unset", () => {
    expect(hashRequestIp("203.0.113.10", { NODE_ENV: "production" })).toBeNull()
    const testHash = hashRequestIp("203.0.113.10", { NODE_ENV: "test" })
    expect(testHash).toMatch(/^[0-9a-f]{64}$/)
    expect(testHash).not.toContain("203.0.113.10")
  })
})

describe("drizzlePreferencesStore transactional DB writes (mocked @/db/db)", () => {
  it("acquires advisory lock, updates subscriber with monthly=false, replaces nl_preferences and appends nl_consents", async () => {
    const updatedRow = buildSubscriber({
      frequencyInstant: true,
      frequencyWeekly: false,
      frequencyMonthly: false
    })
    const callOrder: string[] = []
    dbMocks.execute.mockImplementationOnce(async () => {
      callOrder.push("lock")
    })
    dbMocks.updateReturning.mockImplementationOnce(async () => {
      callOrder.push("update_subscriber")
      return [updatedRow]
    })
    dbMocks.deleteWhere.mockImplementationOnce(async () => {
      callOrder.push("delete_preferences")
    })
    dbMocks.insertValues.mockImplementation(async () => {
      callOrder.push("insert")
    })

    const result =
      await drizzlePreferencesStore.replacePreferencesAndRecordConsent({
        subscriberId: SUBSCRIBER_ID,
        frequencyInstant: true,
        frequencyWeekly: false,
        topicKeys: ["series:f1", "circuit:silverstone-circuit"],
        consentText: PREFERENCES_CONSENT_STATEMENT,
        consentVersion: PREFERENCES_CONSENT_VERSION,
        sourceUrl: PREFERENCES_SOURCE_PATH,
        ipHash: "a".repeat(64),
        userAgent: "TestAgent",
        now: BASE_TIME
      })

    expect(result).toEqual(updatedRow)
    expect(dbMocks.transaction).toHaveBeenCalledTimes(1)
    expect(callOrder).toEqual([
      "lock",
      "update_subscriber",
      "delete_preferences",
      "insert",
      "insert"
    ])
    expect(dbMocks.update).toHaveBeenCalledWith(nlSubscribersTable)
    expect(dbMocks.updateSet).toHaveBeenCalledWith({
      frequencyInstant: true,
      frequencyWeekly: false,
      frequencyMonthly: false,
      updatedAt: BASE_TIME
    })
    expect(dbMocks.del).toHaveBeenCalledWith(nlPreferencesTable)
    expect(dbMocks.insert).toHaveBeenNthCalledWith(1, nlPreferencesTable)
    expect(dbMocks.insert).toHaveBeenNthCalledWith(2, nlConsentsTable)
  })

  it("unsubscribes atomically inside db.transaction with advisory lock, clears frequencies and appends an unsubscribe consent row", async () => {
    const unsubscribedRow = buildSubscriber({
      status: "unsubscribed",
      unsubscribedAt: BASE_TIME,
      frequencyInstant: false,
      frequencyWeekly: false,
      frequencyMonthly: false
    })
    const callOrder: string[] = []
    dbMocks.execute.mockImplementationOnce(async () => {
      callOrder.push("lock")
    })
    dbMocks.updateReturning.mockImplementationOnce(async () => {
      callOrder.push("update_subscriber")
      return [unsubscribedRow]
    })
    dbMocks.insertValues.mockImplementationOnce(async () => {
      callOrder.push("insert_consent")
    })

    const result = await drizzlePreferencesStore.unsubscribeActiveSubscriber({
      subscriberId: SUBSCRIBER_ID,
      consentText: UNSUBSCRIBE_CONSENT_STATEMENT,
      consentVersion: PREFERENCES_CONSENT_VERSION,
      sourceUrl: PREFERENCES_SOURCE_PATH,
      ipHash: "b".repeat(64),
      userAgent: "TestAgent",
      now: BASE_TIME
    })

    expect(result).toEqual(unsubscribedRow)
    expect(dbMocks.transaction).toHaveBeenCalledTimes(1)
    expect(callOrder).toEqual(["lock", "update_subscriber", "insert_consent"])
    expect(dbMocks.updateSet).toHaveBeenCalledWith({
      status: "unsubscribed",
      unsubscribedAt: BASE_TIME,
      frequencyInstant: false,
      frequencyWeekly: false,
      frequencyMonthly: false,
      updatedAt: BASE_TIME
    })
    expect(dbMocks.insert).toHaveBeenCalledWith(nlConsentsTable)
  })
})
