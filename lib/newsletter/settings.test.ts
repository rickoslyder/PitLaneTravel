import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const dbMocks = vi.hoisted(() => {
  const selectLimit = vi.fn()
  const selectWhere = vi.fn(() => ({ limit: selectLimit }))
  const selectFrom = vi.fn(() => ({ where: selectWhere }))
  const select = vi.fn(() => ({ from: selectFrom }))
  return { selectLimit, selectWhere, selectFrom, select }
})

vi.mock("@/db/db", () => ({
  db: {
    select: dbMocks.select
  }
}))

import {
  nlSettingsTable,
  type SelectNlSetting
} from "@/db/schema/newsletter-schema"
import {
  POSTAL_ADDRESS_PLACEHOLDER,
  evaluateSendingState,
  getSendingState,
  isNewsletterSignupEnabled,
  isPlaceholderPostalAddress,
  isTransactionalAllowed,
  readNewsletterSettings
} from "./settings"

function buildSettingsRow(
  overrides: Partial<SelectNlSetting> = {}
): SelectNlSetting {
  const now = new Date("2027-03-13T15:00:00.000Z")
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
    postalAddress: "123 High Street, London, EC1A 1BB, United Kingdom",
    senderName: "PitLane Travel",
    senderAddress: "updates@notifications.pitlanetravel.com",
    createdAt: now,
    updatedAt: now,
    ...overrides
  }
}

beforeEach(() => {
  vi.restoreAllMocks()
  dbMocks.select.mockClear()
  dbMocks.selectFrom.mockClear()
  dbMocks.selectWhere.mockClear()
  dbMocks.selectLimit.mockReset()
})

describe("getSendingState (mocked @/db/db)", () => {
  it("enables sending only when DB flag, env flag, postal address and sender fields all pass", async () => {
    dbMocks.selectLimit.mockResolvedValueOnce([buildSettingsRow()])

    const state = await getSendingState({
      env: { NEWSLETTER_SENDING_ENABLED: "true" }
    })

    expect(state).toEqual({ enabled: true, reasons: [] })
    expect(dbMocks.select).toHaveBeenCalledTimes(1)
    expect(dbMocks.selectFrom).toHaveBeenCalledWith(nlSettingsTable)
    expect(dbMocks.selectLimit).toHaveBeenCalledWith(1)
  })

  it("fails closed when the DB sending_enabled flag is false", async () => {
    dbMocks.selectLimit.mockResolvedValueOnce([
      buildSettingsRow({ sendingEnabled: false })
    ])

    const state = await getSendingState({
      env: { NEWSLETTER_SENDING_ENABLED: "true" }
    })

    expect(state).toEqual({
      enabled: false,
      reasons: ["db_sending_disabled"]
    })
  })

  it("fails closed when NEWSLETTER_SENDING_ENABLED is unset or not strictly 'true'", async () => {
    for (const rawValue of [
      undefined,
      "",
      "false",
      "TRUE",
      "True",
      "1",
      "yes",
      " true "
    ]) {
      dbMocks.selectLimit.mockResolvedValueOnce([buildSettingsRow()])
      const env: Record<string, string | undefined> =
        rawValue === undefined ? {} : { NEWSLETTER_SENDING_ENABLED: rawValue }

      const state = await getSendingState({ env })
      expect(state).toEqual({
        enabled: false,
        reasons: ["env_sending_disabled"]
      })
    }
  })

  it("fails closed when postal_address is the placeholder or blank", async () => {
    for (const postalAddress of [
      POSTAL_ADDRESS_PLACEHOLDER,
      " [postal address pending] ",
      `PitLane Travel, ${POSTAL_ADDRESS_PLACEHOLDER}`,
      "",
      "   "
    ]) {
      dbMocks.selectLimit.mockResolvedValueOnce([
        buildSettingsRow({ postalAddress })
      ])

      const state = await getSendingState({
        env: { NEWSLETTER_SENDING_ENABLED: "true" }
      })
      expect(state).toEqual({
        enabled: false,
        reasons: ["postal_address_placeholder"]
      })
    }
  })

  it("fails closed when senderName or senderAddress is missing or malformed", async () => {
    dbMocks.selectLimit.mockResolvedValueOnce([
      buildSettingsRow({ senderName: "   " })
    ])
    await expect(
      getSendingState({ env: { NEWSLETTER_SENDING_ENABLED: "true" } })
    ).resolves.toEqual({
      enabled: false,
      reasons: ["sender_name_missing"]
    })

    dbMocks.selectLimit.mockResolvedValueOnce([
      buildSettingsRow({ senderAddress: "" })
    ])
    await expect(
      getSendingState({ env: { NEWSLETTER_SENDING_ENABLED: "true" } })
    ).resolves.toEqual({
      enabled: false,
      reasons: ["sender_address_missing"]
    })

    dbMocks.selectLimit.mockResolvedValueOnce([
      buildSettingsRow({ senderAddress: "not-an-email" })
    ])
    await expect(
      getSendingState({ env: { NEWSLETTER_SENDING_ENABLED: "true" } })
    ).resolves.toEqual({
      enabled: false,
      reasons: ["sender_address_missing"]
    })
  })

  it("collects every active blocker on the default seeded row with env unset", async () => {
    dbMocks.selectLimit.mockResolvedValueOnce([
      buildSettingsRow({
        sendingEnabled: false,
        postalAddress: POSTAL_ADDRESS_PLACEHOLDER
      })
    ])

    const state = await getSendingState({ env: {} })
    expect(state).toEqual({
      enabled: false,
      reasons: [
        "db_sending_disabled",
        "env_sending_disabled",
        "postal_address_placeholder"
      ]
    })
  })

  it("fails closed when the nl_settings row is missing", async () => {
    dbMocks.selectLimit.mockResolvedValueOnce([])

    const stateWhenEnvOn = await getSendingState({
      env: { NEWSLETTER_SENDING_ENABLED: "true" }
    })
    expect(stateWhenEnvOn).toEqual({
      enabled: false,
      reasons: ["settings_row_missing"]
    })

    dbMocks.selectLimit.mockResolvedValueOnce([])
    const stateWhenEnvOff = await getSendingState({ env: {} })
    expect(stateWhenEnvOff).toEqual({
      enabled: false,
      reasons: ["settings_row_missing", "env_sending_disabled"]
    })
  })

  it("fails closed when reading nl_settings throws a database error", async () => {
    const errorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined)
    dbMocks.selectLimit.mockRejectedValueOnce(new Error("connection refused"))

    const stateWhenEnvOn = await getSendingState({
      env: { NEWSLETTER_SENDING_ENABLED: "true" }
    })
    expect(stateWhenEnvOn).toEqual({
      enabled: false,
      reasons: ["settings_read_error"]
    })
    expect(errorSpy).toHaveBeenCalledTimes(1)

    dbMocks.selectLimit.mockRejectedValueOnce(new Error("timeout"))
    const stateWhenEnvOff = await getSendingState({ env: {} })
    expect(stateWhenEnvOff).toEqual({
      enabled: false,
      reasons: ["settings_read_error", "env_sending_disabled"]
    })
  })
})

describe("readNewsletterSettings and helpers", () => {
  it("returns the settings row or null when absent", async () => {
    const row = buildSettingsRow()
    dbMocks.selectLimit.mockResolvedValueOnce([row])
    await expect(readNewsletterSettings()).resolves.toEqual(row)

    dbMocks.selectLimit.mockResolvedValueOnce([])
    await expect(readNewsletterSettings()).resolves.toBeNull()
  })

  it("recognizes placeholder vs real postal addresses", () => {
    expect(isPlaceholderPostalAddress(POSTAL_ADDRESS_PLACEHOLDER)).toBe(true)
    expect(isPlaceholderPostalAddress(null)).toBe(true)
    expect(isPlaceholderPostalAddress("")).toBe(true)
    expect(
      isPlaceholderPostalAddress(
        "123 High Street, London, EC1A 1BB, United Kingdom"
      )
    ).toBe(false)
  })

  it("evaluates sending state purely without touching the DB", () => {
    const state = evaluateSendingState(buildSettingsRow(), {
      NEWSLETTER_SENDING_ENABLED: "true"
    })
    expect(state).toEqual({ enabled: true, reasons: [] })
    expect(dbMocks.select).not.toHaveBeenCalled()
  })
})

describe("isTransactionalAllowed separation from bulk kill switch", () => {
  it("is true only when NEWSLETTER_SIGNUP_ENABLED is strictly 'true'", () => {
    expect(
      isNewsletterSignupEnabled({ NEWSLETTER_SIGNUP_ENABLED: "true" })
    ).toBe(true)
    expect(isTransactionalAllowed({ NEWSLETTER_SIGNUP_ENABLED: "true" })).toBe(
      true
    )

    for (const rawValue of [
      undefined,
      "",
      "false",
      "TRUE",
      "True",
      "1",
      " true "
    ]) {
      const env: Record<string, string | undefined> =
        rawValue === undefined ? {} : { NEWSLETTER_SIGNUP_ENABLED: rawValue }
      expect(isNewsletterSignupEnabled(env)).toBe(false)
      expect(isTransactionalAllowed(env)).toBe(false)
    }
  })

  it("allows transactional confirmation mail even while the bulk sending kill switch is off", async () => {
    const env: Record<string, string | undefined> = {
      NEWSLETTER_SIGNUP_ENABLED: "true",
      NEWSLETTER_SENDING_ENABLED: "false"
    }
    dbMocks.selectLimit.mockResolvedValueOnce([
      buildSettingsRow({
        sendingEnabled: false,
        postalAddress: POSTAL_ADDRESS_PLACEHOLDER
      })
    ])

    const sendingState = await getSendingState({ env })
    expect(sendingState.enabled).toBe(false)
    expect(isTransactionalAllowed(env)).toBe(true)
  })

  it("defaults to reading process.env with safe off defaults when env flags are unset", async () => {
    const prevSending = process.env.NEWSLETTER_SENDING_ENABLED
    const prevSignup = process.env.NEWSLETTER_SIGNUP_ENABLED
    delete process.env.NEWSLETTER_SENDING_ENABLED
    delete process.env.NEWSLETTER_SIGNUP_ENABLED
    try {
      dbMocks.selectLimit.mockResolvedValueOnce([buildSettingsRow()])
      const state = await getSendingState()
      expect(state).toEqual({
        enabled: false,
        reasons: ["env_sending_disabled"]
      })
      expect(isTransactionalAllowed()).toBe(false)
    } finally {
      if (prevSending === undefined) {
        delete process.env.NEWSLETTER_SENDING_ENABLED
      } else {
        process.env.NEWSLETTER_SENDING_ENABLED = prevSending
      }
      if (prevSignup === undefined) {
        delete process.env.NEWSLETTER_SIGNUP_ENABLED
      } else {
        process.env.NEWSLETTER_SIGNUP_ENABLED = prevSignup
      }
    }
  })
})
