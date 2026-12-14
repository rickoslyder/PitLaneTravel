import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const {
  headersMock,
  getAuthedUserIdMock,
  executeNewsletterSignupMock,
  executeNewsletterConfirmationMock
} = vi.hoisted(() => ({
  headersMock: vi.fn(),
  getAuthedUserIdMock: vi.fn(),
  executeNewsletterSignupMock: vi.fn(),
  executeNewsletterConfirmationMock: vi.fn()
}))

vi.mock("next/headers", () => ({
  headers: headersMock
}))

vi.mock("@/lib/auth", () => ({
  getAuthedUserId: getAuthedUserIdMock
}))

vi.mock("@/lib/newsletter/signup", async importOriginal => {
  const actual =
    await importOriginal<typeof import("@/lib/newsletter/signup")>()
  return {
    ...actual,
    executeNewsletterSignup: executeNewsletterSignupMock
  }
})

vi.mock("@/lib/newsletter/confirm", async importOriginal => {
  const actual =
    await importOriginal<typeof import("@/lib/newsletter/confirm")>()
  return {
    ...actual,
    executeNewsletterConfirmation: executeNewsletterConfirmationMock
  }
})

import {
  NEWSLETTER_HONEYPOT_FIELD,
  NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
  NEWSLETTER_SIGNUP_DISABLED_RESPONSE
} from "@/lib/newsletter/signup"
import {
  confirmNewsletterSubscription,
  subscribeToNewsletter
} from "./newsletter-actions"

const ORIGINAL_FLAG = process.env.NEWSLETTER_SIGNUP_ENABLED

function buildHeaders(values: Record<string, string | null> = {}) {
  const normalized = new Map<string, string | null>()
  for (const [key, val] of Object.entries(values)) {
    normalized.set(key.toLowerCase(), val)
  }
  return {
    get(name: string) {
      return normalized.get(name.toLowerCase()) ?? null
    }
  }
}

beforeEach(() => {
  delete process.env.NEWSLETTER_SIGNUP_ENABLED
  headersMock.mockReset()
  getAuthedUserIdMock.mockReset()
  executeNewsletterSignupMock.mockReset()
  executeNewsletterConfirmationMock.mockReset()
})

afterEach(() => {
  if (ORIGINAL_FLAG === undefined) {
    delete process.env.NEWSLETTER_SIGNUP_ENABLED
  } else {
    process.env.NEWSLETTER_SIGNUP_ENABLED = ORIGINAL_FLAG
  }
})

describe("subscribeToNewsletter server action", () => {
  it("returns the exact disabled response and touches nothing when NEWSLETTER_SIGNUP_ENABLED is off", async () => {
    const formData = new FormData()
    formData.set("email", "reader@example.test")
    formData.set("consent", "on")

    const result = await subscribeToNewsletter(null, formData)

    expect(result).toEqual(NEWSLETTER_SIGNUP_DISABLED_RESPONSE)
    expect(headersMock).not.toHaveBeenCalled()
    expect(getAuthedUserIdMock).not.toHaveBeenCalled()
    expect(executeNewsletterSignupMock).not.toHaveBeenCalled()
  })

  it("parses FormData and forwards request headers and optional userId when enabled", async () => {
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"
    headersMock.mockResolvedValue(
      buildHeaders({
        "x-forwarded-for": "203.0.113.77, 10.0.0.1",
        "user-agent": "PitLaneTestBrowser/1.0",
        referer: "https://www.pitlanetravel.com/circuits/silverstone-circuit",
        "x-vercel-ip-country": "GB"
      })
    )
    getAuthedUserIdMock.mockResolvedValue("user_abc")
    executeNewsletterSignupMock.mockImplementation(async (_input, opts) => {
      const resolvedUser = await opts?.resolveUserId?.()
      expect(resolvedUser).toBe("user_abc")
      return {
        success: true,
        message: NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
        validating: false
      }
    })

    const formData = new FormData()
    formData.set("email", "fan@example.test")
    formData.append("topicKeys", "series:f1")
    formData.append("topicKeys", "circuit:silverstone-circuit")
    formData.set("frequencyWeekly", "true")
    formData.set("frequencyInstant", "false")
    formData.set("consent", "on")
    formData.set("sourceUrl", "/circuits/silverstone-circuit")

    const result = await subscribeToNewsletter(null, formData)

    expect(result).toEqual({
      success: true,
      message: NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
      validating: false
    })
    expect(executeNewsletterSignupMock).toHaveBeenCalledTimes(1)
    const [parsedInput, options] = executeNewsletterSignupMock.mock.calls[0]
    expect(parsedInput).toEqual({
      email: "fan@example.test",
      topicKeys: ["series:f1", "circuit:silverstone-circuit"],
      frequencyInstant: false,
      frequencyWeekly: true,
      frequencyMonthly: undefined,
      consent: true,
      sourceUrl: "/circuits/silverstone-circuit",
      honeypot: null
    })
    expect(options).toMatchObject({
      ip: "203.0.113.77",
      userAgent: "PitLaneTestBrowser/1.0",
      referer: "https://www.pitlanetravel.com/circuits/silverstone-circuit",
      countryHint: "GB"
    })
  })

  it("falls back to x-real-ip and tolerates auth lookup failures cleanly", async () => {
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"
    headersMock.mockResolvedValue(
      buildHeaders({
        "x-real-ip": "198.51.100.9"
      })
    )
    getAuthedUserIdMock.mockRejectedValue(new Error("Clerk unavailable"))
    executeNewsletterSignupMock.mockImplementation(async (_input, opts) => {
      const resolvedUser = await opts?.resolveUserId?.()
      expect(resolvedUser).toBeNull()
      return {
        success: true,
        message: NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
        validating: false
      }
    })

    const formData = new FormData()
    formData.set("email", "fan@example.test")
    formData.set("consent", "true")

    const result = await subscribeToNewsletter(null, formData)

    expect(result.success).toBe(true)
    expect(executeNewsletterSignupMock.mock.calls[0][1]).toMatchObject({
      ip: "198.51.100.9"
    })
  })

  it("short-circuits honeypot submissions without calling headers() or auth", async () => {
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"
    executeNewsletterSignupMock.mockResolvedValue({
      success: true,
      message: NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
      validating: false
    })

    const formData = new FormData()
    formData.set("email", "bot@example.test")
    formData.set(NEWSLETTER_HONEYPOT_FIELD, "https://spam.example.com")

    const result = await subscribeToNewsletter(null, formData)

    expect(result).toEqual({
      success: true,
      message: NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
      validating: false
    })
    expect(headersMock).not.toHaveBeenCalled()
    expect(getAuthedUserIdMock).not.toHaveBeenCalled()
    expect(executeNewsletterSignupMock).toHaveBeenCalledTimes(1)
  })

  it("rejects non-FormData payloads cleanly when enabled", async () => {
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"

    const result = await subscribeToNewsletter(
      null,
      null as unknown as FormData
    )

    expect(result.success).toBe(false)
    expect(result.validating).toBe(false)
    expect(headersMock).not.toHaveBeenCalled()
    expect(executeNewsletterSignupMock).not.toHaveBeenCalled()
  })
})

describe("confirmNewsletterSubscription server action", () => {
  it("returns disabled and touches nothing when NEWSLETTER_SIGNUP_ENABLED is off", async () => {
    const result = await confirmNewsletterSubscription("some-confirm-token")

    expect(result).toEqual({ status: "disabled" })
    expect(headersMock).not.toHaveBeenCalled()
    expect(executeNewsletterConfirmationMock).not.toHaveBeenCalled()
  })

  it("forwards IP and user agent headers to executeNewsletterConfirmation when enabled", async () => {
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"
    headersMock.mockResolvedValue(
      buildHeaders({
        "x-forwarded-for": "198.51.100.25, 10.0.0.2",
        "user-agent": "PitLaneConfirmBrowser/1.0"
      })
    )
    executeNewsletterConfirmationMock.mockResolvedValue({
      status: "confirmed",
      preferencesUrl: "/n/preferences/prefs-token-123",
      topicLabels: ["Formula 1"],
      frequencyInstant: false,
      frequencyWeekly: true
    })

    const result = await confirmNewsletterSubscription("valid-token-abc")

    expect(result).toEqual({
      status: "confirmed",
      preferencesUrl: "/n/preferences/prefs-token-123",
      topicLabels: ["Formula 1"],
      frequencyInstant: false,
      frequencyWeekly: true
    })
    expect(executeNewsletterConfirmationMock).toHaveBeenCalledWith(
      "valid-token-abc",
      {
        ip: "198.51.100.25",
        userAgent: "PitLaneConfirmBrowser/1.0"
      }
    )
  })

  it("returns unknown for empty or non-string tokens without reading headers", async () => {
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"

    await expect(confirmNewsletterSubscription("")).resolves.toEqual({
      status: "unknown"
    })
    await expect(
      confirmNewsletterSubscription(null as unknown as string)
    ).resolves.toEqual({ status: "unknown" })
    expect(headersMock).not.toHaveBeenCalled()
    expect(executeNewsletterConfirmationMock).not.toHaveBeenCalled()
  })
})
