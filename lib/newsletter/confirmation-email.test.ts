import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const mocks = vi.hoisted(() => {
  const resendSend = vi.fn()

  const selectFromResolved = vi.fn()
  const selectWhereResolved = vi.fn()
  const selectLimit = vi.fn()
  const selectWhere = vi.fn((_cond?: unknown) => ({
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
  const insert = vi.fn(() => ({ values: insertValues }))

  const deleteWhere = vi.fn()
  const del = vi.fn(() => ({ where: deleteWhere }))

  const execute = vi.fn()
  const tx = { execute, delete: del, insert }
  const transaction = vi.fn(
    async <T>(fn: (txArg: typeof tx) => Promise<T>): Promise<T> => fn(tx)
  )

  return {
    resendSend,
    selectFromResolved,
    selectWhereResolved,
    selectLimit,
    selectWhere,
    selectFrom,
    select,
    insertReturning,
    insertValues,
    insert,
    deleteWhere,
    del,
    execute,
    tx,
    transaction
  }
})

vi.mock("@/lib/resend", () => ({
  resend: {
    emails: {
      send: mocks.resendSend
    }
  }
}))

vi.mock("@/db/db", () => ({
  db: {
    select: mocks.select,
    insert: mocks.insert,
    delete: mocks.del,
    execute: mocks.execute,
    transaction: mocks.transaction
  }
}))

import { NEWSLETTER_CONFIRM_SUBJECT } from "@/components/emails/newsletter-confirm"
import {
  NEWSLETTER_POSTAL_ADDRESS,
  NEWSLETTER_POSTAL_ADDRESS_LINES,
  NEWSLETTER_RESEND_DAILY_CAP
} from "@/config/newsletter"
import { circuitsTable } from "@/db/schema/circuits-schema"
import {
  nlPreferencesTable,
  nlSettingsTable,
  nlTokensTable,
  type InsertNlToken,
  type SelectNlSetting,
  type SelectNlSubscriber,
  type SelectNlToken
} from "@/db/schema/newsletter-schema"
import {
  NewsletterSignupDisabledError,
  createResendConfirmationEmailSender,
  drizzleConfirmationEmailDataStore,
  resetReplyToWarningStateForTests,
  sendConfirmationEmail,
  type ConfirmationEmailClient,
  type ConfirmationEmailDataStore,
  type ConfirmationEmailSendPayload
} from "./confirmation-email"
import { LIST_UNSUBSCRIBE_MAILTO } from "./list-unsubscribe"
import {
  consumeToken,
  hashToken,
  type TokenPurpose,
  type TokenStore
} from "./tokens"

const BASE_TIME = new Date("2027-03-13T15:00:00.000Z")
const TOKEN_SECRET = "test-confirmation-email-token-secret"
const RAW_CONFIRM_TOKEN = "raw-confirm-token-value-for-email-test"

const SAMPLE_SUBSCRIBER: SelectNlSubscriber = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "reader@example.test",
  userId: null,
  status: "pending",
  confirmedAt: null,
  unsubscribedAt: null,
  frequencyInstant: true,
  frequencyWeekly: true,
  frequencyMonthly: false,
  canaryBucket: 42,
  countryHint: "GB",
  createdAt: BASE_TIME,
  updatedAt: BASE_TIME
}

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
    async findByHash(tokenHash) {
      return rows.find(r => r.tokenHash === tokenHash) ?? null
    },
    async markUsedIfUnused(id, purpose, usedAt) {
      const target = rows.find(
        r => r.id === id && r.purpose === purpose && r.usedAt === null
      )
      if (!target) return false
      target.usedAt = usedAt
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

function createMemoryDataStore(options?: {
  settings?: SelectNlSetting | null
  topicKeys?: string[]
  circuits?: Map<string, string>
}) {
  const tokenStore = createMemoryTokenStore()
  const listCircuitNamesBySlug = vi.fn(
    async () =>
      options?.circuits ??
      new Map([
        ["circuit-de-spa-francorchamps", "Circuit de Spa-Francorchamps"],
        ["silverstone-circuit", "Silverstone Circuit"]
      ])
  )

  const dataStore: ConfirmationEmailDataStore & {
    tokens: SelectNlToken[]
    listCircuitNamesBySlug: typeof listCircuitNamesBySlug
  } = {
    tokens: tokenStore.rows,
    tokenStore,
    listCircuitNamesBySlug,
    async readSettings() {
      return options && "settings" in options
        ? (options.settings ?? null)
        : buildSettings()
    },
    async listPreferenceTopicKeys() {
      return (
        options?.topicKeys ?? [
          "series:f1",
          "circuit:circuit-de-spa-francorchamps",
          "type:on-sale"
        ]
      )
    }
  }

  return dataStore
}

beforeEach(() => {
  vi.restoreAllMocks()
  resetReplyToWarningStateForTests()
  mocks.resendSend.mockReset()
  mocks.selectFromResolved.mockReset()
  mocks.selectWhereResolved.mockReset()
  mocks.selectLimit.mockReset()
  mocks.selectWhere.mockClear()
  mocks.selectFrom.mockClear()
  mocks.select.mockClear()
  mocks.insertReturning.mockReset()
  mocks.insertValues.mockClear()
  mocks.insert.mockClear()
  mocks.deleteWhere.mockReset()
  mocks.del.mockClear()
  mocks.execute.mockReset()
  mocks.transaction.mockReset()
  mocks.transaction.mockImplementation(async fn => fn(mocks.tx))
})

describe("createResendConfirmationEmailSender", () => {
  it("refuses to send and never calls Resend when NEWSLETTER_SIGNUP_ENABLED is off", async () => {
    const sent: ConfirmationEmailSendPayload[] = []
    const client: ConfirmationEmailClient = {
      async send(payload) {
        sent.push(payload)
        return { data: { id: "email_1" }, error: null }
      }
    }
    const dataStore = createMemoryDataStore()

    for (const flag of [undefined, "", "false", "TRUE", "1"]) {
      const env: Record<string, string | undefined> = {
        NODE_ENV: "production",
        NEWSLETTER_TOKEN_SECRET: TOKEN_SECRET,
        ...(flag !== undefined ? { NEWSLETTER_SIGNUP_ENABLED: flag } : {})
      }
      const sender = createResendConfirmationEmailSender({
        env,
        now: BASE_TIME,
        client,
        dataStore
      })

      await expect(
        sender.sendConfirmationEmail(SAMPLE_SUBSCRIBER, RAW_CONFIRM_TOKEN)
      ).rejects.toThrow(NewsletterSignupDisabledError)
    }

    expect(sent).toHaveLength(0)
    expect(dataStore.tokens).toHaveLength(0)
  })

  it("sends transactional confirmation email even when bulk newsletter kill switch is off and falls back to the configured postal address when settings are blank", async () => {
    const sent: ConfirmationEmailSendPayload[] = []
    const warn = vi.fn()
    const client: ConfirmationEmailClient = {
      async send(payload) {
        sent.push(payload)
        return { data: { id: "email-confirm-1" }, error: null }
      }
    }
    const dataStore = createMemoryDataStore({
      settings: buildSettings({
        sendingEnabled: false,
        postalAddress: ""
      })
    })
    const env: Record<string, string | undefined> = {
      NODE_ENV: "production",
      NEWSLETTER_SIGNUP_ENABLED: "true",
      NEWSLETTER_SENDING_ENABLED: "false",
      NEWSLETTER_TOKEN_SECRET: TOKEN_SECRET
    }

    const sender = createResendConfirmationEmailSender({
      env,
      now: BASE_TIME,
      client,
      dataStore,
      warn
    })

    await sender.sendConfirmationEmail(SAMPLE_SUBSCRIBER, RAW_CONFIRM_TOKEN)

    expect(sent).toHaveLength(1)
    const payload = sent[0]
    expect(payload.from).toBe(
      "PitLane Travel <updates@notifications.pitlanetravel.com>"
    )
    expect(payload.to).toBe(SAMPLE_SUBSCRIBER.email)
    expect(payload.subject).toBe(NEWSLETTER_CONFIRM_SUBJECT)
    expect("replyTo" in payload).toBe(false)

    const confirmUrl = `https://www.pitlanetravel.com/n/confirm/${RAW_CONFIRM_TOKEN}`
    expect(payload.html).toContain(`href="${confirmUrl}"`)
    expect(payload.text).toContain(confirmUrl)
    expect(payload.html).toContain("Formula 1")
    expect(payload.html).toContain("Circuit de Spa-Francorchamps")
    expect(payload.html).toContain("Tickets on sale")
    for (const line of NEWSLETTER_POSTAL_ADDRESS_LINES) {
      expect(payload.html).toContain(line)
    }
    expect(payload.text).toContain(NEWSLETTER_POSTAL_ADDRESS)
    expect(payload.html).not.toContain("utm_")
    expect(payload.text).not.toContain("utm_")

    const listUnsub = payload.headers["List-Unsubscribe"]
    const unsubMatch = listUnsub.match(
      /^<https:\/\/www\.pitlanetravel\.com\/n\/u\/([A-Za-z0-9_-]{43})>, <(.+)>$/
    )
    expect(unsubMatch).not.toBeNull()
    expect(unsubMatch![2]).toBe(LIST_UNSUBSCRIBE_MAILTO)
    expect(payload.headers["List-Unsubscribe-Post"]).toBe(
      "List-Unsubscribe=One-Click"
    )
    const unsubRawToken = unsubMatch![1]!
    const unsubUrl = `https://www.pitlanetravel.com/n/unsubscribe/${unsubRawToken}`
    expect(payload.html).toContain(`href="${unsubUrl}"`)
    expect(payload.text).toContain(unsubUrl)

    expect(dataStore.tokens).toHaveLength(1)
    expect(dataStore.tokens[0].purpose).toBe("unsubscribe")
    expect(dataStore.tokens[0].tokenHash).toBe(hashToken(unsubRawToken, env))
    expect(JSON.stringify(dataStore.tokens)).not.toContain(unsubRawToken)

    await expect(
      consumeToken(unsubRawToken, "unsubscribe", {
        now: BASE_TIME,
        env,
        store: dataStore.tokenStore
      })
    ).resolves.toMatchObject({
      status: "valid",
      subscriberId: SAMPLE_SUBSCRIBER.id,
      purpose: "unsubscribe"
    })

    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(
      "newsletter_reply_to_unset",
      expect.any(Object)
    )

    await sender.sendConfirmationEmail(SAMPLE_SUBSCRIBER, RAW_CONFIRM_TOKEN)
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it("includes Reply-To when NEWSLETTER_REPLY_TO is configured and skips circuit query when no circuits are selected", async () => {
    const sent: ConfirmationEmailSendPayload[] = []
    const warn = vi.fn()
    const client: ConfirmationEmailClient = {
      async send(payload) {
        sent.push(payload)
        return { data: { id: "email_confirm_2" }, error: null }
      }
    }
    const dataStore = createMemoryDataStore({
      topicKeys: ["series:indycar"]
    })

    const sender = createResendConfirmationEmailSender({
      env: {
        NODE_ENV: "production",
        NEWSLETTER_SIGNUP_ENABLED: "true",
        NEWSLETTER_TOKEN_SECRET: TOKEN_SECRET,
        NEWSLETTER_REPLY_TO: "  editorial@example.test  "
      },
      now: BASE_TIME,
      client,
      dataStore,
      warn
    })

    await sender.sendConfirmationEmail(SAMPLE_SUBSCRIBER, RAW_CONFIRM_TOKEN)

    expect(sent).toHaveLength(1)
    expect(sent[0].replyTo).toBe("editorial@example.test")
    expect(dataStore.listCircuitNamesBySlug).not.toHaveBeenCalled()
    expect(warn).not.toHaveBeenCalled()
  })

  it("omits invalid Reply-To values and logs once without printing the raw env value", async () => {
    const sent: ConfirmationEmailSendPayload[] = []
    const warn = vi.fn()
    const client: ConfirmationEmailClient = {
      async send(payload) {
        sent.push(payload)
        return { data: { id: "email_confirm_3" }, error: null }
      }
    }
    const badReplyTo = "evil@example.test\r\nBcc: spy@example.test"
    const sender = createResendConfirmationEmailSender({
      env: {
        NODE_ENV: "production",
        NEWSLETTER_SIGNUP_ENABLED: "true",
        NEWSLETTER_TOKEN_SECRET: TOKEN_SECRET,
        NEWSLETTER_REPLY_TO: badReplyTo
      },
      now: BASE_TIME,
      client,
      dataStore: createMemoryDataStore({ topicKeys: [] }),
      warn
    })

    await sender.sendConfirmationEmail(SAMPLE_SUBSCRIBER, RAW_CONFIRM_TOKEN)
    await sender.sendConfirmationEmail(SAMPLE_SUBSCRIBER, RAW_CONFIRM_TOKEN)

    expect(sent).toHaveLength(2)
    expect("replyTo" in sent[0]).toBe(false)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(warn.mock.calls)).not.toContain(badReplyTo)
  })

  it("throws a safe error without leaking email or tokens when Resend returns an error", async () => {
    const client: ConfirmationEmailClient = {
      async send() {
        return {
          data: null,
          error: {
            name: "rate_limit_exceeded",
            message: `Too many requests for ${SAMPLE_SUBSCRIBER.email}`
          }
        }
      }
    }
    const sender = createResendConfirmationEmailSender({
      env: {
        NODE_ENV: "production",
        NEWSLETTER_SIGNUP_ENABLED: "true",
        NEWSLETTER_TOKEN_SECRET: TOKEN_SECRET,
        NEWSLETTER_REPLY_TO: "replies@example.test"
      },
      now: BASE_TIME,
      client,
      dataStore: createMemoryDataStore({ topicKeys: ["series:f1"] })
    })

    let caught: unknown
    try {
      await sender.sendConfirmationEmail(SAMPLE_SUBSCRIBER, RAW_CONFIRM_TOKEN)
    } catch (error) {
      caught = error
    }

    expect(caught).toBeInstanceOf(Error)
    const msg = (caught as Error).message
    expect(msg).toContain("rate_limit_exceeded")
    expect(msg).not.toContain(SAMPLE_SUBSCRIBER.email)
    expect(msg).not.toContain(RAW_CONFIRM_TOKEN)
  })
})

describe("default Resend and Drizzle integration (mocked)", () => {
  it("reads settings, preferences and circuits from Drizzle, rotates unsubscribe token and calls resend.emails.send", async () => {
    const prevSignup = process.env.NEWSLETTER_SIGNUP_ENABLED
    const prevSecret = process.env.NEWSLETTER_TOKEN_SECRET
    const prevReplyTo = process.env.NEWSLETTER_REPLY_TO
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"
    process.env.NEWSLETTER_TOKEN_SECRET = TOKEN_SECRET
    process.env.NEWSLETTER_REPLY_TO = "desk@example.test"

    try {
      mocks.selectLimit.mockResolvedValueOnce([buildSettings()])
      mocks.selectWhereResolved.mockResolvedValueOnce([
        { topicKey: "series:f1" },
        { topicKey: "circuit:circuit-de-spa-francorchamps" }
      ])
      mocks.selectFromResolved.mockImplementation(table => {
        if (table === circuitsTable) {
          return [{ name: "Circuit de Spa-Francorchamps" }]
        }
        return []
      })
      mocks.insertReturning.mockImplementation(async () => {
        const values = mocks.insertValues.mock.calls.at(
          -1
        )?.[0] as InsertNlToken
        return [
          {
            id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
            subscriberId: values.subscriberId,
            purpose: values.purpose,
            tokenHash: values.tokenHash,
            expiresAt: values.expiresAt ?? null,
            usedAt: null,
            createdAt: BASE_TIME,
            updatedAt: BASE_TIME
          }
        ]
      })
      mocks.resendSend.mockResolvedValueOnce({
        data: { id: "re_123" },
        error: null
      })

      await sendConfirmationEmail(SAMPLE_SUBSCRIBER, RAW_CONFIRM_TOKEN)

      expect(mocks.selectFrom).toHaveBeenCalledWith(nlSettingsTable)
      expect(mocks.selectFrom).toHaveBeenCalledWith(nlPreferencesTable)
      expect(mocks.selectFrom).toHaveBeenCalledWith(circuitsTable)
      expect(mocks.del).toHaveBeenCalledWith(nlTokensTable)
      expect(mocks.insert).toHaveBeenCalledWith(nlTokensTable)
      expect(mocks.resendSend).toHaveBeenCalledTimes(1)

      const sentPayload = mocks.resendSend.mock
        .calls[0]?.[0] as ConfirmationEmailSendPayload
      expect(sentPayload.from).toBe(
        "PitLane Travel <updates@notifications.pitlanetravel.com>"
      )
      expect(sentPayload.replyTo).toBe("desk@example.test")
      expect(sentPayload.html).toContain("Circuit de Spa-Francorchamps")
      for (const line of NEWSLETTER_POSTAL_ADDRESS_LINES) {
        expect(sentPayload.html).toContain(line)
      }
      expect(drizzleConfirmationEmailDataStore).toBeDefined()
    } finally {
      if (prevSignup === undefined) delete process.env.NEWSLETTER_SIGNUP_ENABLED
      else process.env.NEWSLETTER_SIGNUP_ENABLED = prevSignup
      if (prevSecret === undefined) delete process.env.NEWSLETTER_TOKEN_SECRET
      else process.env.NEWSLETTER_TOKEN_SECRET = prevSecret
      if (prevReplyTo === undefined) delete process.env.NEWSLETTER_REPLY_TO
      else process.env.NEWSLETTER_REPLY_TO = prevReplyTo
    }
  })
})
