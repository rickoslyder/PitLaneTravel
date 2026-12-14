import crypto from "node:crypto"
import { readFileSync } from "node:fs"
import path from "node:path"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

vi.mock("@/db/db", () => ({
  db: {}
}))

vi.mock("@/lib/resend", () => ({
  resend: {
    emails: { send: vi.fn() },
    batch: { send: vi.fn() }
  }
}))

import { renderNewsletterConfirmEmail } from "@/components/emails/newsletter-confirm"
import { renderWeeklyDigest } from "@/components/emails/newsletter-weekly-digest"
import {
  NEWSLETTER_POSTAL_ADDRESS,
  NEWSLETTER_RESEND_DAILY_CAP
} from "@/config/newsletter"
import type {
  InsertNlConsent,
  InsertNlSend,
  InsertNlSubscriber,
  InsertNlToken,
  SelectNlConsent,
  SelectNlIssue,
  SelectNlItem,
  SelectNlPreference,
  SelectNlSend,
  SelectNlSetting,
  SelectNlSubscriber,
  SelectNlToken
} from "@/db/schema/newsletter-schema"
import { SITE_ORIGIN } from "@/lib/site-metadata"
import { SITEMAP_STATIC_PATHS } from "@/lib/sitemap-routes"
import {
  createResendConfirmationEmailSender,
  resetReplyToWarningStateForTests,
  type ConfirmationEmailDataStore,
  type ConfirmationEmailSendPayload
} from "./confirmation-email"
import {
  executeNewsletterConfirmation,
  inspectConfirmToken,
  type ConfirmStore
} from "./confirm"
import {
  buildEmailLink,
  buildUtmCampaign,
  isNewsletterTokenUrl,
  isPitLaneTravelUrl
} from "./email-links"
import { checkLeakScan } from "./gates/g4-leak-scan"
import type { RaceRow } from "./gates/g5-database-match"
import { runGates } from "./gates/run-gates"
import { fetchMock, textResponse } from "./gates/test-utils"
import { scanNewsletter } from "./leak-scan"
import {
  LIST_UNSUBSCRIBE_MAILTO,
  LIST_UNSUBSCRIBE_POST_VALUE
} from "./list-unsubscribe"
import {
  buildCircuitOptions,
  loadPreferencesForToken,
  savePreferencesForToken,
  type PreferencesStore
} from "./preferences"
import {
  computeCanarySliceSize,
  createFakeTransport,
  createInMemoryRunWeeklyIssueStore,
  defaultBuildRecipientLinks,
  runWeeklyIssue
} from "./run-weekly-issue"
import {
  normalizeEmail,
  resetSendIssueReplyToWarningStateForTests,
  sendIssue,
  type SendIssueStore,
  type SendStatusUpdate,
  type MarkSendSentUpdate
} from "./send-issue"
import {
  getSendingState,
  isTransactionalAllowed,
  type SettingsStore
} from "./settings"
import {
  NEWSLETTER_CONSENT_TEXT,
  NEWSLETTER_CONSENT_VERSION,
  NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
  NEWSLETTER_SIGNUP_DISABLED_RESPONSE,
  createSignupRateLimiter,
  executeNewsletterSignup,
  type SignupStore
} from "./signup"
import {
  CONFIRM_TOKEN_TTL_MS,
  issueToken,
  type TokenPurpose,
  type TokenStore
} from "./tokens"
import { itemMatchesPreferences } from "./topic-keys"
import {
  UNSUBSCRIBE_CONSENT_VERSION,
  unsubscribeByToken,
  type UnsubscribeStore
} from "./unsubscribe"

const BASE_TIME = new Date("2027-03-11T15:00:00.000Z")
const TEST_SIGNING_KEY = crypto.randomUUID()
const TEST_HASH_SALT = crypto.randomUUID()
const FAKE_REAL_POSTAL_ADDRESS = NEWSLETTER_POSTAL_ADDRESS

const SIGNUP_ENABLED_ENV: Record<string, string | undefined> = {
  NODE_ENV: "production",
  NEWSLETTER_SIGNUP_ENABLED: "true",
  NEWSLETTER_TOKEN_SECRET: TEST_SIGNING_KEY,
  NEWSLETTER_IP_HASH_SALT: TEST_HASH_SALT
}

const SENDING_ENABLED_ENV: Record<string, string | undefined> = {
  ...SIGNUP_ENABLED_ENV,
  NEWSLETTER_SENDING_ENABLED: "true"
}

const TEST_CIRCUITS = buildCircuitOptions([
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
    name: "Autodromo Nazionale Monza",
    location: "Monza",
    country: "Italy",
    series: [{ slug: "f1", name: "Formula 1" }]
  }
])

function buildSettings(
  overrides: Partial<SelectNlSetting> = {}
): SelectNlSetting {
  return {
    id: 1,
    sendingEnabled: false,
    dryRunIssuesRemaining: 3,
    dailySendCap: NEWSLETTER_RESEND_DAILY_CAP,
    canaryPercent: 5,
    canaryMin: 20,
    canaryMax: 200,
    canaryWaitMinutes: 60,
    bouncePausePct: "2.00",
    complaintPausePct: "0.10",
    complaintStopPct: "0.30",
    maxAlertsPerSubscriberPerDay: 1,
    postalAddress: NEWSLETTER_POSTAL_ADDRESS,
    senderName: "PitLane Travel",
    senderAddress: "updates@notifications.pitlanetravel.com",
    createdAt: BASE_TIME,
    updatedAt: BASE_TIME,
    ...overrides
  }
}

interface UnifiedMemoryEnv {
  settings: SelectNlSetting | null
  subscribers: Map<string, SelectNlSubscriber>
  consents: SelectNlConsent[]
  preferences: Map<string, string[]>
  tokens: SelectNlToken[]
  suppressions: Set<string>
  issues: Map<string, SelectNlIssue>
  items: Map<string, SelectNlItem>
  issueItems: Map<string, string[]>
  sends: SelectNlSend[]
  sentConfirmations: ConfirmationEmailSendPayload[]
  tokenStore: TokenStore
  settingsStore: SettingsStore
  signupStore: SignupStore
  confirmStore: ConfirmStore
  preferencesStore: PreferencesStore
  unsubscribeStore: UnsubscribeStore
  sendIssueStore: SendIssueStore
  confirmationDataStore: ConfirmationEmailDataStore
  confirmationClient: {
    send: (
      payload: ConfirmationEmailSendPayload
    ) => Promise<{ data: { id: string } | null; error: null }>
  }
}

function createUnifiedMemoryEnv(
  initialSettings: SelectNlSetting | null = buildSettings()
): UnifiedMemoryEnv {
  const subscribers = new Map<string, SelectNlSubscriber>()
  const consents: SelectNlConsent[] = []
  const preferences = new Map<string, string[]>()
  const tokens: SelectNlToken[] = []
  const suppressions = new Set<string>()
  const issues = new Map<string, SelectNlIssue>()
  const items = new Map<string, SelectNlItem>()
  const issueItems = new Map<string, string[]>()
  const sends: SelectNlSend[] = []
  const sentConfirmations: ConfirmationEmailSendPayload[] = []
  let seq = 0

  const nextId = (prefix: string) => {
    seq += 1
    return `${prefix}-${String(seq).padStart(4, "0")}`
  }

  const circuitSlugs = new Set(TEST_CIRCUITS.map(c => c.slug))
  const circuitNamesBySlug = new Map(
    TEST_CIRCUITS.map(c => [c.slug, c.label] as const)
  )

  const envObj: UnifiedMemoryEnv = {
    settings: initialSettings ? { ...initialSettings } : null,
    subscribers,
    consents,
    preferences,
    tokens,
    suppressions,
    issues,
    items,
    issueItems,
    sends,
    sentConfirmations,
    tokenStore: {
      async insert(row: InsertNlToken) {
        const created: SelectNlToken = {
          id: nextId("tok"),
          subscriberId: row.subscriberId,
          purpose: row.purpose,
          tokenHash: row.tokenHash,
          expiresAt: row.expiresAt ?? null,
          usedAt: row.usedAt ?? null,
          createdAt: BASE_TIME,
          updatedAt: BASE_TIME
        }
        tokens.push(created)
        return { ...created }
      },
      async findByHash(tokenHash: string) {
        const found = tokens.find(t => t.tokenHash === tokenHash)
        return found ? { ...found } : null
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
      async replaceForPurpose(subscriberId, purpose, nextRow) {
        for (let i = tokens.length - 1; i >= 0; i -= 1) {
          if (
            tokens[i].subscriberId === subscriberId &&
            tokens[i].purpose === purpose
          ) {
            tokens.splice(i, 1)
          }
        }
        return envObj.tokenStore.insert(nextRow)
      }
    },
    settingsStore: {
      async readSettings() {
        return envObj.settings ? { ...envObj.settings } : null
      }
    },
    signupStore: {
      async listValidCircuitSlugs() {
        return circuitSlugs
      },
      async withEmailTransaction(_email, fn) {
        return fn({
          async isEmailSuppressed(normalized) {
            return suppressions.has(normalized)
          },
          async findSubscriberByEmail(normalized) {
            for (const sub of subscribers.values()) {
              if (sub.email.toLowerCase() === normalized) return { ...sub }
            }
            return null
          },
          async createPendingSubscriber(row: InsertNlSubscriber) {
            const created: SelectNlSubscriber = {
              id: row.id ?? nextId("sub"),
              email: row.email,
              userId: row.userId ?? null,
              status: row.status ?? "pending",
              confirmedAt: row.confirmedAt ?? null,
              unsubscribedAt: row.unsubscribedAt ?? null,
              frequencyInstant: row.frequencyInstant ?? false,
              frequencyWeekly: row.frequencyWeekly ?? false,
              frequencyMonthly: row.frequencyMonthly ?? false,
              canaryBucket: row.canaryBucket ?? 0,
              countryHint: row.countryHint ?? null,
              createdAt: BASE_TIME,
              updatedAt: BASE_TIME
            }
            subscribers.set(created.id, created)
            return { ...created }
          },
          async updateSubscriberToPending(subscriberId, patch) {
            const sub = subscribers.get(subscriberId)
            if (!sub) throw new Error("Subscriber missing")
            sub.status = "pending"
            sub.confirmedAt = null
            sub.unsubscribedAt = null
            sub.userId = patch.userId
            sub.frequencyInstant = patch.frequencyInstant
            sub.frequencyWeekly = patch.frequencyWeekly
            sub.frequencyMonthly = false
            sub.canaryBucket = patch.canaryBucket
            sub.countryHint = patch.countryHint
            return { ...sub }
          },
          async setPreferences(subscriberId, topicKeys, replaceExisting) {
            const existing = replaceExisting
              ? []
              : [...(preferences.get(subscriberId) ?? [])]
            preferences.set(subscriberId, [
              ...new Set([...existing, ...topicKeys])
            ])
          },
          async insertConsent(row: InsertNlConsent) {
            const created: SelectNlConsent = {
              id: nextId("con"),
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
            return { ...created }
          },
          tokenStore: envObj.tokenStore
        })
      }
    },
    confirmStore: {
      async findTokenByHash(tokenHash) {
        return envObj.tokenStore.findByHash(tokenHash)
      },
      async findSubscriberById(subscriberId) {
        const sub = subscribers.get(subscriberId)
        return sub ? { ...sub } : null
      },
      async isEmailSuppressed(normalized) {
        return suppressions.has(normalized)
      },
      async withConfirmTransaction(fn) {
        return fn({
          async findSubscriberById(subscriberId) {
            const sub = subscribers.get(subscriberId)
            return sub ? { ...sub } : null
          },
          async isEmailSuppressed(normalized) {
            return suppressions.has(normalized)
          },
          async activateSubscriber(subscriberId, confirmedAt) {
            const sub = subscribers.get(subscriberId)
            if (!sub || sub.status !== "pending") return null
            sub.status = "active"
            sub.confirmedAt = confirmedAt
            sub.unsubscribedAt = null
            return { ...sub }
          },
          async insertConsent(row: InsertNlConsent) {
            const created: SelectNlConsent = {
              id: nextId("con"),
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
            return { ...created }
          },
          async listPreferenceTopicKeys(subscriberId) {
            return [...(preferences.get(subscriberId) ?? [])]
          },
          async listCircuitNamesBySlug() {
            return circuitNamesBySlug
          },
          tokenStore: envObj.tokenStore
        })
      }
    },
    preferencesStore: {
      async findSubscriberById(subscriberId) {
        const sub = subscribers.get(subscriberId)
        return sub ? { ...sub } : null
      },
      async listPreferenceKeys(subscriberId) {
        return [...(preferences.get(subscriberId) ?? [])].sort()
      },
      async listCircuits() {
        return TEST_CIRCUITS
      },
      async replacePreferencesAndRecordConsent(params) {
        const sub = subscribers.get(params.subscriberId)
        if (!sub || sub.status !== "active") return null
        sub.frequencyInstant = params.frequencyInstant
        sub.frequencyWeekly = params.frequencyWeekly
        sub.frequencyMonthly = false
        sub.updatedAt = params.now
        preferences.set(params.subscriberId, [...params.topicKeys])
        consents.push({
          id: nextId("con"),
          subscriberId: params.subscriberId,
          event: "preferences_change",
          consentText: params.consentText,
          consentVersion: params.consentVersion,
          sourceUrl: params.sourceUrl,
          ipHash: params.ipHash,
          userAgent: params.userAgent,
          occurredAt: params.now,
          createdAt: params.now
        })
        return { ...sub }
      },
      async unsubscribeActiveSubscriber(params) {
        const sub = subscribers.get(params.subscriberId)
        if (!sub || sub.status !== "active") return null
        sub.status = "unsubscribed"
        sub.unsubscribedAt = params.now
        sub.frequencyInstant = false
        sub.frequencyWeekly = false
        sub.frequencyMonthly = false
        sub.updatedAt = params.now
        consents.push({
          id: nextId("con"),
          subscriberId: params.subscriberId,
          event: "unsubscribe",
          consentText: params.consentText,
          consentVersion: params.consentVersion,
          sourceUrl: params.sourceUrl,
          ipHash: params.ipHash,
          userAgent: params.userAgent,
          occurredAt: params.now,
          createdAt: params.now
        })
        return { ...sub }
      }
    },
    unsubscribeStore: {
      async unsubscribeSubscriber(input) {
        const sub = subscribers.get(input.subscriberId)
        if (!sub) return "not_found"
        if (sub.status === "unsubscribed" || sub.unsubscribedAt !== null) {
          return "already_unsubscribed"
        }
        if (sub.status === "pending" || sub.status === "active") {
          sub.status = "unsubscribed"
        }
        sub.unsubscribedAt = input.occurredAt
        sub.updatedAt = input.occurredAt
        consents.push({
          id: nextId("con"),
          subscriberId: input.subscriberId,
          event: "unsubscribe",
          consentText: input.consentText,
          consentVersion: input.consentVersion,
          sourceUrl: input.sourceUrl,
          ipHash: input.ipHash,
          userAgent: input.userAgent,
          occurredAt: input.occurredAt,
          createdAt: input.occurredAt
        })
        return "unsubscribed"
      }
    },
    sendIssueStore: {
      async getIssue(issueId) {
        const found = issues.get(issueId)
        return found ? { ...found } : null
      },
      async listIssueItems(issueId) {
        const ids = issueItems.get(issueId) ?? []
        return ids
          .map(id => items.get(id))
          .filter((item): item is SelectNlItem => Boolean(item))
          .map(item => ({ ...item }))
      },
      async listSendsForIssue(issueId) {
        return sends.filter(s => s.issueId === issueId).map(s => ({ ...s }))
      },
      async listQueuedSendIds(sendIds) {
        const idSet = new Set(sendIds)
        return new Set(
          sends
            .filter(s => idSet.has(s.id) && s.status === "queued")
            .map(s => s.id)
        )
      },
      async listCandidateSubscribers(kind) {
        const out: Array<{
          subscriber: SelectNlSubscriber
          topicKeys: string[]
        }> = []
        for (const sub of subscribers.values()) {
          if (sub.status !== "active") continue
          if (sub.unsubscribedAt !== null) continue
          if (suppressions.has(normalizeEmail(sub.email))) continue
          if (kind === "weekly" && !sub.frequencyWeekly) continue
          if (kind === "instant" && !sub.frequencyInstant) continue
          out.push({
            subscriber: { ...sub },
            topicKeys: [...(preferences.get(sub.id) ?? [])]
          })
        }
        return out
      },
      async findSuppressedEmails(normalizedEmails) {
        const out = new Set<string>()
        for (const email of normalizedEmails) {
          const norm = normalizeEmail(email)
          if (suppressions.has(norm)) out.add(norm)
        }
        return out
      },
      async loadSubscriberStates(subscriberIds) {
        const found: SelectNlSubscriber[] = []
        for (const id of subscriberIds) {
          const sub = subscribers.get(id)
          if (sub) found.push({ ...sub })
        }
        const sup = await envObj.sendIssueStore.findSuppressedEmails(
          found.map(s => s.email)
        )
        return { subscribers: found, suppressedEmails: sup }
      },
      async insertSendsIfAbsent(rows: readonly InsertNlSend[]) {
        const inserted: SelectNlSend[] = []
        for (const row of rows) {
          const dup = sends.some(
            s =>
              s.issueId === row.issueId && s.subscriberId === row.subscriberId
          )
          if (dup) continue
          const created: SelectNlSend = {
            id: nextId("send"),
            issueId: row.issueId,
            subscriberId: row.subscriberId,
            variantHash: row.variantHash ?? null,
            slice: row.slice,
            resendEmailId: row.resendEmailId ?? null,
            status: row.status ?? "queued",
            sentAt: row.sentAt ?? null,
            createdAt: BASE_TIME,
            updatedAt: BASE_TIME
          }
          sends.push(created)
          inserted.push({ ...created })
        }
        return inserted
      },
      async updateSendStatuses(updates: readonly SendStatusUpdate[]) {
        for (const upd of updates) {
          const row = sends.find(s => s.id === upd.sendId)
          if (!row) continue
          row.status = upd.status
          if (upd.variantHash !== undefined) row.variantHash = upd.variantHash
          row.updatedAt = upd.updatedAt
        }
      },
      async markSendsSent(updates: readonly MarkSendSentUpdate[]) {
        for (const upd of updates) {
          const row = sends.find(s => s.id === upd.sendId)
          if (!row) continue
          row.status = "sent"
          row.resendEmailId = upd.resendEmailId
          row.sentAt = upd.sentAt
          row.updatedAt = upd.sentAt
        }
      },
      async countSentSince(since) {
        return sends.filter(
          s =>
            (s.status === "sent" ||
              s.status === "delivered" ||
              s.status === "bounced" ||
              s.status === "complained") &&
            s.sentAt !== null &&
            s.sentAt.getTime() >= since.getTime()
        ).length
      },
      async countRecentSendsBySubscriber({ subscriberIds, issueKind, since }) {
        const subSet = new Set(subscriberIds)
        const map = new Map<string, number>()
        for (const send of sends) {
          if (!subSet.has(send.subscriberId)) continue
          const issue = issues.get(send.issueId)
          if (!issue || issue.kind !== issueKind) continue
          if (
            send.status !== "sent" &&
            send.status !== "delivered" &&
            send.status !== "bounced" &&
            send.status !== "complained"
          ) {
            continue
          }
          if (!send.sentAt || send.sentAt.getTime() < since.getTime()) continue
          map.set(send.subscriberId, (map.get(send.subscriberId) ?? 0) + 1)
        }
        return map
      },
      async withSendDispatchLock(fn) {
        return fn(envObj.sendIssueStore)
      }
    },
    confirmationDataStore: {
      async readSettings() {
        return envObj.settings ? { ...envObj.settings } : null
      },
      async listPreferenceTopicKeys(subscriberId) {
        return [...(preferences.get(subscriberId) ?? [])]
      },
      async listCircuitNamesBySlug() {
        return circuitNamesBySlug
      },
      get tokenStore() {
        return envObj.tokenStore
      }
    },
    confirmationClient: {
      async send(payload) {
        sentConfirmations.push(payload)
        return {
          data: { id: `fake-confirm-${sentConfirmations.length}` },
          error: null
        }
      }
    }
  }

  return envObj
}

function buildValidItem(overrides: Partial<SelectNlItem> = {}): SelectNlItem {
  return {
    id: "item-spa-f1",
    changeType: "on-sale",
    seriesKey: "f1",
    circuitKey: "circuit-de-spa-francorchamps",
    raceKey: "race:belgian-grand-prix-2027-f1-2027",
    headline: "Belgian Grand Prix 2027 Gold grandstand seats on sale",
    body: "General sale opened on March 10, 2027 for three-day Gold seats at Circuit de Spa-Francorchamps.",
    factKey: "date",
    factValue: { date: "2027-07-25" },
    pagePath: "/races/belgian-grand-prix-2027-f1-2027",
    officialSourceUrl: "https://official.example.test/spa/tickets",
    secondarySourceUrl: null,
    sourceCheckedAt: new Date(BASE_TIME.getTime() - 4 * 3_600_000),
    confidence: "high",
    status: "verified",
    holdReason: null,
    createdAt: BASE_TIME,
    updatedAt: BASE_TIME,
    ...overrides
  }
}

function buildSpaRace(overrides: Partial<RaceRow> = {}): RaceRow {
  return {
    slug: "belgian-grand-prix-2027-f1-2027",
    status: "upcoming",
    date: new Date("2027-07-25T13:00:00.000Z"),
    weekendStart: new Date("2027-07-23T09:00:00.000Z"),
    weekendEnd: new Date("2027-07-25T17:00:00.000Z"),
    round: 14,
    cancellationReason: null,
    ...overrides
  }
}

function livePageHtml(jsonLd: Record<string, unknown>): string {
  return `<!doctype html><html><head><script type="application/ld+json">${JSON.stringify(jsonLd)}</script></head><body></body></html>`
}

function extractConfirmTokenFromEmail(
  payload: ConfirmationEmailSendPayload
): string {
  const match = payload.text.match(/\/n\/confirm\/([A-Za-z0-9_-]+)/)
  if (!match) {
    throw new Error("Confirmation link missing from confirmation email")
  }
  return decodeURIComponent(match[1])
}

function extractOneClickTokenFromHeader(listUnsubscribeHeader: string): string {
  const match = listUnsubscribeHeader.match(
    /<https:\/\/www\.pitlanetravel\.com\/n\/u\/([^>]+)>/
  )
  if (!match) {
    throw new Error(
      `One-click unsubscribe URL missing: ${listUnsubscribeHeader}`
    )
  }
  return decodeURIComponent(match[1])
}

beforeEach(() => {
  resetReplyToWarningStateForTests()
  resetSendIssueReplyToWarningStateForTests()
})

describe("Phase-1 Acceptance Tests (AT-01 to AT-14)", () => {
  describe("AT-01 & AT-02: double opt-in lifecycle and token state handling", () => {
    it("creates pending row + signup consent, sends confirm email, blocks digest while pending, then activates on confirm and rejects reused/expired/unknown tokens", async () => {
      const mem = createUnifiedMemoryEnv(
        buildSettings({
          sendingEnabled: true,
          dryRunIssuesRemaining: 0,
          postalAddress: FAKE_REAL_POSTAL_ADDRESS
        })
      )
      const confirmationSender = createResendConfirmationEmailSender({
        env: SIGNUP_ENABLED_ENV,
        now: BASE_TIME,
        origin: SITE_ORIGIN,
        client: mem.confirmationClient,
        dataStore: mem.confirmationDataStore,
        warn: () => undefined
      })

      const disabled = await executeNewsletterSignup(
        {
          email: "reader@example.test",
          consent: true,
          topicKeys: ["series:f1"]
        },
        {
          env: { ...SIGNUP_ENABLED_ENV, NEWSLETTER_SIGNUP_ENABLED: "false" },
          store: mem.signupStore,
          rateLimiter: createSignupRateLimiter(),
          confirmationEmailSender: confirmationSender
        }
      )
      expect(disabled).toEqual(NEWSLETTER_SIGNUP_DISABLED_RESPONSE)
      expect(mem.subscribers.size).toBe(0)

      const signupRes = await executeNewsletterSignup(
        {
          email: "  Fan.One@Example.TEST ",
          topicKeys: ["series:f1", "circuit:circuit-de-spa-francorchamps"],
          frequencyWeekly: true,
          frequencyInstant: false,
          consent: true,
          sourceUrl: "/circuits/circuit-de-spa-francorchamps"
        },
        {
          ip: "203.0.113.10",
          userAgent: "AcceptanceTestBrowser/1.0",
          now: BASE_TIME,
          env: SIGNUP_ENABLED_ENV,
          store: mem.signupStore,
          rateLimiter: createSignupRateLimiter(),
          confirmationEmailSender: confirmationSender
        }
      )

      expect(signupRes.success).toBe(true)
      expect(signupRes.message).toBe(NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE)
      expect(mem.subscribers.size).toBe(1)

      const sub = [...mem.subscribers.values()][0]
      expect(sub.email).toBe("fan.one@example.test")
      expect(sub.status).toBe("pending")
      expect(sub.confirmedAt).toBeNull()
      expect(sub.frequencyWeekly).toBe(true)
      expect(sub.frequencyMonthly).toBe(false)
      expect(sub.canaryBucket).toBeGreaterThanOrEqual(0)
      expect(sub.canaryBucket).toBeLessThan(100)

      expect(mem.consents).toHaveLength(1)
      expect(mem.consents[0]).toMatchObject({
        subscriberId: sub.id,
        event: "signup",
        consentText: NEWSLETTER_CONSENT_TEXT,
        consentVersion: NEWSLETTER_CONSENT_VERSION,
        sourceUrl: "/circuits/circuit-de-spa-francorchamps"
      })
      expect(mem.consents[0].ipHash).toBeTruthy()
      expect(mem.consents[0].ipHash).not.toContain("203.0.113.10")

      expect(mem.sentConfirmations).toHaveLength(1)
      const confirmEmail = mem.sentConfirmations[0]
      expect(confirmEmail.from).toBe(
        "PitLane Travel <updates@notifications.pitlanetravel.com>"
      )
      expect(confirmEmail.to).toBe("fan.one@example.test")
      expect(confirmEmail.headers["List-Unsubscribe-Post"]).toBe(
        LIST_UNSUBSCRIBE_POST_VALUE
      )
      expect(confirmEmail.html).not.toContain("utm_")
      expect(
        scanNewsletter({
          subject: confirmEmail.subject,
          html: confirmEmail.html,
          text: confirmEmail.text
        })
      ).toEqual([])

      const rawConfirmToken = extractConfirmTokenFromEmail(confirmEmail)

      const item = buildValidItem()
      mem.items.set(item.id, item)
      mem.issues.set("issue-pending-check", {
        id: "issue-pending-check",
        kind: "weekly",
        issueKey: "weekly-2027-03-11",
        status: "gated",
        scheduledFor: BASE_TIME,
        sentAt: null,
        holdReason: null,
        dryRunReport: null,
        resumeAfter: null,
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      })
      mem.issueItems.set("issue-pending-check", [item.id])

      const fakeTransport = createFakeTransport()
      const whilePending = await sendIssue("issue-pending-check", {
        now: BASE_TIME,
        sendDate: BASE_TIME,
        env: SENDING_ENABLED_ENV,
        store: mem.sendIssueStore,
        settingsStore: mem.settingsStore,
        tokenStore: mem.tokenStore,
        resendClient: fakeTransport.transport,
        renderDigest: renderWeeklyDigest,
        warn: () => undefined
      })
      expect(whilePending.sent).toBe(0)
      expect(fakeTransport.calls).toHaveLength(0)

      const inspected = await inspectConfirmToken(rawConfirmToken, {
        now: BASE_TIME,
        env: SIGNUP_ENABLED_ENV,
        store: mem.confirmStore
      })
      expect(inspected).toBe("ready")
      expect(mem.subscribers.get(sub.id)?.status).toBe("pending")

      const confirmAt = new Date(BASE_TIME.getTime() + 60_000)
      const confirmed = await executeNewsletterConfirmation(rawConfirmToken, {
        ip: "203.0.113.10",
        userAgent: "AcceptanceTestBrowser/1.0",
        now: confirmAt,
        env: SIGNUP_ENABLED_ENV,
        store: mem.confirmStore
      })
      expect(confirmed.status).toBe("confirmed")
      if (confirmed.status === "confirmed") {
        expect(confirmed.preferencesUrl).toMatch(
          /^\/n\/preferences\/[A-Za-z0-9_-]+$/
        )
        expect(confirmed.topicLabels).toEqual([
          "Formula 1",
          "Circuit de Spa-Francorchamps"
        ])
      }
      expect(mem.subscribers.get(sub.id)?.status).toBe("active")
      expect(mem.subscribers.get(sub.id)?.confirmedAt).toEqual(confirmAt)
      expect(mem.consents).toHaveLength(2)
      expect(mem.consents[1].event).toBe("confirm")

      const reusedResult = await executeNewsletterConfirmation(
        rawConfirmToken,
        {
          now: new Date(confirmAt.getTime() + 1000),
          env: SIGNUP_ENABLED_ENV,
          store: mem.confirmStore
        }
      )
      expect(reusedResult).toEqual({ status: "used" })
      expect(mem.consents).toHaveLength(2)

      const unknown = await executeNewsletterConfirmation("not-a-real-token", {
        now: confirmAt,
        env: SIGNUP_ENABLED_ENV,
        store: mem.confirmStore
      })
      expect(unknown).toEqual({ status: "unknown" })

      const pendingSub2: SelectNlSubscriber = {
        ...sub,
        id: "sub-expired",
        email: "expired@example.test",
        status: "pending",
        confirmedAt: null
      }
      mem.subscribers.set(pendingSub2.id, pendingSub2)
      const issuedExpired = await issueToken(pendingSub2.id, "confirm", {
        now: BASE_TIME,
        env: SIGNUP_ENABLED_ENV,
        store: mem.tokenStore
      })
      const afterExpiry = new Date(
        BASE_TIME.getTime() + CONFIRM_TOKEN_TTL_MS + 1000
      )
      const expired = await executeNewsletterConfirmation(issuedExpired.token, {
        now: afterExpiry,
        env: SIGNUP_ENABLED_ENV,
        store: mem.confirmStore
      })
      expect(expired).toEqual({ status: "expired" })
      expect(mem.subscribers.get(pendingSub2.id)?.status).toBe("pending")
    })
  })

  describe("AT-03: anti-enumeration for duplicate, existing and suppressed addresses", () => {
    it("returns the identical neutral message across brand-new, pending, active, unsubscribed, bounced, complained, suppressed and honeypot signups", async () => {
      const mem = createUnifiedMemoryEnv()
      const confirmationSender = createResendConfirmationEmailSender({
        env: SIGNUP_ENABLED_ENV,
        now: BASE_TIME,
        origin: SITE_ORIGIN,
        client: mem.confirmationClient,
        dataStore: mem.confirmationDataStore,
        warn: () => undefined
      })
      const limiter = createSignupRateLimiter({ ipLimit: 50, emailLimit: 50 })

      const seedStatus = (
        id: string,
        email: string,
        status: SelectNlSubscriber["status"]
      ) => {
        mem.subscribers.set(id, {
          id,
          email,
          userId: null,
          status,
          confirmedAt: status === "pending" ? null : BASE_TIME,
          unsubscribedAt: status === "unsubscribed" ? BASE_TIME : null,
          frequencyInstant: false,
          frequencyWeekly: true,
          frequencyMonthly: false,
          canaryBucket: 10,
          countryHint: null,
          createdAt: BASE_TIME,
          updatedAt: BASE_TIME
        })
      }

      seedStatus("sub-active", "active@example.test", "active")
      seedStatus("sub-pending", "pending@example.test", "pending")
      seedStatus("sub-unsub", "unsub@example.test", "unsubscribed")
      seedStatus("sub-bounced", "bounced@example.test", "bounced")
      seedStatus("sub-complained", "complained@example.test", "complained")
      seedStatus("sub-suppressed", "suppressed@example.test", "suppressed")
      mem.suppressions.add("in-suppressions@example.test")

      const emails = [
        "brand-new@example.test",
        "active@example.test",
        "pending@example.test",
        "unsub@example.test",
        "bounced@example.test",
        "complained@example.test",
        "suppressed@example.test",
        "in-suppressions@example.test"
      ]

      const results = []
      for (const email of emails) {
        results.push(
          await executeNewsletterSignup(
            { email, consent: true },
            {
              ip: "203.0.113.20",
              now: BASE_TIME,
              env: SIGNUP_ENABLED_ENV,
              store: mem.signupStore,
              rateLimiter: limiter,
              confirmationEmailSender: confirmationSender
            }
          )
        )
      }

      const honeypotRes = await executeNewsletterSignup(
        { email: "bot@example.test", consent: true, honeypot: "http://spam" },
        {
          ip: "203.0.113.20",
          now: BASE_TIME,
          env: SIGNUP_ENABLED_ENV,
          store: mem.signupStore,
          rateLimiter: limiter,
          confirmationEmailSender: confirmationSender
        }
      )

      for (const res of [...results, honeypotRes]) {
        expect(res).toEqual({
          success: true,
          message: NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
          validating: false
        })
      }

      const emailedTo = mem.sentConfirmations.map(p => p.to)
      expect(emailedTo).toEqual([
        "brand-new@example.test",
        "pending@example.test",
        "unsub@example.test"
      ])
      expect(
        mem.consents.find(
          c => c.subscriberId === "sub-unsub" && c.event === "resubscribe"
        )
      ).toBeDefined()
    })
  })

  describe("AT-04: preferences round trip with topic keys, digest slicing and instant-only exclusion", () => {
    it("saves topic keys + frequencies, records preferences_change consent, filters digest slices with OR matching, and skips instant-only readers", async () => {
      const mem = createUnifiedMemoryEnv(
        buildSettings({
          sendingEnabled: true,
          dryRunIssuesRemaining: 0,
          postalAddress: FAKE_REAL_POSTAL_ADDRESS
        })
      )

      const makeActive = (id: string, email: string) => {
        mem.subscribers.set(id, {
          id,
          email,
          userId: null,
          status: "active",
          confirmedAt: BASE_TIME,
          unsubscribedAt: null,
          frequencyInstant: false,
          frequencyWeekly: true,
          frequencyMonthly: false,
          canaryBucket: 15,
          countryHint: "GB",
          createdAt: BASE_TIME,
          updatedAt: BASE_TIME
        })
      }

      makeActive("sub-prefs", "prefs-fan@example.test")
      makeActive("sub-instant", "instant-only@example.test")

      const prefsToken = await issueToken("sub-prefs", "preferences", {
        now: BASE_TIME,
        env: SIGNUP_ENABLED_ENV,
        store: mem.tokenStore
      })
      const instantToken = await issueToken("sub-instant", "preferences", {
        now: BASE_TIME,
        env: SIGNUP_ENABLED_ENV,
        store: mem.tokenStore
      })

      const rejectedRaceKey = await savePreferencesForToken(
        prefsToken.token,
        {
          frequencyInstant: false,
          frequencyWeekly: true,
          topicKeys: ["race:belgian-grand-prix-2027-f1-2027"]
        },
        {},
        {
          now: BASE_TIME,
          env: SIGNUP_ENABLED_ENV,
          store: mem.preferencesStore,
          tokenStore: mem.tokenStore
        }
      )
      expect(rejectedRaceKey.ok).toBe(false)

      const saved = await savePreferencesForToken(
        prefsToken.token,
        {
          frequencyInstant: true,
          frequencyWeekly: true,
          topicKeys: [
            "series:f1",
            "circuit:circuit-de-spa-francorchamps",
            "type:on-sale"
          ]
        },
        { ip: "203.0.113.30", userAgent: "PrefsBrowser/1.0" },
        {
          now: BASE_TIME,
          env: SIGNUP_ENABLED_ENV,
          store: mem.preferencesStore,
          tokenStore: mem.tokenStore
        }
      )
      expect(saved.ok).toBe(true)

      const loaded = await loadPreferencesForToken(prefsToken.token, {
        now: BASE_TIME,
        env: SIGNUP_ENABLED_ENV,
        store: mem.preferencesStore,
        tokenStore: mem.tokenStore
      })
      expect(loaded.status).toBe("ready")
      if (loaded.status === "ready") {
        expect(loaded.frequencyInstant).toBe(true)
        expect(loaded.frequencyWeekly).toBe(true)
        expect(loaded.topicKeys).toEqual([
          "circuit:circuit-de-spa-francorchamps",
          "series:f1",
          "type:on-sale"
        ])
      }

      const savedInstantOnly = await savePreferencesForToken(
        instantToken.token,
        {
          frequencyInstant: true,
          frequencyWeekly: false,
          topicKeys: ["series:f1"]
        },
        {},
        {
          now: BASE_TIME,
          env: SIGNUP_ENABLED_ENV,
          store: mem.preferencesStore,
          tokenStore: mem.tokenStore
        }
      )
      expect(savedInstantOnly.ok).toBe(true)

      expect(
        mem.consents.filter(c => c.event === "preferences_change")
      ).toHaveLength(2)

      expect(
        itemMatchesPreferences(
          {
            series: "wec",
            circuit: "circuit-de-spa-francorchamps",
            type: "on-sale"
          },
          ["series:f1", "circuit:circuit-de-spa-francorchamps", "type:on-sale"]
        )
      ).toBe(true)
      expect(
        itemMatchesPreferences(
          { series: "f1", circuit: "silverstone-circuit", type: "transport" },
          ["series:f1", "circuit:circuit-de-spa-francorchamps", "type:on-sale"]
        )
      ).toBe(false)

      const f1SilverstoneOnSale = buildValidItem({
        id: "item-f1-silverstone",
        seriesKey: "f1",
        circuitKey: "silverstone-circuit",
        changeType: "on-sale",
        headline: "British Grand Prix 2027 grandstand release"
      })
      const wecSpaOnSale = buildValidItem({
        id: "item-wec-spa",
        seriesKey: "wec",
        circuitKey: "circuit-de-spa-francorchamps",
        changeType: "on-sale",
        headline: "6 Hours of Spa 2027 tickets on sale"
      })
      const f1Transport = buildValidItem({
        id: "item-f1-transport",
        seriesKey: "f1",
        circuitKey: "silverstone-circuit",
        changeType: "transport",
        headline: "Silverstone bus timetable published"
      })

      for (const item of [f1SilverstoneOnSale, wecSpaOnSale, f1Transport]) {
        mem.items.set(item.id, item)
      }
      mem.issues.set("issue-prefs", {
        id: "issue-prefs",
        kind: "weekly",
        issueKey: "weekly-2027-03-11",
        status: "gated",
        scheduledFor: BASE_TIME,
        sentAt: null,
        holdReason: null,
        dryRunReport: null,
        resumeAfter: null,
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      })
      mem.issueItems.set("issue-prefs", [
        f1SilverstoneOnSale.id,
        wecSpaOnSale.id,
        f1Transport.id
      ])

      const transport = createFakeTransport()
      const sendRes = await sendIssue("issue-prefs", {
        now: BASE_TIME,
        sendDate: BASE_TIME,
        env: SENDING_ENABLED_ENV,
        store: mem.sendIssueStore,
        settingsStore: mem.settingsStore,
        tokenStore: mem.tokenStore,
        resendClient: transport.transport,
        renderDigest: renderWeeklyDigest,
        warn: () => undefined
      })

      expect(sendRes.status).toBe("completed")
      expect(sendRes.sent).toBe(1)
      expect(transport.calls).toHaveLength(1)
      expect(transport.calls[0].messages).toHaveLength(1)

      const delivered = transport.calls[0].messages[0]
      expect(delivered.to).toBe("prefs-fan@example.test")
      expect(delivered.text).toContain(
        "British Grand Prix 2027 grandstand release"
      )
      expect(delivered.text).toContain("6 Hours of Spa 2027 tickets on sale")
      expect(delivered.text).not.toContain(
        "Silverstone bus timetable published"
      )
    })
  })

  describe("AT-05 & AT-06: RFC 8058 one-click headers/unsubscribe and suppression exclusions", () => {
    it("emits List-Unsubscribe headers on every digest, unsubscribes via the header token, and excludes unsubscribed/bounced/complained/suppressed readers", async () => {
      const mem = createUnifiedMemoryEnv(
        buildSettings({
          sendingEnabled: true,
          dryRunIssuesRemaining: 0,
          postalAddress: FAKE_REAL_POSTAL_ADDRESS
        })
      )

      const statuses: Array<[string, string, SelectNlSubscriber["status"]]> = [
        ["sub-act", "active-fan@example.test", "active"],
        ["sub-unsub", "unsub-fan@example.test", "unsubscribed"],
        ["sub-bounce", "bounce-fan@example.test", "bounced"],
        ["sub-comp", "comp-fan@example.test", "complained"],
        ["sub-supp", "supp-fan@example.test", "suppressed"],
        ["sub-listsupp", "listed-supp@example.test", "active"]
      ]

      for (const [id, email, status] of statuses) {
        mem.subscribers.set(id, {
          id,
          email,
          userId: null,
          status,
          confirmedAt: BASE_TIME,
          unsubscribedAt: status === "unsubscribed" ? BASE_TIME : null,
          frequencyInstant: false,
          frequencyWeekly: true,
          frequencyMonthly: false,
          canaryBucket: 25,
          countryHint: "US",
          createdAt: BASE_TIME,
          updatedAt: BASE_TIME
        })
      }
      mem.suppressions.add("listed-supp@example.test")

      const item = buildValidItem()
      mem.items.set(item.id, item)
      mem.issues.set("issue-unsub-1", {
        id: "issue-unsub-1",
        kind: "weekly",
        issueKey: "weekly-2027-03-11",
        status: "gated",
        scheduledFor: BASE_TIME,
        sentAt: null,
        holdReason: null,
        dryRunReport: null,
        resumeAfter: null,
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      })
      mem.issueItems.set("issue-unsub-1", [item.id])

      const transport = createFakeTransport()
      const firstSend = await sendIssue("issue-unsub-1", {
        now: BASE_TIME,
        sendDate: BASE_TIME,
        env: SENDING_ENABLED_ENV,
        store: mem.sendIssueStore,
        settingsStore: mem.settingsStore,
        tokenStore: mem.tokenStore,
        resendClient: transport.transport,
        renderDigest: renderWeeklyDigest,
        warn: () => undefined
      })

      expect(firstSend.sent).toBe(1)
      expect(transport.calls[0].messages.map(m => m.to)).toEqual([
        "active-fan@example.test"
      ])

      const msg = transport.calls[0].messages[0]
      expect(msg.headers["List-Unsubscribe"]).toContain(
        `<${LIST_UNSUBSCRIBE_MAILTO}>`
      )
      expect(msg.headers["List-Unsubscribe-Post"]).toBe(
        LIST_UNSUBSCRIBE_POST_VALUE
      )
      const oneClickToken = extractOneClickTokenFromHeader(
        msg.headers["List-Unsubscribe"]
      )

      const unsubResult = await unsubscribeByToken(oneClickToken, {
        channel: "one_click",
        ip: "203.0.113.44",
        userAgent: "MailClient/1.0",
        now: new Date(BASE_TIME.getTime() + 5000),
        env: SIGNUP_ENABLED_ENV,
        tokenStore: mem.tokenStore,
        unsubscribeStore: mem.unsubscribeStore
      })
      expect(unsubResult).toEqual({ status: "unsubscribed" })
      expect(mem.subscribers.get("sub-act")?.status).toBe("unsubscribed")
      expect(mem.consents.at(-1)).toMatchObject({
        subscriberId: "sub-act",
        event: "unsubscribe",
        consentVersion: UNSUBSCRIBE_CONSENT_VERSION,
        sourceUrl: "/n/u/[token]"
      })

      mem.issues.set("issue-unsub-2", {
        id: "issue-unsub-2",
        kind: "weekly",
        issueKey: "weekly-2027-03-18",
        status: "gated",
        scheduledFor: new Date(BASE_TIME.getTime() + 7 * 86_400_000),
        sentAt: null,
        holdReason: null,
        dryRunReport: null,
        resumeAfter: null,
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      })
      mem.issueItems.set("issue-unsub-2", [item.id])

      const secondSend = await sendIssue("issue-unsub-2", {
        now: new Date(BASE_TIME.getTime() + 7 * 86_400_000),
        sendDate: new Date(BASE_TIME.getTime() + 7 * 86_400_000),
        env: SENDING_ENABLED_ENV,
        store: mem.sendIssueStore,
        settingsStore: mem.settingsStore,
        tokenStore: mem.tokenStore,
        resendClient: transport.transport,
        renderDigest: renderWeeklyDigest,
        warn: () => undefined
      })
      expect(secondSend.sent).toBe(0)
      expect(transport.calls).toHaveLength(1)
    })
  })

  describe("AT-07: every seeded send-gate failure holds the issue with hold_reason and gate log", () => {
    function runSeededCase(opts: {
      itemOverrides?: Partial<SelectNlItem>
      settingsOverrides?: Partial<SelectNlSetting>
      env?: Record<string, string | undefined>
      race?: RaceRow | null
      sourceBody?: string
      pageStatus?: number
      pageHtml?: string
      linkStatus?: number
    }) {
      const item = buildValidItem(opts.itemOverrides)
      const settings = buildSettings({
        dryRunIssuesRemaining: 0,
        sendingEnabled: true,
        postalAddress: FAKE_REAL_POSTAL_ADDRESS,
        ...opts.settingsOverrides
      })
      const { store, state } = createInMemoryRunWeeklyIssueStore({
        settings,
        items: [item],
        subscribers: [
          {
            subscriber: {
              id: "sub-gate-1",
              email: "gate-reader@example.test",
              userId: null,
              status: "active",
              confirmedAt: BASE_TIME,
              unsubscribedAt: null,
              frequencyInstant: false,
              frequencyWeekly: true,
              frequencyMonthly: false,
              canaryBucket: 1,
              countryHint: "GB",
              createdAt: BASE_TIME,
              updatedAt: BASE_TIME
            },
            topicKeys: []
          }
        ]
      })
      const transport = createFakeTransport()
      const defaultPage = livePageHtml({
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        startDate: "2027-07-25T13:00:00.000Z",
        eventStatus: "https://schema.org/EventScheduled"
      })
      const fetchFn = fetchMock((url, init) => {
        if ((init?.method ?? "GET").toUpperCase() === "HEAD") {
          return textResponse("", opts.linkStatus ?? 200)
        }
        if (url.startsWith(SITE_ORIGIN)) {
          return textResponse(
            opts.pageHtml ?? defaultPage,
            opts.pageStatus ?? opts.linkStatus ?? 200
          )
        }
        return textResponse(
          opts.sourceBody ?? "Confirmed race date 2027-07-25.",
          opts.linkStatus ?? 200
        )
      })
      const raceRow = opts.race === undefined ? buildSpaRace() : opts.race
      return runWeeklyIssue({
        store,
        fetch: fetchFn,
        now: () => BASE_TIME,
        sendDate: BASE_TIME,
        env: opts.env ?? { NEWSLETTER_SENDING_ENABLED: "true" },
        origin: SITE_ORIGIN,
        baseUrl: SITE_ORIGIN,
        renderDigest: renderWeeklyDigest,
        transport: transport.transport,
        getRaceBySlug: async () => raceRow
      }).then(result => ({ result, state, transport }))
    }

    it("holds on stale source (25 hours old)", async () => {
      const { result, state, transport } = await runSeededCase({
        itemOverrides: {
          sourceCheckedAt: new Date(BASE_TIME.getTime() - 25 * 3_600_000)
        }
      })
      expect(result.status).toBe("held")
      expect(result.holdReason).toMatch(/hours ago/i)
      expect(
        state.gateResults.some(g => g.gate === "g1_source_fresh" && !g.passed)
      ).toBe(true)
      expect(transport.calls).toHaveLength(0)
    })

    it("holds on live page missing the structured fact", async () => {
      const { result, state, transport } = await runSeededCase({
        pageHtml: "<html><body>No JSON-LD here</body></html>"
      })
      expect(result.status).toBe("held")
      expect(result.holdReason).toMatch(/structured fact/i)
      expect(
        state.gateResults.some(g => g.gate === "g2_live_page" && !g.passed)
      ).toBe(true)
      expect(transport.calls).toHaveLength(0)
    })

    it("holds on a 404 link", async () => {
      const { result, state, transport } = await runSeededCase({
        linkStatus: 404
      })
      expect(result.status).toBe("held")
      expect(
        state.gateResults.some(g => g.gate === "g3_links" && !g.passed)
      ).toBe(true)
      expect(transport.calls).toHaveLength(0)
    })

    it("holds on a leak string in the body", async () => {
      const forbiddenName = "Gr" + "awk"
      const factCode = "XY" + "12"
      const { result, state, transport } = await runSeededCase({
        itemOverrides: {
          body: `Checked with ${forbiddenName} under ${factCode}.`
        }
      })
      expect(result.status).toBe("held")
      expect(result.holdReason).toMatch(/leak/i)
      expect(
        state.gateResults.some(g => g.gate === "g4_leak_scan" && !g.passed)
      ).toBe(true)
      expect(transport.calls).toHaveLength(0)
    })

    it("holds on a date mismatch with races", async () => {
      const { result, state, transport } = await runSeededCase({
        race: buildSpaRace({ date: new Date("2027-08-01T13:00:00.000Z") })
      })
      expect(result.status).toBe("held")
      expect(result.holdReason).toMatch(/do not match the races row/i)
      expect(
        state.gateResults.some(g => g.gate === "g5_database_match" && !g.passed)
      ).toBe(true)
      expect(transport.calls).toHaveLength(0)
    })

    it("holds on an empty postal address", async () => {
      const { result, state, transport } = await runSeededCase({
        settingsOverrides: { postalAddress: "" }
      })
      expect(result.status).toBe("held")
      expect(result.holdReason).toMatch(/missing postal address/i)
      expect(
        state.gateResults.some(g => g.gate === "g6_footer" && !g.passed)
      ).toBe(true)
      expect(transport.calls).toHaveLength(0)
    })

    it("holds on medium/low confidence", async () => {
      const { result, state, transport } = await runSeededCase({
        itemOverrides: { confidence: "medium" }
      })
      expect(result.status).toBe("held")
      expect(result.holdReason).toMatch(/not high/i)
      expect(
        state.gateResults.some(g => g.gate === "g7_confidence" && !g.passed)
      ).toBe(true)
      expect(transport.calls).toHaveLength(0)
    })

    it("holds on kill switch off or exhausted daily cap", async () => {
      const { result, state, transport } = await runSeededCase({
        settingsOverrides: { sendingEnabled: false },
        env: {}
      })
      expect(result.status).toBe("held")
      expect(result.holdReason).toMatch(/sending_enabled/i)
      expect(
        state.gateResults.some(g => g.gate === "g8_kill_switch" && !g.passed)
      ).toBe(true)
      expect(transport.calls).toHaveLength(0)

      const capRun = await runGates(
        { id: "issue-cap", kind: "weekly", issueKey: "weekly-2027-03-11" },
        [],
        {
          fetch: fetchMock(() => textResponse("ok")),
          settings: buildSettings({
            sendingEnabled: true,
            dailySendCap: 100,
            postalAddress: FAKE_REAL_POSTAL_ADDRESS
          }),
          env: { NEWSLETTER_SENDING_ENABLED: "true" },
          sentToday: 100,
          rendered: {
            subject: "PitLane Travel weekly roundup: March 11, 2027",
            html: "<p>Clean update.</p>",
            text: "Clean update.",
            footer: {
              senderName: "PitLane Travel",
              postalAddress: FAKE_REAL_POSTAL_ADDRESS,
              unsubscribeUrl: `${SITE_ORIGIN}/n/unsubscribe/tok`,
              preferencesUrl: `${SITE_ORIGIN}/n/preferences/tok`,
              reasonLine: "Subscribed on PitLane Travel."
            }
          },
          writeResult: () => undefined
        }
      )
      expect(capRun.passed).toBe(false)
      expect(
        capRun.failures.some(
          f =>
            f.gate === "g8_kill_switch" && /daily send cap/i.test(f.holdReason)
        )
      ).toBe(true)
    })
  })

  describe("AT-08: leak scan across all six rendered fields and house-style rules", () => {
    it("flags forbidden terms in subject, preheader, html, text, altText and linkUrls, and passes clean content", () => {
      const forbiddenTokens = {
        subject: `Update reviewed by ${"Gr" + "awk"}`,
        preheader: `Audit ${"XY" + "12"} summary`,
        html: `<p>See ${"/work" + "space"}/state/file</p>`,
        text: `Draft ${"foo" + ".notes.md"} saved with ${"Sc" + "out"}`,
        altText: [`Photo ${"12345678-1234-4123-8123-123456789abc"}`],
        linkUrls: [`https://example.test/${"page" + ".bak-1"}`]
      }

      const gate = checkLeakScan(forbiddenTokens)
      expect(gate.passed).toBe(false)
      const findings = gate.detail.findings as Array<{ field: string }>
      const fieldsHit = new Set(findings.map(f => f.field))
      expect(fieldsHit).toEqual(
        new Set(["subject", "preheader", "html", "text", "altText", "linkUrls"])
      )

      const houseStyleBad = scanNewsletter({
        subject: "Update for 13 March 2027",
        html: "<p>Shuttle runs 29 km from town on 13/03/2027.</p>",
        text: "Distance is 18 mi from downtown."
      })
      expect(houseStyleBad.some(f => f.label === "date format")).toBe(true)
      expect(houseStyleBad.some(f => f.label === "distance format")).toBe(true)

      const clean = checkLeakScan({
        subject: "PitLane Travel weekly roundup: March 11, 2027",
        preheader: "2 confirmed updates for March 11, 2027",
        html: "<p>Shuttle runs 29 km (18 miles) from town on March 13, 2027.</p>",
        text: "Shuttle runs 29 km (18 miles) from town on March 13, 2027.",
        altText: ["PitLane Travel crossed checkered flags mark"],
        linkUrls: [
          `${SITE_ORIGIN}/races/belgian-grand-prix-2027-f1-2027?utm_source=newsletter&utm_medium=email&utm_campaign=weekly-2027-03-11`
        ]
      })
      expect(clean.passed).toBe(true)
    })
  })

  describe("AT-09: kill switch variants block bulk sends while transactional confirmation still sends", () => {
    it("fails closed for every bulk-send blocker while keeping transactional signup confirmations enabled", async () => {
      const dbOff = await getSendingState({
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        store: {
          readSettings: async () =>
            buildSettings({
              sendingEnabled: false,
              postalAddress: FAKE_REAL_POSTAL_ADDRESS
            })
        }
      })
      expect(dbOff).toEqual({
        enabled: false,
        reasons: ["db_sending_disabled"]
      })

      const envOff = await getSendingState({
        env: { NEWSLETTER_SENDING_ENABLED: "false" },
        store: {
          readSettings: async () =>
            buildSettings({
              sendingEnabled: true,
              postalAddress: FAKE_REAL_POSTAL_ADDRESS
            })
        }
      })
      expect(envOff).toEqual({
        enabled: false,
        reasons: ["env_sending_disabled"]
      })

      const readFailure = await getSendingState({
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        store: {
          readSettings: async () => {
            throw new Error("db unreachable")
          }
        }
      })
      expect(readFailure.enabled).toBe(false)
      expect(readFailure.reasons).toContain("settings_read_error")

      const mem = createUnifiedMemoryEnv(
        buildSettings({
          sendingEnabled: false,
          postalAddress: ""
        })
      )
      expect(isTransactionalAllowed(SIGNUP_ENABLED_ENV)).toBe(true)

      const sender = createResendConfirmationEmailSender({
        env: SIGNUP_ENABLED_ENV,
        now: BASE_TIME,
        origin: SITE_ORIGIN,
        client: mem.confirmationClient,
        dataStore: mem.confirmationDataStore,
        warn: () => undefined
      })
      const signup = await executeNewsletterSignup(
        { email: "tx-reader@example.test", consent: true },
        {
          ip: "203.0.113.55",
          now: BASE_TIME,
          env: SIGNUP_ENABLED_ENV,
          store: mem.signupStore,
          rateLimiter: createSignupRateLimiter(),
          confirmationEmailSender: sender
        }
      )
      expect(signup.success).toBe(true)
      expect(mem.sentConfirmations).toHaveLength(1)
      expect(mem.sentConfirmations[0].to).toBe("tx-reader@example.test")
    })

    it("stops sendIssue between batches of 100 when the kill switch flips off mid-run, and skips already-sent rows on re-run", async () => {
      const mem = createUnifiedMemoryEnv(
        buildSettings({
          sendingEnabled: true,
          dryRunIssuesRemaining: 0,
          dailySendCap: 10000,
          postalAddress: FAKE_REAL_POSTAL_ADDRESS
        })
      )
      for (let i = 1; i <= 125; i += 1) {
        const id = `sub-batch-${String(i).padStart(4, "0")}`
        mem.subscribers.set(id, {
          id,
          email: `batch-${String(i).padStart(4, "0")}@example.test`,
          userId: null,
          status: "active",
          confirmedAt: BASE_TIME,
          unsubscribedAt: null,
          frequencyInstant: false,
          frequencyWeekly: true,
          frequencyMonthly: false,
          canaryBucket: i % 100,
          countryHint: "US",
          createdAt: BASE_TIME,
          updatedAt: BASE_TIME
        })
      }
      const item = buildValidItem()
      mem.items.set(item.id, item)
      mem.issues.set("issue-batch-kill", {
        id: "issue-batch-kill",
        kind: "weekly",
        issueKey: "weekly-2027-03-11",
        status: "sending",
        scheduledFor: BASE_TIME,
        sentAt: null,
        holdReason: null,
        dryRunReport: null,
        resumeAfter: null,
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      })
      mem.issueItems.set("issue-batch-kill", [item.id])

      const sentEmails: string[] = []
      const flippingTransport = {
        async sendBatch(req: {
          messages: readonly { to: string }[]
          idempotencyKey: string
        }) {
          sentEmails.push(...req.messages.map(m => m.to))
          if (sentEmails.length >= 100) {
            mem.settings!.sendingEnabled = false
          }
          return {
            ids: req.messages.map(
              (_, idx) => `fake-batch-${sentEmails.length}-${idx}`
            ),
            error: null
          }
        }
      }

      const firstRun = await sendIssue("issue-batch-kill", {
        now: BASE_TIME,
        sendDate: BASE_TIME,
        env: SENDING_ENABLED_ENV,
        store: mem.sendIssueStore,
        settingsStore: mem.settingsStore,
        tokenStore: mem.tokenStore,
        resendClient: flippingTransport,
        renderDigest: renderWeeklyDigest,
        planDailyCap: 10000,
        warn: () => undefined
      })
      expect(firstRun.status).toBe("stopped_by_kill_switch")
      expect(firstRun.sent).toBe(100)
      expect(firstRun.remainingQueued).toBe(25)

      mem.settings!.sendingEnabled = true
      const resumeRun = await sendIssue("issue-batch-kill", {
        now: BASE_TIME,
        sendDate: BASE_TIME,
        env: SENDING_ENABLED_ENV,
        store: mem.sendIssueStore,
        settingsStore: mem.settingsStore,
        tokenStore: mem.tokenStore,
        resendClient: {
          async sendBatch(req) {
            sentEmails.push(...req.messages.map(m => m.to))
            return {
              ids: req.messages.map((_, idx) => `fake-resume-${idx}`),
              error: null
            }
          }
        },
        renderDigest: renderWeeklyDigest,
        planDailyCap: 10000,
        warn: () => undefined
      })
      expect(resumeRun.status).toBe("completed")
      expect(resumeRun.sent).toBe(25)
      expect(resumeRun.alreadyProcessed).toBe(100)
      expect(new Set(sentEmails).size).toBe(125)
      expect(sentEmails).toHaveLength(125)
    })
  })

  describe("AT-10, AT-11 & AT-12: dry-run ladder, canary sizing/health and idempotent re-runs", () => {
    it("enforces canary sizing rules, honours the 60-minute wait, pauses on bounce spike, stops on complaints, and avoids duplicates on re-run", async () => {
      const cfg = { canaryPercent: 5, canaryMin: 20, canaryMax: 200 }
      expect(computeCanarySliceSize(99, cfg)).toBeNull()
      expect(computeCanarySliceSize(100, cfg)).toBe(20)
      expect(computeCanarySliceSize(1000, cfg)).toBe(50)
      expect(computeCanarySliceSize(10000, cfg)).toBe(200)

      const makeSub = (i: number): SelectNlSubscriber => ({
        id: `canary-sub-${String(i).padStart(4, "0")}`,
        email: `canary-${String(i).padStart(4, "0")}@example.test`,
        userId: null,
        status: "active",
        confirmedAt: BASE_TIME,
        unsubscribedAt: null,
        frequencyInstant: false,
        frequencyWeekly: true,
        frequencyMonthly: false,
        canaryBucket: i % 100,
        countryHint: "GB",
        createdAt: BASE_TIME,
        updatedAt: BASE_TIME
      })

      const passingFetch = fetchMock(url => {
        if (url.startsWith(SITE_ORIGIN)) {
          return textResponse(
            livePageHtml({
              "@context": "https://schema.org",
              "@type": "SportsEvent",
              startDate: "2027-07-25T13:00:00.000Z",
              eventStatus: "https://schema.org/EventScheduled"
            })
          )
        }
        return textResponse("Confirmed 2027-07-25.")
      })

      const healthySetup = createInMemoryRunWeeklyIssueStore({
        settings: buildSettings({
          dryRunIssuesRemaining: 0,
          sendingEnabled: true,
          postalAddress: FAKE_REAL_POSTAL_ADDRESS
        }),
        items: [buildValidItem()],
        subscribers: Array.from({ length: 100 }, (_, i) => ({
          subscriber: makeSub(i + 1),
          topicKeys: []
        }))
      })
      const healthyTransport = createFakeTransport()
      let now = BASE_TIME

      const step1 = await runWeeklyIssue({
        store: healthySetup.store,
        fetch: passingFetch,
        now: () => now,
        sendDate: BASE_TIME,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        origin: SITE_ORIGIN,
        baseUrl: SITE_ORIGIN,
        renderDigest: renderWeeklyDigest,
        transport: healthyTransport.transport,
        buildRecipientLinks: defaultBuildRecipientLinks(),
        getRaceBySlug: async () => buildSpaRace()
      })
      expect(step1.status).toBe("canary_wait")
      expect(step1.canaryRecipients).toBe(20)

      now = new Date(BASE_TIME.getTime() + 59 * 60_000)
      const stillWaiting = await runWeeklyIssue({
        store: healthySetup.store,
        fetch: passingFetch,
        now: () => now,
        sendDate: BASE_TIME,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        origin: SITE_ORIGIN,
        baseUrl: SITE_ORIGIN,
        renderDigest: renderWeeklyDigest,
        transport: healthyTransport.transport,
        buildRecipientLinks: defaultBuildRecipientLinks(),
        getRaceBySlug: async () => buildSpaRace(),
        issueId: step1.issueId!
      })
      expect(stillWaiting.status).toBe("waiting")
      expect(healthyTransport.calls).toHaveLength(1)

      now = new Date(BASE_TIME.getTime() + 61 * 60_000)
      const mainDone = await runWeeklyIssue({
        store: healthySetup.store,
        fetch: passingFetch,
        now: () => now,
        sendDate: BASE_TIME,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        origin: SITE_ORIGIN,
        baseUrl: SITE_ORIGIN,
        renderDigest: renderWeeklyDigest,
        transport: healthyTransport.transport,
        buildRecipientLinks: defaultBuildRecipientLinks(),
        getRaceBySlug: async () => buildSpaRace(),
        issueId: step1.issueId!
      })
      expect(mainDone.status).toBe("sent")
      expect(mainDone.mainRecipients).toBe(80)
      expect(healthySetup.state.sends).toHaveLength(100)

      const rerun = await runWeeklyIssue({
        store: healthySetup.store,
        fetch: passingFetch,
        now: () => now,
        sendDate: BASE_TIME,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        origin: SITE_ORIGIN,
        baseUrl: SITE_ORIGIN,
        renderDigest: renderWeeklyDigest,
        transport: healthyTransport.transport,
        buildRecipientLinks: defaultBuildRecipientLinks(),
        getRaceBySlug: async () => buildSpaRace(),
        issueId: step1.issueId!
      })
      expect(rerun.status).toBe("already_terminal")
      expect(healthyTransport.calls).toHaveLength(2)
      expect(healthySetup.state.sends).toHaveLength(100)

      const bounceSetup = createInMemoryRunWeeklyIssueStore({
        settings: buildSettings({
          dryRunIssuesRemaining: 0,
          sendingEnabled: true,
          postalAddress: FAKE_REAL_POSTAL_ADDRESS
        }),
        items: [buildValidItem()],
        subscribers: Array.from({ length: 100 }, (_, i) => ({
          subscriber: makeSub(i + 1),
          topicKeys: []
        }))
      })
      const bounceTransport = createFakeTransport()
      const bounceCanary = await runWeeklyIssue({
        store: bounceSetup.store,
        fetch: passingFetch,
        now: () => BASE_TIME,
        sendDate: BASE_TIME,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        origin: SITE_ORIGIN,
        baseUrl: SITE_ORIGIN,
        renderDigest: renderWeeklyDigest,
        transport: bounceTransport.transport,
        getRaceBySlug: async () => buildSpaRace()
      })
      bounceSetup.state.sends.slice(0, 2).forEach(s => {
        s.status = "bounced"
      })
      const bouncePaused = await runWeeklyIssue({
        store: bounceSetup.store,
        fetch: passingFetch,
        now: () => new Date(BASE_TIME.getTime() + 61 * 60_000),
        sendDate: BASE_TIME,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        origin: SITE_ORIGIN,
        baseUrl: SITE_ORIGIN,
        renderDigest: renderWeeklyDigest,
        transport: bounceTransport.transport,
        getRaceBySlug: async () => buildSpaRace(),
        issueId: bounceCanary.issueId!
      })
      expect(bouncePaused.status).toBe("paused")
      expect(bounceTransport.calls).toHaveLength(1)

      const complaintSetup = createInMemoryRunWeeklyIssueStore({
        settings: buildSettings({
          dryRunIssuesRemaining: 0,
          sendingEnabled: true,
          postalAddress: FAKE_REAL_POSTAL_ADDRESS
        }),
        items: [buildValidItem()],
        subscribers: Array.from({ length: 100 }, (_, i) => ({
          subscriber: makeSub(i + 1),
          topicKeys: []
        }))
      })
      const complaintTransport = createFakeTransport()
      const complaintCanary = await runWeeklyIssue({
        store: complaintSetup.store,
        fetch: passingFetch,
        now: () => BASE_TIME,
        sendDate: BASE_TIME,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        origin: SITE_ORIGIN,
        baseUrl: SITE_ORIGIN,
        renderDigest: renderWeeklyDigest,
        transport: complaintTransport.transport,
        getRaceBySlug: async () => buildSpaRace()
      })
      complaintSetup.state.sends.slice(0, 2).forEach(s => {
        s.status = "complained"
      })
      const complaintStopped = await runWeeklyIssue({
        store: complaintSetup.store,
        fetch: passingFetch,
        now: () => new Date(BASE_TIME.getTime() + 61 * 60_000),
        sendDate: BASE_TIME,
        env: { NEWSLETTER_SENDING_ENABLED: "true" },
        origin: SITE_ORIGIN,
        baseUrl: SITE_ORIGIN,
        renderDigest: renderWeeklyDigest,
        transport: complaintTransport.transport,
        getRaceBySlug: async () => buildSpaRace(),
        issueId: complaintCanary.issueId!,
        warn: () => undefined
      })
      expect(complaintStopped.status).toBe("stopped")
      expect(complaintSetup.state.settings?.sendingEnabled).toBe(false)
      expect(
        complaintSetup.state.issues.get(complaintCanary.issueId!)?.status
      ).toBe("aborted")
    })
  })

  describe("AT-13: UTM rules, noindex/sitemap rules, no monthly/phase-2 copy, and single PublicShell", () => {
    it("formats weekly and alert UTM campaigns, rejects monthly and PII, and strips tracking params from token URLs", () => {
      const sendDate = new Date("2027-03-11T15:00:00.000Z")
      expect(buildUtmCampaign("weekly", sendDate)).toBe("weekly-2027-03-11")
      expect(buildUtmCampaign("alert", sendDate)).toBe("alert-2027-03-11")
      expect(() => buildUtmCampaign("monthly" as never, sendDate)).toThrow()

      const tagged = buildEmailLink("/races/belgian-grand-prix-2027-f1-2027", {
        kind: "weekly",
        sendDate,
        content: "item-1"
      })
      const parsed = new URL(tagged)
      expect(isPitLaneTravelUrl(parsed)).toBe(true)
      expect(parsed.searchParams.get("utm_source")).toBe("newsletter")
      expect(parsed.searchParams.get("utm_medium")).toBe("email")
      expect(parsed.searchParams.get("utm_campaign")).toBe("weekly-2027-03-11")
      expect(parsed.searchParams.get("utm_content")).toBe("item-1")

      const tokenUrl = buildEmailLink(
        `${SITE_ORIGIN}/n/preferences/sample-token?utm_source=newsletter&utm_medium=email`,
        { kind: "weekly", sendDate }
      )
      expect(isNewsletterTokenUrl(tokenUrl)).toBe(true)
      expect(tokenUrl).toBe(`${SITE_ORIGIN}/n/preferences/sample-token`)

      expect(() =>
        buildEmailLink("/races/belgian-grand-prix-2027-f1-2027", {
          kind: "weekly",
          sendDate,
          content: "reader@example.test"
        })
      ).toThrow()
    })

    it("keeps confirm/preferences/unsubscribe/newsletter out of sitemap and uses one PublicShell under /n", async () => {
      for (const staticPath of SITEMAP_STATIC_PATHS) {
        expect(staticPath.startsWith("/n/")).toBe(false)
        expect(staticPath).not.toBe("/newsletter")
        expect(staticPath).not.toBe("/updates")
        expect(staticPath).not.toBe("/newsletter/issues")
      }

      const unsubLayout = readFileSync(
        path.join(process.cwd(), "app/n/unsubscribe/layout.tsx"),
        "utf8"
      )
      const prefsLayout = readFileSync(
        path.join(process.cwd(), "app/n/preferences/layout.tsx"),
        "utf8"
      )
      const rootNLayout = readFileSync(
        path.join(process.cwd(), "app/n/layout.tsx"),
        "utf8"
      )
      expect(rootNLayout).toContain("PublicShell")
      expect(unsubLayout).not.toContain("PublicShell")
      expect(prefsLayout).not.toContain("PublicShell")

      const confirmRendered = await renderNewsletterConfirmEmail({
        confirmUrl: `${SITE_ORIGIN}/n/confirm/sample-token`,
        unsubscribeUrl: `${SITE_ORIGIN}/n/unsubscribe/sample-token`,
        topicLabels: ["Formula 1"],
        postalAddress: NEWSLETTER_POSTAL_ADDRESS
      })
      expect(confirmRendered.html.toLowerCase()).not.toContain("monthly")
      expect(confirmRendered.html).not.toContain("/updates")
      expect(confirmRendered.html).not.toContain("/newsletter/issues")
      expect(
        scanNewsletter({
          subject: confirmRendered.subject,
          html: confirmRendered.html,
          text: confirmRendered.text
        })
      ).toEqual([])
    })
  })

  describe("AT-14: RLS and append-only migration contract for all nl_* tables", () => {
    it("enables RLS with zero policies, revokes anon/authenticated grants, and enforces append-only consents and unique sends", () => {
      const sql = readFileSync(
        path.join(process.cwd(), "db/migrations/0012_newsletter_phase1.sql"),
        "utf8"
      )
      const nlTables = [
        "nl_subscribers",
        "nl_consents",
        "nl_preferences",
        "nl_tokens",
        "nl_items",
        "nl_issues",
        "nl_issue_items",
        "nl_sends",
        "nl_gate_results",
        "nl_settings",
        "nl_suppressions"
      ] as const

      for (const table of nlTables) {
        expect(sql).toContain(
          `ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY`
        )
      }
      expect(sql).not.toMatch(/CREATE\s+POLICY/i)
      expect(sql).toContain("REVOKE ALL ON TABLE")
      expect(sql).toContain("'anon'")
      expect(sql).toContain("'authenticated'")
      expect(sql).toContain("nl_consents_append_only")
      expect(sql).toContain("nl_sends_issue_subscriber_key")
    })
  })
})
