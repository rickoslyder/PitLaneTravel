import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const resendMocks = vi.hoisted(() => ({
  batchSend: vi.fn()
}))

vi.mock("@/lib/resend", () => ({
  resend: {
    batch: {
      send: resendMocks.batchSend
    }
  }
}))

import {
  NEWSLETTER_PLAN_WARNING_THRESHOLD,
  NEWSLETTER_POSTAL_ADDRESS,
  NEWSLETTER_POSTAL_ADDRESS_LINES,
  NEWSLETTER_RESEND_DAILY_CAP,
  NEWSLETTER_RESEND_MONTHLY_CAP
} from "@/config/newsletter"
import {
  type InsertNlSend,
  type InsertNlToken,
  type SelectNlIssue,
  type SelectNlSend,
  type SelectNlSetting,
  type SelectNlSubscriber,
  type SelectNlToken
} from "@/db/schema/newsletter-schema"
import { scanNewsletter } from "./leak-scan"
import {
  LIST_UNSUBSCRIBE_MAILTO,
  LIST_UNSUBSCRIBE_POST_VALUE
} from "./list-unsubscribe"
import { type SettingsStore } from "./settings"
import {
  COUNTED_SENT_STATUSES,
  RESEND_BATCH_SIZE,
  buildBatchIdempotencyKey,
  buildSendIdempotencyKey,
  computeVariantHash,
  defaultResendBatchClient,
  resetSendIssueReplyToWarningStateForTests,
  sendIssue,
  toWeeklyDigestItem,
  type CandidateSubscriber,
  type MarkSendSentUpdate,
  type NewsletterBatchClient,
  type NewsletterBatchSendRequest,
  type SendIssueItem,
  type SendIssueStore,
  type SendStatusUpdate,
  type SendableIssueKind
} from "./send-issue"
import {
  consumeToken,
  issueToken,
  type TokenPurpose,
  type TokenStore
} from "./tokens"

const BASE_NOW = new Date("2027-03-11T15:00:00.000Z")
const TOKEN_SECRET = "test-send-pipeline-token-secret"
const REAL_POSTAL_ADDRESS = NEWSLETTER_POSTAL_ADDRESS

const ENABLED_ENV = {
  NODE_ENV: "test",
  NEWSLETTER_SENDING_ENABLED: "true",
  NEWSLETTER_TOKEN_SECRET: TOKEN_SECRET
} as const

function buildSettings(
  overrides: Partial<SelectNlSetting> = {}
): SelectNlSetting {
  return {
    id: 1,
    sendingEnabled: true,
    dryRunIssuesRemaining: 0,
    dailySendCap: 10000,
    canaryPercent: 5,
    canaryMin: 20,
    canaryMax: 200,
    canaryWaitMinutes: 60,
    bouncePausePct: "2.00",
    complaintPausePct: "0.10",
    complaintStopPct: "0.30",
    maxAlertsPerSubscriberPerDay: 1,
    postalAddress: REAL_POSTAL_ADDRESS,
    senderName: "PitLane Travel",
    senderAddress: "updates@notifications.pitlanetravel.com",
    createdAt: BASE_NOW,
    updatedAt: BASE_NOW,
    ...overrides
  }
}

function buildIssue(overrides: Partial<SelectNlIssue> = {}): SelectNlIssue {
  return {
    id: "issue-weekly-2027-03-11",
    kind: "weekly",
    issueKey: "weekly-2027-03-11",
    status: "gated",
    scheduledFor: BASE_NOW,
    sentAt: null,
    holdReason: null,
    dryRunReport: null,
    resumeAfter: null,
    createdAt: BASE_NOW,
    updatedAt: BASE_NOW,
    ...overrides
  }
}

function buildItem(overrides: Partial<SendIssueItem> = {}): SendIssueItem {
  return {
    id: "item-f1-spa-on-sale",
    changeType: "on-sale",
    seriesKey: "f1",
    circuitKey: "circuit-de-spa-francorchamps",
    raceKey: "belgian-grand-prix-2027-f1-2027",
    headline: "Belgian Grand Prix 2027 grandstand seats open for general sale",
    body: "The circuit ticket office opened general sale for Gold 3 and Gold 7 seats on March 10, 2027, about 18 km (11 miles) from Verviers station.",
    factKey: "ticket_status",
    factValue: { ticket_status: "on_sale" },
    pagePath: "/races/belgian-grand-prix-2027-f1-2027",
    officialSourceUrl: "https://www.spagrandprix.com/en/tickets",
    secondarySourceUrl: null,
    sourceCheckedAt: new Date("2027-03-11T09:00:00.000Z"),
    confidence: "high",
    status: "verified",
    holdReason: null,
    createdAt: BASE_NOW,
    updatedAt: BASE_NOW,
    ...overrides
  }
}

function buildSubscriber(
  index: number,
  overrides: Partial<SelectNlSubscriber> = {}
): SelectNlSubscriber {
  const id = `sub-${String(index).padStart(4, "0")}`
  return {
    id,
    email: `reader-${String(index).padStart(4, "0")}@example.test`,
    userId: null,
    status: "active",
    confirmedAt: new Date("2027-03-01T10:00:00.000Z"),
    unsubscribedAt: null,
    frequencyInstant: false,
    frequencyWeekly: true,
    frequencyMonthly: false,
    canaryBucket: index % 100,
    countryHint: "GB",
    createdAt: new Date("2027-03-01T09:00:00.000Z"),
    updatedAt: new Date("2027-03-01T10:00:00.000Z"),
    ...overrides
  }
}

function createInMemoryTokenStore() {
  const rows: SelectNlToken[] = []
  let seq = 0

  const store: TokenStore = {
    async insert(row: InsertNlToken) {
      seq += 1
      const inserted: SelectNlToken = {
        id: `tok-${seq}`,
        subscriberId: row.subscriberId,
        purpose: row.purpose,
        tokenHash: row.tokenHash,
        expiresAt: row.expiresAt ?? null,
        usedAt: row.usedAt ?? null,
        createdAt: BASE_NOW,
        updatedAt: BASE_NOW
      }
      rows.push(inserted)
      return inserted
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
      return store.insert(nextRow)
    }
  }

  return { store, rows }
}

interface InMemoryFixture {
  issues: Map<string, SelectNlIssue>
  issueItems: Map<string, SendIssueItem[]>
  subscribers: Map<string, SelectNlSubscriber>
  preferences: Map<string, string[]>
  suppressions: Set<string>
  sends: SelectNlSend[]
  store: SendIssueStore
  returnUnfilteredCandidates: boolean
}

function createInMemorySendStore(initial?: {
  issues?: SelectNlIssue[]
  issueItems?: Record<string, SendIssueItem[]>
  subscribers?: Array<{
    subscriber: SelectNlSubscriber
    topicKeys?: string[]
  }>
  suppressions?: string[]
  sends?: SelectNlSend[]
  returnUnfilteredCandidates?: boolean
}): InMemoryFixture {
  const issues = new Map<string, SelectNlIssue>()
  for (const issue of initial?.issues ?? []) {
    issues.set(issue.id, issue)
  }

  const issueItems = new Map<string, SendIssueItem[]>()
  for (const [issueId, items] of Object.entries(initial?.issueItems ?? {})) {
    issueItems.set(issueId, [...items])
  }

  const subscribers = new Map<string, SelectNlSubscriber>()
  const preferences = new Map<string, string[]>()
  for (const entry of initial?.subscribers ?? []) {
    subscribers.set(entry.subscriber.id, { ...entry.subscriber })
    preferences.set(entry.subscriber.id, [...(entry.topicKeys ?? [])])
  }

  const suppressions = new Set(
    (initial?.suppressions ?? []).map(email => email.trim().toLowerCase())
  )
  const sends: SelectNlSend[] = (initial?.sends ?? []).map(row => ({ ...row }))
  let sendSeq = sends.length
  const countedSet = new Set<string>(COUNTED_SENT_STATUSES)
  let dispatchLockChain: Promise<void> = Promise.resolve()

  const fixture: InMemoryFixture = {
    issues,
    issueItems,
    subscribers,
    preferences,
    suppressions,
    sends,
    returnUnfilteredCandidates: initial?.returnUnfilteredCandidates ?? false,
    store: {
      async getIssue(issueId) {
        return issues.get(issueId) ?? null
      },

      async listIssueItems(issueId) {
        return [...(issueItems.get(issueId) ?? [])]
      },

      async listSendsForIssue(issueId) {
        return sends
          .filter(row => row.issueId === issueId)
          .map(row => ({ ...row }))
      },

      async listQueuedSendIds(sendIds) {
        const wanted = new Set(sendIds)
        const queued = new Set<string>()
        for (const row of sends) {
          if (wanted.has(row.id) && row.status === "queued") {
            queued.add(row.id)
          }
        }
        return queued
      },

      async listCandidateSubscribers(kind: SendableIssueKind) {
        const result: CandidateSubscriber[] = []
        for (const subscriber of subscribers.values()) {
          if (!fixture.returnUnfilteredCandidates) {
            if (subscriber.status !== "active") continue
            if (subscriber.unsubscribedAt !== null) continue
            if (kind === "weekly" && !subscriber.frequencyWeekly) continue
            if (kind === "instant" && !subscriber.frequencyInstant) continue
            if (suppressions.has(subscriber.email.trim().toLowerCase())) {
              continue
            }
          }
          result.push({
            subscriber: { ...subscriber },
            topicKeys: [...(preferences.get(subscriber.id) ?? [])]
          })
        }
        return result
      },

      async findSuppressedEmails(normalizedEmails) {
        const found = new Set<string>()
        for (const email of normalizedEmails) {
          const lower = email.trim().toLowerCase()
          if (suppressions.has(lower)) {
            found.add(lower)
          }
        }
        return found
      },

      async loadSubscriberStates(subscriberIds) {
        const found: SelectNlSubscriber[] = []
        const suppressedEmails = new Set<string>()
        for (const id of new Set(subscriberIds)) {
          const subscriber = subscribers.get(id)
          if (!subscriber) continue
          found.push({ ...subscriber })
          const lower = subscriber.email.trim().toLowerCase()
          if (suppressions.has(lower)) {
            suppressedEmails.add(lower)
          }
        }
        return { subscribers: found, suppressedEmails }
      },

      async insertSendsIfAbsent(rows: readonly InsertNlSend[]) {
        const inserted: SelectNlSend[] = []
        for (const row of rows) {
          const exists = sends.some(
            existing =>
              existing.issueId === row.issueId &&
              existing.subscriberId === row.subscriberId
          )
          if (exists) continue
          sendSeq += 1
          const created: SelectNlSend = {
            id: row.id ?? `send-${sendSeq}`,
            issueId: row.issueId,
            subscriberId: row.subscriberId,
            variantHash: row.variantHash ?? null,
            slice: row.slice,
            resendEmailId: row.resendEmailId ?? null,
            status: row.status ?? "queued",
            sentAt: row.sentAt ?? null,
            createdAt: BASE_NOW,
            updatedAt: BASE_NOW
          }
          sends.push(created)
          inserted.push({ ...created })
        }
        return inserted
      },

      async updateSendStatuses(updates: readonly SendStatusUpdate[]) {
        for (const update of updates) {
          const target = sends.find(row => row.id === update.sendId)
          if (!target) continue
          target.status = update.status
          if (update.variantHash !== undefined) {
            target.variantHash = update.variantHash
          }
          target.updatedAt = update.updatedAt
        }
      },

      async markSendsSent(updates: readonly MarkSendSentUpdate[]) {
        for (const update of updates) {
          const target = sends.find(row => row.id === update.sendId)
          if (!target) continue
          target.status = "sent"
          target.resendEmailId = update.resendEmailId
          target.sentAt = update.sentAt
          target.updatedAt = update.sentAt
        }
      },

      async countSentSince(since: Date) {
        return sends.filter(
          row =>
            countedSet.has(row.status) &&
            row.sentAt !== null &&
            row.sentAt.getTime() >= since.getTime()
        ).length
      },

      async countRecentSendsBySubscriber({ subscriberIds, issueKind, since }) {
        const idSet = new Set(subscriberIds)
        const counts = new Map<string, number>()
        for (const row of sends) {
          if (!idSet.has(row.subscriberId)) continue
          if (!countedSet.has(row.status)) continue
          if (!row.sentAt || row.sentAt.getTime() < since.getTime()) continue
          const issue = issues.get(row.issueId)
          if (!issue || issue.kind !== issueKind) continue
          counts.set(row.subscriberId, (counts.get(row.subscriberId) ?? 0) + 1)
        }
        return counts
      },

      async withSendDispatchLock<T>(
        fn: (lockedStore: SendIssueStore) => Promise<T>
      ): Promise<T> {
        const previous = dispatchLockChain
        let release!: () => void
        dispatchLockChain = new Promise<void>(resolve => {
          release = resolve
        })
        await previous
        try {
          return await fn(fixture.store)
        } finally {
          release()
        }
      }
    }
  }

  return fixture
}

function createFakeResendClient(options?: {
  onSendBatch?: (
    request: NewsletterBatchSendRequest,
    callIndex: number
  ) => void | Promise<void>
  failOnCallIndex?: number
  throwOnCallIndex?: number
}) {
  const calls: NewsletterBatchSendRequest[] = []
  let emailSeq = 0

  const client: NewsletterBatchClient = {
    async sendBatch(request) {
      const callIndex = calls.length
      calls.push(request)
      if (options?.onSendBatch) {
        await options.onSendBatch(request, callIndex)
      }
      if (options?.throwOnCallIndex === callIndex) {
        throw new Error("simulated transport timeout")
      }
      if (options?.failOnCallIndex === callIndex) {
        return {
          ids: null,
          error: {
            name: "rate_limit_exceeded",
            message: "Too many requests"
          }
        }
      }
      const ids = request.messages.map(() => {
        emailSeq += 1
        return `re_msg_${emailSeq}`
      })
      return { ids, error: null }
    }
  }

  return { client, calls }
}

function createFastMockRenderer() {
  const renderDigest = vi.fn(
    async (
      props: Parameters<
        typeof import("@/components/emails/newsletter-weekly-digest").renderWeeklyDigest
      >[0]
    ) => {
      const ids = props.items.map(item => item.id).join(",")
      return {
        subject:
          props.subject ?? `PitLane Travel weekly roundup: March 11, 2027`,
        previewText: `Updates: ${ids}`,
        html: `<html><body><p>Items: ${ids}</p><a href="${props.preferencesUrl}">Preferences</a><a href="${props.unsubscribeUrl}">Unsubscribe</a><p>${props.postalAddress}</p></body></html>`,
        text: `Items: ${ids}\nPreferences: ${props.preferencesUrl}\nUnsubscribe: ${props.unsubscribeUrl}\n${props.postalAddress}`
      }
    }
  )
  return renderDigest
}

beforeEach(() => {
  vi.restoreAllMocks()
  vi.spyOn(console, "warn").mockImplementation(() => {})
  resendMocks.batchSend.mockReset()
  resetSendIssueReplyToWarningStateForTests()
})

describe("sendIssue hard kill-switch and fail-closed guards", () => {
  it("refuses to run with disabled settings (DB off, env off, empty address) and makes zero Resend calls", async () => {
    const issue = buildIssue()
    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers: [{ subscriber: buildSubscriber(1) }]
    })
    const { store: tokenStore, rows: tokens } = createInMemoryTokenStore()
    const { client: resendClient, calls } = createFakeResendClient()
    const renderDigest = createFastMockRenderer()

    const defaultSettingsStore: SettingsStore = {
      async readSettings() {
        return buildSettings({
          sendingEnabled: false,
          postalAddress: ""
        })
      }
    }

    const result = await sendIssue(issue.id, {
      env: { NODE_ENV: "test", NEWSLETTER_TOKEN_SECRET: TOKEN_SECRET },
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: defaultSettingsStore,
      tokenStore,
      resendClient,
      renderDigest
    })

    expect(result.status).toBe("blocked")
    expect(result.blockReasons).toEqual([
      "db_sending_disabled",
      "env_sending_disabled",
      "postal_address_missing"
    ])
    expect(result.sent).toBe(0)
    expect(calls).toHaveLength(0)
    expect(renderDigest).not.toHaveBeenCalled()
    expect(dbFixture.sends).toHaveLength(0)
    expect(tokens).toHaveLength(0)
  })

  it.each([
    {
      label: "DB sending_enabled is false",
      settings: buildSettings({ sendingEnabled: false }),
      env: ENABLED_ENV,
      expectedReason: "db_sending_disabled"
    },
    {
      label: "env NEWSLETTER_SENDING_ENABLED is not 'true'",
      settings: buildSettings(),
      env: {
        NODE_ENV: "test",
        NEWSLETTER_SENDING_ENABLED: "false",
        NEWSLETTER_TOKEN_SECRET: TOKEN_SECRET
      },
      expectedReason: "env_sending_disabled"
    },
    {
      label: "postal_address is empty",
      settings: buildSettings({ postalAddress: "" }),
      env: ENABLED_ENV,
      expectedReason: "postal_address_missing"
    },
    {
      label: "nl_settings row is missing",
      settings: null,
      env: ENABLED_ENV,
      expectedReason: "settings_row_missing"
    }
  ])(
    "refuses to send when $label",
    async ({ settings, env, expectedReason }) => {
      const issue = buildIssue()
      const dbFixture = createInMemorySendStore({
        issues: [issue],
        issueItems: { [issue.id]: [buildItem()] },
        subscribers: [{ subscriber: buildSubscriber(1) }]
      })
      const { store: tokenStore } = createInMemoryTokenStore()
      const { client: resendClient, calls } = createFakeResendClient()

      const result = await sendIssue(issue.id, {
        env,
        now: BASE_NOW,
        store: dbFixture.store,
        settingsStore: {
          async readSettings() {
            return settings
          }
        },
        tokenStore,
        resendClient,
        renderDigest: createFastMockRenderer()
      })

      expect(result.status).toBe("blocked")
      expect(result.blockReasons).toContain(expectedReason)
      expect(calls).toHaveLength(0)
      expect(dbFixture.sends).toHaveLength(0)
    }
  )

  it("refuses to run when nl_settings cannot be read", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    const issue = buildIssue()
    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers: [{ subscriber: buildSubscriber(1) }]
    })
    const { client: resendClient, calls } = createFakeResendClient()

    const result = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: {
        async readSettings() {
          throw new Error("connection refused")
        }
      },
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer()
    })

    expect(result.status).toBe("blocked")
    expect(result.blockReasons).toContain("settings_read_error")
    expect(calls).toHaveLength(0)
    expect(dbFixture.sends).toHaveLength(0)
  })

  it("refuses dry_run, draft, held, paused, aborted, canary_wait issues and monthly issues", async () => {
    const blockedStatuses: SelectNlIssue["status"][] = [
      "draft",
      "held",
      "dry_run",
      "canary_wait",
      "paused",
      "aborted"
    ]
    const settingsStore: SettingsStore = {
      async readSettings() {
        return buildSettings()
      }
    }

    for (const status of blockedStatuses) {
      const issue = buildIssue({ id: `issue-${status}`, status })
      const dbFixture = createInMemorySendStore({
        issues: [issue],
        issueItems: { [issue.id]: [buildItem()] },
        subscribers: [{ subscriber: buildSubscriber(1) }]
      })
      const { client: resendClient, calls } = createFakeResendClient()

      const result = await sendIssue(issue.id, {
        env: ENABLED_ENV,
        now: BASE_NOW,
        store: dbFixture.store,
        settingsStore,
        tokenStore: createInMemoryTokenStore().store,
        resendClient,
        renderDigest: createFastMockRenderer()
      })

      expect(result.status).toBe("issue_not_sendable")
      expect(calls).toHaveLength(0)
    }

    const monthlyIssue = buildIssue({ id: "issue-monthly", kind: "monthly" })
    const monthlyDb = createInMemorySendStore({
      issues: [monthlyIssue],
      issueItems: { [monthlyIssue.id]: [buildItem()] },
      subscribers: [{ subscriber: buildSubscriber(1) }]
    })
    const { client: monthlyClient, calls: monthlyCalls } =
      createFakeResendClient()

    const monthlyResult = await sendIssue(monthlyIssue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: monthlyDb.store,
      settingsStore,
      tokenStore: createInMemoryTokenStore().store,
      resendClient: monthlyClient,
      renderDigest: createFastMockRenderer()
    })

    expect(monthlyResult.status).toBe("unsupported_kind")
    expect(monthlyCalls).toHaveLength(0)
  })
})

describe("sendIssue subscriber selection and suppression", () => {
  it("excludes pending, unsubscribed, bounced, complained, suppressed, nl_suppressions and non-matching frequency", async () => {
    const issue = buildIssue()
    const activeWeekly = buildSubscriber(1, {
      status: "active",
      frequencyWeekly: true
    })
    const activeBoth = buildSubscriber(2, {
      status: "active",
      frequencyWeekly: true,
      frequencyInstant: true
    })
    const pendingSub = buildSubscriber(3, {
      status: "pending",
      frequencyWeekly: true
    })
    const unsubscribedSub = buildSubscriber(4, {
      status: "unsubscribed",
      unsubscribedAt: new Date("2027-03-05T00:00:00.000Z"),
      frequencyWeekly: true
    })
    const bouncedSub = buildSubscriber(5, {
      status: "bounced",
      frequencyWeekly: true
    })
    const complainedSub = buildSubscriber(6, {
      status: "complained",
      frequencyWeekly: true
    })
    const suppressedStatusSub = buildSubscriber(7, {
      status: "suppressed",
      frequencyWeekly: true
    })
    const activeInSuppressionTable = buildSubscriber(8, {
      status: "active",
      email: "Suppressed.Reader@Example.Test",
      frequencyWeekly: true
    })
    const instantOnlySub = buildSubscriber(9, {
      status: "active",
      frequencyWeekly: false,
      frequencyInstant: true
    })
    const activeWithUnsubTimestamp = buildSubscriber(10, {
      status: "active",
      unsubscribedAt: new Date("2027-03-06T00:00:00.000Z"),
      frequencyWeekly: true
    })

    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers: [
        { subscriber: activeWeekly },
        { subscriber: activeBoth },
        { subscriber: pendingSub },
        { subscriber: unsubscribedSub },
        { subscriber: bouncedSub },
        { subscriber: complainedSub },
        { subscriber: suppressedStatusSub },
        { subscriber: activeInSuppressionTable },
        { subscriber: instantOnlySub },
        { subscriber: activeWithUnsubTimestamp }
      ],
      suppressions: ["suppressed.reader@example.test"],
      returnUnfilteredCandidates: true
    })
    const { client: resendClient, calls } = createFakeResendClient()

    const result = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: {
        async readSettings() {
          return buildSettings()
        }
      },
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer()
    })

    expect(result.status).toBe("completed")
    expect(result.sent).toBe(2)
    expect(calls).toHaveLength(1)
    expect(calls[0].messages.map(m => m.to)).toEqual([
      activeWeekly.email,
      activeBoth.email
    ])
  })

  it("excludes unsubscribed, bounced, complained and suppressed subscribers even if previously queued", async () => {
    const issue = buildIssue()
    const stillActive = buildSubscriber(1, { status: "active" })
    const nowUnsubscribed = buildSubscriber(2, {
      status: "unsubscribed",
      unsubscribedAt: new Date("2027-03-11T14:00:00.000Z")
    })
    const nowBounced = buildSubscriber(3, { status: "bounced" })
    const nowComplained = buildSubscriber(4, { status: "complained" })
    const nowInSuppressions = buildSubscriber(5, { status: "active" })

    const preQueuedSends: SelectNlSend[] = [
      stillActive,
      nowUnsubscribed,
      nowBounced,
      nowComplained,
      nowInSuppressions
    ].map((sub, idx) => ({
      id: `queued-send-${idx + 1}`,
      issueId: issue.id,
      subscriberId: sub.id,
      variantHash: "old-hash",
      slice: "main",
      resendEmailId: null,
      status: "queued",
      sentAt: null,
      createdAt: BASE_NOW,
      updatedAt: BASE_NOW
    }))

    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers: [
        { subscriber: stillActive },
        { subscriber: nowUnsubscribed },
        { subscriber: nowBounced },
        { subscriber: nowComplained },
        { subscriber: nowInSuppressions }
      ],
      suppressions: [nowInSuppressions.email],
      sends: preQueuedSends
    })
    const { client: resendClient, calls } = createFakeResendClient()

    const result = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: {
        async readSettings() {
          return buildSettings()
        }
      },
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer()
    })

    expect(result.status).toBe("completed")
    expect(result.sent).toBe(1)
    expect(result.suppressed).toBe(4)
    expect(calls).toHaveLength(1)
    expect(calls[0].messages.map(m => m.to)).toEqual([stillActive.email])

    const statusBySub = new Map(
      dbFixture.sends.map(row => [row.subscriberId, row.status])
    )
    expect(statusBySub.get(stillActive.id)).toBe("sent")
    expect(statusBySub.get(nowUnsubscribed.id)).toBe("suppressed")
    expect(statusBySub.get(nowBounced.id)).toBe("suppressed")
    expect(statusBySub.get(nowComplained.id)).toBe("suppressed")
    expect(statusBySub.get(nowInSuppressions.id)).toBe("suppressed")
  })

  it("re-checks suppression mid-run before the next batch and marks newly unsubscribed/suppressed rows suppressed", async () => {
    const issue = buildIssue()
    const subscribers = Array.from({ length: 105 }, (_, i) => ({
      subscriber: buildSubscriber(i + 1)
    }))

    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers
    })

    const sub102 = subscribers[101].subscriber
    const sub103 = subscribers[102].subscriber

    const { client: resendClient, calls } = createFakeResendClient({
      onSendBatch(_req, callIndex) {
        if (callIndex === 0) {
          const live102 = dbFixture.subscribers.get(sub102.id)!
          live102.status = "unsubscribed"
          live102.unsubscribedAt = BASE_NOW
          dbFixture.suppressions.add(sub103.email.toLowerCase())
        }
      }
    })

    const result = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: {
        async readSettings() {
          return buildSettings()
        }
      },
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer(),
      planDailyCap: 10000
    })

    expect(result.status).toBe("completed")
    expect(result.sent).toBe(103)
    expect(result.suppressed).toBe(2)
    expect(calls).toHaveLength(2)
    expect(calls[0].messages).toHaveLength(100)
    expect(calls[1].messages).toHaveLength(3)
    expect(calls[1].messages.map(m => m.to)).not.toContain(sub102.email)
    expect(calls[1].messages.map(m => m.to)).not.toContain(sub103.email)

    expect(
      dbFixture.sends.find(row => row.subscriberId === sub102.id)?.status
    ).toBe("suppressed")
    expect(
      dbFixture.sends.find(row => row.subscriberId === sub103.id)?.status
    ).toBe("suppressed")
  })
})

describe("sendIssue per-subscriber slices, variant caching and skipped empty slices", () => {
  it("matches series OR circuit AND change-type rules, skips empty slices, and renders once per distinct variant_hash", async () => {
    const issue = buildIssue()
    const f1SpaOnSale = buildItem({
      id: "item-1",
      seriesKey: "f1",
      circuitKey: "circuit-de-spa-francorchamps",
      changeType: "on-sale"
    })
    const motoSilverstoneMoved = buildItem({
      id: "item-2",
      seriesKey: "motogp",
      circuitKey: "silverstone-circuit",
      changeType: "date-moved",
      pagePath: "/races/grand-prix-of-great-britain-2027-motogp-2027",
      officialSourceUrl: "https://www.motogp.com/en/calendar"
    })
    const f1MonzaTransport = buildItem({
      id: "item-3",
      seriesKey: "f1",
      circuitKey: "autodromo-nazionale-monza",
      changeType: "transport",
      pagePath: "/circuits/autodromo-nazionale-monza",
      officialSourceUrl: "https://www.monzanet.it/en/info"
    })
    const heldItem = buildItem({
      id: "item-held",
      seriesKey: "wec",
      circuitKey: "circuit-de-la-sarthe",
      changeType: "on-sale",
      status: "held"
    })
    const baselineItem = buildItem({
      id: "item-baseline",
      seriesKey: "indycar",
      circuitKey: "indianapolis-motor-speedway",
      changeType: "on-sale",
      headline: null
    })

    const subEverything1 = buildSubscriber(1)
    const subEverything2 = buildSubscriber(2)
    const subF1OrSilverstone = buildSubscriber(3)
    const subF1OnlyOnSale1 = buildSubscriber(4)
    const subF1OnlyOnSale2 = buildSubscriber(5)
    const subIndyOnly = buildSubscriber(6)
    const subF1CancelledOnly = buildSubscriber(7)

    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: {
        [issue.id]: [
          f1SpaOnSale,
          motoSilverstoneMoved,
          f1MonzaTransport,
          heldItem,
          baselineItem
        ]
      },
      subscribers: [
        { subscriber: subEverything1, topicKeys: [] },
        { subscriber: subEverything2, topicKeys: [] },
        {
          subscriber: subF1OrSilverstone,
          topicKeys: ["series:f1", "circuit:silverstone-circuit"]
        },
        {
          subscriber: subF1OnlyOnSale1,
          topicKeys: ["series:f1", "type:on-sale"]
        },
        {
          subscriber: subF1OnlyOnSale2,
          topicKeys: ["circuit:circuit-de-spa-francorchamps", "type:on-sale"]
        },
        { subscriber: subIndyOnly, topicKeys: ["series:indycar"] },
        {
          subscriber: subF1CancelledOnly,
          topicKeys: ["series:f1", "type:cancelled"]
        }
      ]
    })

    const { store: tokenStore, rows: tokens } = createInMemoryTokenStore()
    const { client: resendClient, calls } = createFakeResendClient()
    const renderDigest = createFastMockRenderer()

    const result = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: {
        async readSettings() {
          return buildSettings()
        }
      },
      tokenStore,
      resendClient,
      renderDigest
    })

    expect(result.status).toBe("completed")
    expect(result.sent).toBe(5)
    expect(result.skipped).toBe(2)
    expect(result.distinctVariantsRendered).toBe(2)
    expect(renderDigest).toHaveBeenCalledTimes(2)

    const sentByEmail = new Map(
      calls[0].messages.map(message => [message.to, message])
    )
    expect(sentByEmail.get(subEverything1.email)?.text).toContain(
      "Items: item-1,item-2,item-3"
    )
    expect(sentByEmail.get(subEverything2.email)?.text).toContain(
      "Items: item-1,item-2,item-3"
    )
    expect(sentByEmail.get(subF1OrSilverstone.email)?.text).toContain(
      "Items: item-1,item-2,item-3"
    )
    expect(sentByEmail.get(subF1OnlyOnSale1.email)?.text).toContain(
      "Items: item-1"
    )
    expect(sentByEmail.get(subF1OnlyOnSale2.email)?.text).toContain(
      "Items: item-1"
    )
    expect(sentByEmail.has(subIndyOnly.email)).toBe(false)
    expect(sentByEmail.has(subF1CancelledOnly.email)).toBe(false)

    const allThreeHash = computeVariantHash({
      issueId: issue.id,
      kind: "weekly",
      issueKey: issue.issueKey,
      itemIds: ["item-1", "item-2", "item-3"]
    })
    const onSaleOnlyHash = computeVariantHash({
      issueId: issue.id,
      kind: "weekly",
      issueKey: issue.issueKey,
      itemIds: ["item-1"]
    })

    const sendBySub = new Map(
      dbFixture.sends.map(row => [row.subscriberId, row])
    )
    expect(sendBySub.get(subEverything1.id)?.variantHash).toBe(allThreeHash)
    expect(sendBySub.get(subF1OrSilverstone.id)?.variantHash).toBe(allThreeHash)
    expect(sendBySub.get(subF1OnlyOnSale1.id)?.variantHash).toBe(onSaleOnlyHash)
    expect(sendBySub.get(subF1OnlyOnSale2.id)?.variantHash).toBe(onSaleOnlyHash)
    expect(sendBySub.get(subIndyOnly.id)?.status).toBe("skipped")
    expect(sendBySub.get(subIndyOnly.id)?.variantHash).toBeNull()
    expect(sendBySub.get(subF1CancelledOnly.id)?.status).toBe("skipped")
    expect(sendBySub.get(subF1CancelledOnly.id)?.variantHash).toBeNull()

    expect(
      tokens.some(
        tok =>
          tok.subscriberId === subIndyOnly.id ||
          tok.subscriberId === subF1CancelledOnly.id
      )
    ).toBe(false)
  })
})

describe("sendIssue write-before-send, idempotency and batching", () => {
  it("writes queued nl_sends rows before invoking Resend and makes re-runs idempotent without duplicates", async () => {
    const issue = buildIssue()
    const subscribers = [
      { subscriber: buildSubscriber(1), topicKeys: ["series:f1"] },
      { subscriber: buildSubscriber(2), topicKeys: ["series:f1"] },
      { subscriber: buildSubscriber(3), topicKeys: ["series:wec"] }
    ]

    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers
    })

    const observedStatusesAtSendTime: Array<SelectNlSend["status"]> = []
    const { client: resendClient, calls } = createFakeResendClient({
      onSendBatch() {
        for (const row of dbFixture.sends) {
          observedStatusesAtSendTime.push(row.status)
        }
      }
    })
    const settingsStore: SettingsStore = {
      async readSettings() {
        return buildSettings()
      }
    }
    const { store: tokenStore } = createInMemoryTokenStore()
    const renderDigest = createFastMockRenderer()

    const firstRun = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore,
      tokenStore,
      resendClient,
      renderDigest
    })

    expect(firstRun.status).toBe("completed")
    expect(firstRun.sent).toBe(2)
    expect(firstRun.skipped).toBe(1)
    expect(observedStatusesAtSendTime).toEqual(["queued", "queued", "skipped"])
    expect(calls).toHaveLength(1)
    expect(calls[0].messages[0].idempotencyKey).toBe(
      buildSendIdempotencyKey(issue.id, "sub-0001")
    )
    expect(calls[0].messages[1].idempotencyKey).toBe(
      buildSendIdempotencyKey(issue.id, "sub-0002")
    )
    expect(calls[0].idempotencyKey).toBe(
      buildBatchIdempotencyKey(issue.id, ["sub-0001", "sub-0002"])
    )

    const secondRun = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore,
      tokenStore,
      resendClient,
      renderDigest
    })

    expect(secondRun.status).toBe("completed")
    expect(secondRun.sent).toBe(0)
    expect(secondRun.alreadyProcessed).toBe(3)
    expect(calls).toHaveLength(1)
    expect(dbFixture.sends).toHaveLength(3)
  })

  it("batches 250 subscribers into Resend calls of 100, 100 and 50", async () => {
    const issue = buildIssue()
    const subscribers = Array.from({ length: 250 }, (_, i) => ({
      subscriber: buildSubscriber(i + 1)
    }))
    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers
    })
    const { client: resendClient, calls } = createFakeResendClient()
    const renderDigest = createFastMockRenderer()
    const readSettingsSpy = vi.fn(async () => buildSettings())

    const result = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: { readSettings: readSettingsSpy },
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest,
      planDailyCap: 10000
    })

    expect(RESEND_BATCH_SIZE).toBe(100)
    expect(result.status).toBe("completed")
    expect(result.sent).toBe(250)
    expect(result.batchesSent).toBe(3)
    expect(result.remainingQueued).toBe(0)
    expect(result.distinctVariantsRendered).toBe(1)
    expect(renderDigest).toHaveBeenCalledTimes(1)
    expect(calls.map(call => call.messages.length)).toEqual([100, 100, 50])
    expect(readSettingsSpy).toHaveBeenCalledTimes(4)
  })
})

describe("sendIssue mid-run kill switch and caps", () => {
  it("stops before the next batch when the kill switch flips off mid-run and leaves remaining rows queued", async () => {
    const issue = buildIssue()
    const subscribers = Array.from({ length: 250 }, (_, i) => ({
      subscriber: buildSubscriber(i + 1)
    }))
    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers
    })

    let sendingEnabled = true
    const settingsStore: SettingsStore = {
      async readSettings() {
        return buildSettings({ sendingEnabled })
      }
    }

    const { client: resendClient, calls } = createFakeResendClient({
      onSendBatch(_req, callIndex) {
        if (callIndex === 0) {
          sendingEnabled = false
        }
      }
    })
    const { store: tokenStore } = createInMemoryTokenStore()
    const renderDigest = createFastMockRenderer()

    const firstRun = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore,
      tokenStore,
      resendClient,
      renderDigest,
      planDailyCap: 10000
    })

    expect(firstRun.status).toBe("stopped_by_kill_switch")
    expect(firstRun.blockReasons).toEqual(["db_sending_disabled"])
    expect(firstRun.sent).toBe(100)
    expect(firstRun.batchesSent).toBe(1)
    expect(firstRun.remainingQueued).toBe(150)
    expect(calls).toHaveLength(1)
    expect(dbFixture.sends.filter(row => row.status === "sent")).toHaveLength(
      100
    )
    expect(dbFixture.sends.filter(row => row.status === "queued")).toHaveLength(
      150
    )

    sendingEnabled = true
    const resumeRun = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore,
      tokenStore,
      resendClient,
      renderDigest,
      planDailyCap: 10000
    })

    expect(resumeRun.status).toBe("completed")
    expect(resumeRun.sent).toBe(150)
    expect(resumeRun.alreadyProcessed).toBe(100)
    expect(resumeRun.remainingQueued).toBe(0)
    expect(calls.map(call => call.messages.length)).toEqual([100, 100, 50])
    expect(dbFixture.sends.filter(row => row.status === "sent")).toHaveLength(
      250
    )
  })

  it("stops before the next batch when settings cannot be read mid-run and leaves remaining rows queued", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    const issue = buildIssue()
    const subscribers = Array.from({ length: 150 }, (_, i) => ({
      subscriber: buildSubscriber(i + 1)
    }))
    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers
    })

    let shouldFailSettingsRead = false
    const settingsStore: SettingsStore = {
      async readSettings() {
        if (shouldFailSettingsRead) {
          throw new Error("database unavailable")
        }
        return buildSettings()
      }
    }

    const { client: resendClient, calls } = createFakeResendClient({
      onSendBatch(_req, callIndex) {
        if (callIndex === 0) {
          shouldFailSettingsRead = true
        }
      }
    })

    const result = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore,
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer(),
      planDailyCap: 10000
    })

    expect(result.status).toBe("stopped_by_kill_switch")
    expect(result.blockReasons).toContain("settings_read_error")
    expect(result.sent).toBe(100)
    expect(result.remainingQueued).toBe(50)
    expect(calls).toHaveLength(1)
    expect(dbFixture.sends.filter(row => row.status === "queued")).toHaveLength(
      50
    )
  })

  it("respects the global daily cap across batches and leaves excess rows queued", async () => {
    const priorIssue = buildIssue({
      id: "prior-instant-issue",
      kind: "instant",
      issueKey: "alert-2027-03-11",
      status: "sent"
    })
    const issue = buildIssue()
    const subscribers = Array.from({ length: 200 }, (_, i) => ({
      subscriber: buildSubscriber(i + 1)
    }))

    const alreadySentToday: SelectNlSend[] = Array.from(
      { length: 30 },
      (_, i) => ({
        id: `prior-send-${i + 1}`,
        issueId: priorIssue.id,
        subscriberId: `other-sub-${i + 1}`,
        variantHash: "prior-hash",
        slice: "main",
        resendEmailId: `re_prior_${i + 1}`,
        status: "sent",
        sentAt: new Date("2027-03-11T08:00:00.000Z"),
        createdAt: BASE_NOW,
        updatedAt: BASE_NOW
      })
    )

    const dbFixture = createInMemorySendStore({
      issues: [priorIssue, issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers,
      sends: alreadySentToday
    })
    const { client: resendClient, calls } = createFakeResendClient()

    const result = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: {
        async readSettings() {
          return buildSettings({ dailySendCap: 150 })
        }
      },
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer(),
      planDailyCap: 150
    })

    expect(result.status).toBe("stopped_by_daily_cap")
    expect(result.sent).toBe(120)
    expect(result.cappedByDailyLimit).toBe(80)
    expect(result.remainingQueued).toBe(80)
    expect(calls.map(call => call.messages.length)).toEqual([100, 20])
    expect(
      dbFixture.sends.filter(
        row => row.issueId === issue.id && row.status === "queued"
      )
    ).toHaveLength(80)
  })

  it("enforces the weekly-digest cap of 1 per subscriber per week and leaves capped subscribers queued", async () => {
    const recentWeeklyIssue = buildIssue({
      id: "issue-weekly-2027-03-08",
      issueKey: "weekly-2027-03-08",
      status: "sent"
    })
    const oldWeeklyIssue = buildIssue({
      id: "issue-weekly-2027-03-01",
      issueKey: "weekly-2027-03-01",
      status: "sent"
    })
    const recentInstantIssue = buildIssue({
      id: "issue-alert-2027-03-10",
      kind: "instant",
      issueKey: "alert-2027-03-10",
      status: "sent"
    })
    const currentIssue = buildIssue()

    const subHitWeeklyCap = buildSubscriber(1)
    const subOldWeeklyOk = buildSubscriber(2)
    const subRecentInstantOk = buildSubscriber(3)

    const dbFixture = createInMemorySendStore({
      issues: [
        recentWeeklyIssue,
        oldWeeklyIssue,
        recentInstantIssue,
        currentIssue
      ],
      issueItems: { [currentIssue.id]: [buildItem()] },
      subscribers: [
        { subscriber: subHitWeeklyCap },
        { subscriber: subOldWeeklyOk },
        { subscriber: subRecentInstantOk }
      ],
      sends: [
        {
          id: "send-recent-weekly",
          issueId: recentWeeklyIssue.id,
          subscriberId: subHitWeeklyCap.id,
          variantHash: "h1",
          slice: "main",
          resendEmailId: "re_w1",
          status: "delivered",
          sentAt: new Date("2027-03-08T15:00:00.000Z"),
          createdAt: BASE_NOW,
          updatedAt: BASE_NOW
        },
        {
          id: "send-old-weekly",
          issueId: oldWeeklyIssue.id,
          subscriberId: subOldWeeklyOk.id,
          variantHash: "h1",
          slice: "main",
          resendEmailId: "re_w0",
          status: "sent",
          sentAt: new Date("2027-03-03T14:59:59.000Z"),
          createdAt: BASE_NOW,
          updatedAt: BASE_NOW
        },
        {
          id: "send-recent-instant",
          issueId: recentInstantIssue.id,
          subscriberId: subRecentInstantOk.id,
          variantHash: "h2",
          slice: "main",
          resendEmailId: "re_a1",
          status: "sent",
          sentAt: new Date("2027-03-10T15:00:00.000Z"),
          createdAt: BASE_NOW,
          updatedAt: BASE_NOW
        }
      ]
    })

    const { client: resendClient, calls } = createFakeResendClient()

    const result = await sendIssue(currentIssue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: {
        async readSettings() {
          return buildSettings()
        }
      },
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer()
    })

    expect(result.status).toBe("completed")
    expect(result.sent).toBe(2)
    expect(result.cappedBySubscriberCap).toBe(1)
    expect(result.remainingQueued).toBe(1)
    expect(calls).toHaveLength(1)
    expect(calls[0].messages.map(m => m.to)).toEqual([
      subOldWeeklyOk.email,
      subRecentInstantOk.email
    ])

    const cappedRow = dbFixture.sends.find(
      row =>
        row.issueId === currentIssue.id &&
        row.subscriberId === subHitWeeklyCap.id
    )
    expect(cappedRow?.status).toBe("queued")
  })
})

describe("sendIssue headers, tokens, real digest rendering, Reply-To and tracking rules", () => {
  it("renders the real weekly digest once per slice, injects per-subscriber tokens and List-Unsubscribe headers, sets no tracking flags, and passes leak scan", async () => {
    const issue = buildIssue()
    const sub1 = buildSubscriber(1)
    const sub2 = buildSubscriber(2)
    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers: [
        { subscriber: sub1, topicKeys: ["series:f1"] },
        { subscriber: sub2, topicKeys: ["series:f1"] }
      ]
    })
    const { store: tokenStore, rows: tokens } = createInMemoryTokenStore()
    const { client: resendClient, calls } = createFakeResendClient()
    const warn = vi.fn()

    const result = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: {
        async readSettings() {
          return buildSettings()
        }
      },
      tokenStore,
      resendClient,
      warn
    })

    expect(result.status).toBe("completed")
    expect(result.sent).toBe(2)
    expect(result.distinctVariantsRendered).toBe(1)
    expect(calls).toHaveLength(1)
    expect(calls[0].messages).toHaveLength(2)

    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(
      "newsletter_reply_to_unset",
      expect.objectContaining({ reason: expect.any(String) })
    )

    const [msg1, msg2] = calls[0].messages
    expect(msg1.from).toBe(
      "PitLane Travel <updates@notifications.pitlanetravel.com>"
    )
    expect(msg1.replyTo).toBeUndefined()
    expect(Object.keys(msg1.headers).sort()).toEqual([
      "List-Unsubscribe",
      "List-Unsubscribe-Post"
    ])
    expect(msg1.headers["List-Unsubscribe-Post"]).toBe(
      LIST_UNSUBSCRIBE_POST_VALUE
    )
    expect(msg1.headers["List-Unsubscribe"]).toContain(
      `<${LIST_UNSUBSCRIBE_MAILTO}>`
    )

    const unsubMatch1 = msg1.headers["List-Unsubscribe"].match(
      /<https:\/\/www\.pitlanetravel\.com\/n\/u\/([^>]+)>/
    )
    const unsubMatch2 = msg2.headers["List-Unsubscribe"].match(
      /<https:\/\/www\.pitlanetravel\.com\/n\/u\/([^>]+)>/
    )
    expect(unsubMatch1?.[1]).toBeTruthy()
    expect(unsubMatch2?.[1]).toBeTruthy()
    expect(unsubMatch1?.[1]).not.toBe(unsubMatch2?.[1])

    const prefMatch1 = msg1.text.match(
      /https:\/\/www\.pitlanetravel\.com\/n\/preferences\/([^\s]+)/
    )
    const prefMatch2 = msg2.text.match(
      /https:\/\/www\.pitlanetravel\.com\/n\/preferences\/([^\s]+)/
    )
    expect(prefMatch1?.[1]).toBeTruthy()
    expect(prefMatch2?.[1]).toBeTruthy()
    expect(prefMatch1?.[1]).not.toBe(prefMatch2?.[1])

    expect(msg1.html).toContain(
      `https://www.pitlanetravel.com/n/unsubscribe/${unsubMatch1![1]}`
    )
    expect(msg1.html).toContain(
      `https://www.pitlanetravel.com/n/preferences/${prefMatch1![1]}`
    )
    expect(msg1.html).not.toContain(prefMatch2![1])
    expect(msg1.html).not.toContain(unsubMatch2![1])

    const verifiedUnsub1 = await consumeToken(unsubMatch1![1], "unsubscribe", {
      now: BASE_NOW,
      env: ENABLED_ENV,
      store: tokenStore
    })
    expect(verifiedUnsub1).toMatchObject({
      status: "valid",
      subscriberId: sub1.id,
      purpose: "unsubscribe"
    })

    const verifiedPref2 = await consumeToken(prefMatch2![1], "preferences", {
      now: BASE_NOW,
      env: ENABLED_ENV,
      store: tokenStore
    })
    expect(verifiedPref2).toMatchObject({
      status: "valid",
      subscriberId: sub2.id,
      purpose: "preferences"
    })

    expect(tokens).toHaveLength(4)
    expect(tokens.every(row => !row.tokenHash.includes(unsubMatch1![1]))).toBe(
      true
    )

    for (const msg of [msg1, msg2]) {
      const serialized = JSON.stringify(msg)
      expect(serialized).not.toMatch(/open_?tracking/i)
      expect(serialized).not.toMatch(/click_?tracking/i)
      expect(msg.html).not.toMatch(/width=["']?1["']?[^>]*height=["']?1["']?/i)
      expect(msg.html).toContain(
        "utm_source=newsletter&amp;utm_medium=email&amp;utm_campaign=weekly-2027-03-11"
      )
      expect(msg.html).not.toMatch(/\/n\/preferences\/[^"'\s]*utm_/i)
      expect(msg.html).not.toMatch(/\/n\/unsubscribe\/[^"'\s]*utm_/i)
      for (const line of NEWSLETTER_POSTAL_ADDRESS_LINES) {
        expect(msg.html).toContain(line)
      }
      expect(msg.text).toContain(NEWSLETTER_POSTAL_ADDRESS)
      if (msg.html) {
        for (const line of NEWSLETTER_POSTAL_ADDRESS_LINES) {
          expect(msg.html).toContain(line)
        }
      }

      const leakFindings = scanNewsletter({
        subject: msg.subject,
        html: msg.html,
        text: msg.text
      })
      expect(leakFindings).toEqual([])
    }
  })

  it("preserves prior subscriber tokens when issuing per-send tokens so earlier emails remain usable", async () => {
    const issue = buildIssue()
    const sub = buildSubscriber(1)
    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers: [{ subscriber: sub }]
    })
    const { store: tokenStore } = createInMemoryTokenStore()
    const priorUnsub = await issueToken(sub.id, "unsubscribe", {
      now: new Date("2027-03-04T15:00:00.000Z"),
      env: ENABLED_ENV,
      store: tokenStore
    })
    const { client: resendClient } = createFakeResendClient()

    const result = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: {
        async readSettings() {
          return buildSettings()
        }
      },
      tokenStore,
      resendClient,
      renderDigest: createFastMockRenderer()
    })

    expect(result.sent).toBe(1)
    const stillValid = await consumeToken(priorUnsub.token, "unsubscribe", {
      now: BASE_NOW,
      env: ENABLED_ENV,
      store: tokenStore
    })
    expect(stillValid).toMatchObject({
      status: "valid",
      subscriberId: sub.id,
      purpose: "unsubscribe"
    })
  })

  it("warns once when NEWSLETTER_REPLY_TO is unset or invalid and omits the Reply-To header", async () => {
    const issue1 = buildIssue({
      id: "issue-warn-1",
      issueKey: "weekly-2027-03-11"
    })
    const issue2 = buildIssue({
      id: "issue-warn-2",
      issueKey: "weekly-2027-03-18"
    })
    const sub = buildSubscriber(1)
    const dbFixture = createInMemorySendStore({
      issues: [issue1, issue2],
      issueItems: {
        [issue1.id]: [buildItem()],
        [issue2.id]: [buildItem({ id: "item-2" })]
      },
      subscribers: [{ subscriber: sub }]
    })
    const { client: resendClient, calls } = createFakeResendClient()
    const warn = vi.fn()
    const settingsStore: SettingsStore = {
      async readSettings() {
        return buildSettings()
      }
    }

    await sendIssue(issue1.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore,
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer(),
      warn
    })

    await sendIssue(issue2.id, {
      env: ENABLED_ENV,
      now: new Date("2027-03-19T15:00:00.000Z"),
      store: dbFixture.store,
      settingsStore,
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer(),
      warn
    })

    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(
      "newsletter_reply_to_unset",
      expect.any(Object)
    )

    const issue3 = buildIssue({
      id: "issue-warn-3",
      issueKey: "weekly-2027-03-25"
    })
    dbFixture.issues.set(issue3.id, issue3)
    dbFixture.issueItems.set(issue3.id, [buildItem({ id: "item-3" })])

    await sendIssue(issue3.id, {
      env: {
        ...ENABLED_ENV,
        NEWSLETTER_REPLY_TO: "not-an-email\r\nBcc:x@example.test"
      },
      now: new Date("2027-03-27T15:00:00.000Z"),
      store: dbFixture.store,
      settingsStore,
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer(),
      warn
    })

    expect(warn).toHaveBeenCalledTimes(2)
    expect(warn).toHaveBeenLastCalledWith(
      "newsletter_reply_to_invalid",
      expect.any(Object)
    )
    expect(calls[2].messages[0].replyTo).toBeUndefined()
  })

  it("sets Reply-To when NEWSLETTER_REPLY_TO is configured with a valid address", async () => {
    const issue = buildIssue()
    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers: [{ subscriber: buildSubscriber(1) }]
    })
    const { client: resendClient, calls } = createFakeResendClient()
    const warn = vi.fn()

    await sendIssue(issue.id, {
      env: {
        ...ENABLED_ENV,
        NEWSLETTER_REPLY_TO: "replies@example.test"
      },
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: {
        async readSettings() {
          return buildSettings()
        }
      },
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer(),
      warn
    })

    expect(warn).not.toHaveBeenCalled()
    expect(calls[0].messages[0].replyTo).toBe("replies@example.test")
  })
})

describe("defaultResendBatchClient, provider errors and canary slices", () => {
  it("delegates to resend.batch.send without tracking flags and unwraps message ids", async () => {
    resendMocks.batchSend.mockResolvedValueOnce({
      data: { data: [{ id: "re_101" }, { id: "re_102" }] },
      error: null
    })

    const response = await defaultResendBatchClient.sendBatch({
      idempotencyKey: "nl-batch/abc123",
      messages: [
        {
          from: "PitLane Travel <updates@notifications.pitlanetravel.com>",
          to: "one@example.test",
          subject: "Subject 1",
          html: "<p>Hello</p>",
          text: "Hello",
          headers: {
            "List-Unsubscribe": "<https://www.pitlanetravel.com/n/u/tok1>",
            "List-Unsubscribe-Post": LIST_UNSUBSCRIBE_POST_VALUE
          },
          idempotencyKey: "nl-send/issue-1/sub-1"
        },
        {
          from: "PitLane Travel <updates@notifications.pitlanetravel.com>",
          to: "two@example.test",
          subject: "Subject 2",
          html: "<p>Hello 2</p>",
          text: "Hello 2",
          replyTo: "replies@example.test",
          headers: {
            "List-Unsubscribe": "<https://www.pitlanetravel.com/n/u/tok2>",
            "List-Unsubscribe-Post": LIST_UNSUBSCRIBE_POST_VALUE
          },
          idempotencyKey: "nl-send/issue-1/sub-2"
        }
      ]
    })

    expect(response).toEqual({ ids: ["re_101", "re_102"], error: null })
    expect(resendMocks.batchSend).toHaveBeenCalledTimes(1)
    const [payload, requestOptions] = resendMocks.batchSend.mock.calls[0]
    expect(requestOptions).toEqual({ idempotencyKey: "nl-batch/abc123" })
    expect(payload).toHaveLength(2)
    expect(payload[0]).not.toHaveProperty("idempotencyKey")
    expect(payload[0]).not.toHaveProperty("replyTo")
    expect(payload[0]).not.toHaveProperty("openTracking")
    expect(payload[0]).not.toHaveProperty("clickTracking")
    expect(payload[1]).toHaveProperty("replyTo", "replies@example.test")
  })

  it("marks failed batch rows as failed and leaves subsequent batches queued when Resend errors", async () => {
    const issue = buildIssue()
    const subscribers = Array.from({ length: 210 }, (_, i) => ({
      subscriber: buildSubscriber(i + 1)
    }))
    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers
    })
    const { client: resendClient, calls } = createFakeResendClient({
      failOnCallIndex: 1
    })

    const result = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: {
        async readSettings() {
          return buildSettings()
        }
      },
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer(),
      planDailyCap: 10000
    })

    expect(result.status).toBe("stopped_on_error")
    expect(result.errorCode).toBe("rate_limit_exceeded")
    expect(result.sent).toBe(100)
    expect(result.failed).toBe(100)
    expect(result.remainingQueued).toBe(10)
    expect(calls).toHaveLength(2)
    expect(dbFixture.sends.filter(row => row.status === "sent")).toHaveLength(
      100
    )
    expect(dbFixture.sends.filter(row => row.status === "failed")).toHaveLength(
      100
    )
    expect(dbFixture.sends.filter(row => row.status === "queued")).toHaveLength(
      10
    )
  })

  it("supports sending a canary slice first and then the remaining main slice without duplicates", async () => {
    const issue = buildIssue({ status: "canary_sending" })
    const subscribers = Array.from({ length: 10 }, (_, i) => ({
      subscriber: buildSubscriber(i + 1, { canaryBucket: i })
    }))
    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers
    })
    const { client: resendClient, calls } = createFakeResendClient()
    const settingsStore: SettingsStore = {
      async readSettings() {
        return buildSettings()
      }
    }
    const { store: tokenStore } = createInMemoryTokenStore()
    const renderDigest = createFastMockRenderer()

    const canaryRun = await sendIssue(issue.id, {
      slice: "canary",
      filterSubscriber: sub => (sub.canaryBucket ?? 99) < 3,
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore,
      tokenStore,
      resendClient,
      renderDigest
    })

    expect(canaryRun.status).toBe("completed")
    expect(canaryRun.sent).toBe(3)
    expect(dbFixture.sends.filter(row => row.slice === "canary")).toHaveLength(
      3
    )

    dbFixture.issues.set(issue.id, { ...issue, status: "sending" })

    const mainRun = await sendIssue(issue.id, {
      slice: "main",
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore,
      tokenStore,
      resendClient,
      renderDigest
    })

    expect(mainRun.status).toBe("completed")
    expect(mainRun.sent).toBe(7)
    expect(mainRun.alreadyProcessed).toBe(3)
    expect(calls).toHaveLength(2)
    expect(dbFixture.sends.filter(row => row.status === "sent")).toHaveLength(
      10
    )
    expect(dbFixture.sends.filter(row => row.slice === "main")).toHaveLength(7)
  })

  it("stops without calling Resend or rendering when the global daily cap is already exhausted", async () => {
    const priorIssue = buildIssue({
      id: "prior-exhausted",
      status: "sent"
    })
    const issue = buildIssue()
    const subscribers = [
      { subscriber: buildSubscriber(1) },
      { subscriber: buildSubscriber(2) }
    ]
    const dbFixture = createInMemorySendStore({
      issues: [priorIssue, issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers,
      sends: Array.from({ length: 10 }, (_, idx) => ({
        id: `prior-cap-${idx + 1}`,
        issueId: priorIssue.id,
        subscriberId: `other-${idx + 1}`,
        variantHash: "vh",
        slice: "main",
        resendEmailId: `re_cap_${idx + 1}`,
        status: "sent",
        sentAt: new Date("2027-03-11T01:00:00.000Z"),
        createdAt: BASE_NOW,
        updatedAt: BASE_NOW
      }))
    })
    const { client: resendClient, calls } = createFakeResendClient()
    const renderDigest = createFastMockRenderer()

    const result = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: {
        async readSettings() {
          return buildSettings({ dailySendCap: 10 })
        }
      },
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest
    })

    expect(result.status).toBe("stopped_by_daily_cap")
    expect(result.sent).toBe(0)
    expect(result.cappedByDailyLimit).toBe(2)
    expect(result.remainingQueued).toBe(2)
    expect(calls).toHaveLength(0)
    expect(renderDigest).not.toHaveBeenCalled()
    expect(
      dbFixture.sends.filter(
        row => row.issueId === issue.id && row.status === "queued"
      )
    ).toHaveLength(2)
  })

  it("matches instant-frequency subscribers and enforces maxAlertsPerSubscriberPerDay for instant issues", async () => {
    const priorAlert = buildIssue({
      id: "alert-earlier-today",
      kind: "instant",
      issueKey: "alert-2027-03-11-a",
      status: "sent"
    })
    const currentAlert = buildIssue({
      id: "alert-current",
      kind: "instant",
      issueKey: "alert-2027-03-11-b",
      status: "gated"
    })
    const subInstantAtCap = buildSubscriber(1, {
      frequencyInstant: true,
      frequencyWeekly: false
    })
    const subInstantEligible = buildSubscriber(2, {
      frequencyInstant: true,
      frequencyWeekly: true
    })
    const subWeeklyOnly = buildSubscriber(3, {
      frequencyInstant: false,
      frequencyWeekly: true
    })

    const dbFixture = createInMemorySendStore({
      issues: [priorAlert, currentAlert],
      issueItems: { [currentAlert.id]: [buildItem()] },
      subscribers: [
        { subscriber: subInstantAtCap },
        { subscriber: subInstantEligible },
        { subscriber: subWeeklyOnly }
      ],
      sends: [
        {
          id: "alert-send-1",
          issueId: priorAlert.id,
          subscriberId: subInstantAtCap.id,
          variantHash: "vh",
          slice: "main",
          resendEmailId: "re_alert_1",
          status: "sent",
          sentAt: new Date("2027-03-11T09:00:00.000Z"),
          createdAt: BASE_NOW,
          updatedAt: BASE_NOW
        }
      ]
    })
    const { client: resendClient, calls } = createFakeResendClient()

    const result = await sendIssue(currentAlert.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: {
        async readSettings() {
          return buildSettings({ maxAlertsPerSubscriberPerDay: 1 })
        }
      },
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer()
    })

    expect(result.status).toBe("completed")
    expect(result.sent).toBe(1)
    expect(result.cappedBySubscriberCap).toBe(1)
    expect(result.remainingQueued).toBe(1)
    expect(calls).toHaveLength(1)
    expect(calls[0].messages.map(m => m.to)).toEqual([subInstantEligible.email])
  })

  it("handles a thrown Resend transport error by marking that batch failed and leaving later batches queued", async () => {
    const issue = buildIssue()
    const subscribers = Array.from({ length: 120 }, (_, i) => ({
      subscriber: buildSubscriber(i + 1)
    }))
    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers
    })
    const { client: resendClient } = createFakeResendClient({
      throwOnCallIndex: 0
    })

    const result = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: {
        async readSettings() {
          return buildSettings()
        }
      },
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer(),
      planDailyCap: 10000
    })

    expect(result.status).toBe("stopped_on_error")
    expect(result.errorCode).toBe("provider_exception")
    expect(result.failed).toBe(100)
    expect(result.remainingQueued).toBe(20)
  })

  it("rejects empty issueId, returns issue_not_found for missing issues, and guards item paths and idempotency keys", async () => {
    await expect(sendIssue("   ")).rejects.toThrow("issueId is required")

    const dbFixture = createInMemorySendStore()
    const { client: resendClient, calls } = createFakeResendClient()

    const notFound = await sendIssue("missing-issue", {
      env: ENABLED_ENV,
      now: BASE_NOW,
      store: dbFixture.store,
      settingsStore: {
        async readSettings() {
          return buildSettings()
        }
      },
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer()
    })

    expect(notFound.status).toBe("issue_not_found")
    expect(calls).toHaveLength(0)

    expect(
      toWeeklyDigestItem(buildItem({ pagePath: "/updates/2027-03-11-spa" }))
    ).toBeNull()
    expect(
      toWeeklyDigestItem(
        buildItem({ pagePath: "/newsletter/issues/2027-03-11" })
      )
    ).toBeNull()
    expect(
      toWeeklyDigestItem(
        buildItem({ officialSourceUrl: "javascript:alert(1)" })
      )
    ).toBeNull()

    const longKey = buildSendIdempotencyKey("a".repeat(200), "b".repeat(200))
    expect(longKey.length).toBeLessThanOrEqual(256)
    expect(longKey).toBe(
      buildSendIdempotencyKey("a".repeat(200), "b".repeat(200))
    )
    expect(longKey).not.toBe(
      buildSendIdempotencyKey("a".repeat(200), "c".repeat(200))
    )
  })
})

describe("sendIssue concurrent cap enforcement", () => {
  it("serializes concurrent different weekly issues so a global daily cap of 1 sends only 1 email total", async () => {
    const issueA = buildIssue({
      id: "issue-concurrent-a",
      issueKey: "weekly-2027-03-11-a"
    })
    const issueB = buildIssue({
      id: "issue-concurrent-b",
      issueKey: "weekly-2027-03-11-b"
    })
    const sub = buildSubscriber(1)

    const dbFixture = createInMemorySendStore({
      issues: [issueA, issueB],
      issueItems: {
        [issueA.id]: [buildItem({ id: "item-a" })],
        [issueB.id]: [buildItem({ id: "item-b" })]
      },
      subscribers: [{ subscriber: sub }]
    })
    const { store: tokenStore } = createInMemoryTokenStore()
    const { client: resendClient, calls } = createFakeResendClient({
      async onSendBatch() {
        await new Promise(resolve => setTimeout(resolve, 15))
      }
    })
    const settingsStore: SettingsStore = {
      async readSettings() {
        return buildSettings({ dailySendCap: 1 })
      }
    }
    const renderDigest = createFastMockRenderer()

    const [resA, resB] = await Promise.all([
      sendIssue(issueA.id, {
        env: ENABLED_ENV,
        now: BASE_NOW,
        store: dbFixture.store,
        settingsStore,
        tokenStore,
        resendClient,
        renderDigest
      }),
      sendIssue(issueB.id, {
        env: ENABLED_ENV,
        now: BASE_NOW,
        store: dbFixture.store,
        settingsStore,
        tokenStore,
        resendClient,
        renderDigest
      })
    ])

    const results = [resA, resB]
    expect(results.reduce((sum, r) => sum + r.sent, 0)).toBe(1)
    expect(calls).toHaveLength(1)
    expect(calls[0].messages).toHaveLength(1)
    expect(results.map(r => r.status).sort()).toEqual([
      "completed",
      "stopped_by_daily_cap"
    ])
    expect(dbFixture.sends.filter(row => row.status === "sent")).toHaveLength(1)
    expect(dbFixture.sends.filter(row => row.status === "queued")).toHaveLength(
      1
    )
  })

  it("serializes concurrent different weekly issues so the 1-per-subscriber-per-week cap holds even with high daily cap", async () => {
    const issueA = buildIssue({
      id: "issue-weekly-race-a",
      issueKey: "weekly-2027-03-11-race-a"
    })
    const issueB = buildIssue({
      id: "issue-weekly-race-b",
      issueKey: "weekly-2027-03-11-race-b"
    })
    const sub = buildSubscriber(1)

    const dbFixture = createInMemorySendStore({
      issues: [issueA, issueB],
      issueItems: {
        [issueA.id]: [buildItem({ id: "item-a" })],
        [issueB.id]: [buildItem({ id: "item-b" })]
      },
      subscribers: [{ subscriber: sub }]
    })
    const { store: tokenStore } = createInMemoryTokenStore()
    const { client: resendClient, calls } = createFakeResendClient({
      async onSendBatch() {
        await new Promise(resolve => setTimeout(resolve, 15))
      }
    })
    const settingsStore: SettingsStore = {
      async readSettings() {
        return buildSettings({ dailySendCap: 100 })
      }
    }
    const renderDigest = createFastMockRenderer()

    const [resA, resB] = await Promise.all([
      sendIssue(issueA.id, {
        env: ENABLED_ENV,
        now: BASE_NOW,
        store: dbFixture.store,
        settingsStore,
        tokenStore,
        resendClient,
        renderDigest
      }),
      sendIssue(issueB.id, {
        env: ENABLED_ENV,
        now: BASE_NOW,
        store: dbFixture.store,
        settingsStore,
        tokenStore,
        resendClient,
        renderDigest
      })
    ])

    const results = [resA, resB]
    expect(results.reduce((sum, r) => sum + r.sent, 0)).toBe(1)
    expect(results.reduce((sum, r) => sum + r.cappedBySubscriberCap, 0)).toBe(1)
    expect(calls).toHaveLength(1)
    expect(dbFixture.sends.filter(row => row.status === "sent")).toHaveLength(1)
    expect(dbFixture.sends.filter(row => row.status === "queued")).toHaveLength(
      1
    )
  })

  it("serializes concurrent runs of the same issue so a pre-queued row is never sent twice", async () => {
    const issue = buildIssue({ id: "issue-same-concurrent" })
    const sub = buildSubscriber(1)

    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers: [{ subscriber: sub }],
      sends: [
        {
          id: "pre-queued-same",
          issueId: issue.id,
          subscriberId: sub.id,
          variantHash: null,
          slice: "main",
          resendEmailId: null,
          status: "queued",
          sentAt: null,
          createdAt: BASE_NOW,
          updatedAt: BASE_NOW
        }
      ]
    })
    const { store: tokenStore } = createInMemoryTokenStore()
    const { client: resendClient, calls } = createFakeResendClient({
      async onSendBatch() {
        await new Promise(resolve => setTimeout(resolve, 15))
      }
    })
    const settingsStore: SettingsStore = {
      async readSettings() {
        return buildSettings({ dailySendCap: 100 })
      }
    }
    const renderDigest = createFastMockRenderer()

    const [res1, res2] = await Promise.all([
      sendIssue(issue.id, {
        env: ENABLED_ENV,
        now: BASE_NOW,
        store: dbFixture.store,
        settingsStore,
        tokenStore,
        resendClient,
        renderDigest
      }),
      sendIssue(issue.id, {
        env: ENABLED_ENV,
        now: BASE_NOW,
        store: dbFixture.store,
        settingsStore,
        tokenStore,
        resendClient,
        renderDigest
      })
    ])

    expect(res1.sent + res2.sent).toBe(1)
    expect(res1.alreadyProcessed + res2.alreadyProcessed).toBe(1)
    expect(calls).toHaveLength(1)
    expect(dbFixture.sends.filter(row => row.status === "sent")).toHaveLength(1)
  })
})

describe("sendIssue Resend free-plan caps (100/UTC day, 3,000/calendar month) and 80-subscriber warnings", () => {
  it("caps sends at 100 per UTC day by default even if nl_settings.daily_send_cap is 10000 and resumes the next UTC day", async () => {
    const issue = buildIssue()
    const subscribers = Array.from({ length: 130 }, (_, i) => ({
      subscriber: buildSubscriber(i + 1)
    }))
    const dbFixture = createInMemorySendStore({
      issues: [issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers
    })
    const { client: resendClient, calls } = createFakeResendClient()
    const warn = vi.fn()
    const settingsStore: SettingsStore = {
      async readSettings() {
        return buildSettings({ dailySendCap: 10000 })
      }
    }

    const day1 = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: new Date("2027-03-11T15:00:00.000Z"),
      store: dbFixture.store,
      settingsStore,
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer(),
      warn
    })

    expect(day1.status).toBe("stopped_by_daily_cap")
    expect(day1.sent).toBe(NEWSLETTER_RESEND_DAILY_CAP)
    expect(day1.cappedByDailyLimit).toBe(30)
    expect(day1.remainingQueued).toBe(30)
    expect(day1.planWarnings.map(w => w.code)).toEqual([
      "subscriber_count_near_cap",
      "projected_issue_size_near_cap"
    ])
    expect(warn).toHaveBeenCalledWith(
      "newsletter_plan_cap_warning",
      expect.objectContaining({
        code: "subscriber_count_near_cap",
        threshold: String(NEWSLETTER_PLAN_WARNING_THRESHOLD)
      })
    )

    const day2 = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: new Date("2027-03-12T00:05:00.000Z"),
      store: dbFixture.store,
      settingsStore,
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer()
    })

    expect(day2.status).toBe("completed")
    expect(day2.sent).toBe(30)
    expect(day2.alreadyProcessed).toBe(100)
    expect(day2.remainingQueued).toBe(0)
    expect(calls.map(c => c.messages.length)).toEqual([100, 30])
  })

  it("caps sends at 3,000 per calendar month across all issues and resumes on the next calendar month", async () => {
    const priorIssue = buildIssue({
      id: "prior-monthly-issue",
      issueKey: "weekly-2027-03-04",
      status: "sent"
    })
    const issue = buildIssue({
      id: "month-end-issue",
      issueKey: "weekly-2027-03-31"
    })
    const subscribers = Array.from({ length: 12 }, (_, i) => ({
      subscriber: buildSubscriber(i + 1)
    }))
    const priorMonthSends: SelectNlSend[] = Array.from(
      { length: NEWSLETTER_RESEND_MONTHLY_CAP - 5 },
      (_, i) => ({
        id: `prior-month-${i + 1}`,
        issueId: priorIssue.id,
        subscriberId: `other-month-sub-${i + 1}`,
        variantHash: "prior-hash",
        slice: "main",
        resendEmailId: `re_month_${i + 1}`,
        status: "sent",
        sentAt: new Date("2027-03-05T10:00:00.000Z"),
        createdAt: new Date("2027-03-05T10:00:00.000Z"),
        updatedAt: new Date("2027-03-05T10:00:00.000Z")
      })
    )

    const dbFixture = createInMemorySendStore({
      issues: [priorIssue, issue],
      issueItems: { [issue.id]: [buildItem()] },
      subscribers,
      sends: priorMonthSends
    })
    const { client: resendClient, calls } = createFakeResendClient()
    const settingsStore: SettingsStore = {
      async readSettings() {
        return buildSettings({ dailySendCap: NEWSLETTER_RESEND_DAILY_CAP })
      }
    }

    const march31 = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: new Date("2027-03-31T15:00:00.000Z"),
      store: dbFixture.store,
      settingsStore,
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer()
    })

    expect(march31.status).toBe("stopped_by_monthly_cap")
    expect(march31.sent).toBe(5)
    expect(march31.cappedByMonthlyLimit).toBe(7)
    expect(march31.remainingQueued).toBe(7)

    const april1 = await sendIssue(issue.id, {
      env: ENABLED_ENV,
      now: new Date("2027-04-01T00:05:00.000Z"),
      store: dbFixture.store,
      settingsStore,
      tokenStore: createInMemoryTokenStore().store,
      resendClient,
      renderDigest: createFastMockRenderer()
    })

    expect(april1.status).toBe("completed")
    expect(april1.sent).toBe(7)
    expect(april1.remainingQueued).toBe(0)
    expect(calls.map(c => c.messages.length)).toEqual([5, 7])
  })
})
