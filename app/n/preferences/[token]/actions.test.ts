import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => {
  const headersMock = vi.fn()
  const savePreferencesForToken = vi.fn()
  const unsubscribeForPreferencesToken = vi.fn()
  return {
    headersMock,
    savePreferencesForToken,
    unsubscribeForPreferencesToken
  }
})

vi.mock("next/headers", () => ({
  headers: mocks.headersMock
}))

vi.mock("@/lib/newsletter/preferences", () => ({
  savePreferencesForToken: mocks.savePreferencesForToken,
  unsubscribeForPreferencesToken: mocks.unsubscribeForPreferencesToken
}))

import { SIGNUP_DISABLED_MESSAGE } from "@/lib/newsletter/preferences-summary"
import {
  saveNewsletterPreferencesAction,
  unsubscribeFromPreferencesAction
} from "./actions"

const prevSignupFlag = process.env.NEWSLETTER_SIGNUP_ENABLED

beforeEach(() => {
  vi.restoreAllMocks()
  mocks.headersMock.mockReset()
  mocks.savePreferencesForToken.mockReset()
  mocks.unsubscribeForPreferencesToken.mockReset()
  delete process.env.NEWSLETTER_SIGNUP_ENABLED
})

afterEach(() => {
  if (prevSignupFlag === undefined) {
    delete process.env.NEWSLETTER_SIGNUP_ENABLED
  } else {
    process.env.NEWSLETTER_SIGNUP_ENABLED = prevSignupFlag
  }
})

describe("newsletter preferences server actions", () => {
  it("stays inert when NEWSLETTER_SIGNUP_ENABLED is off without reading headers or touching preferences logic", async () => {
    const saveResult = await saveNewsletterPreferencesAction({
      token: "sample-token",
      frequencyInstant: true,
      frequencyWeekly: false,
      topicKeys: ["series:f1"]
    })
    expect(saveResult).toEqual({
      ok: false,
      code: "disabled",
      error: SIGNUP_DISABLED_MESSAGE
    })

    const unsubResult = await unsubscribeFromPreferencesAction("sample-token")
    expect(unsubResult).toEqual({
      ok: false,
      code: "disabled",
      error: SIGNUP_DISABLED_MESSAGE
    })

    expect(mocks.headersMock).not.toHaveBeenCalled()
    expect(mocks.savePreferencesForToken).not.toHaveBeenCalled()
    expect(mocks.unsubscribeForPreferencesToken).not.toHaveBeenCalled()
  })

  it("forwards request metadata and payload when enabled", async () => {
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"
    mocks.headersMock.mockResolvedValueOnce(
      new Headers({
        "x-forwarded-for": "203.0.113.5, 10.0.0.1",
        "user-agent": "PitLaneActionTest/1.0"
      })
    )
    mocks.savePreferencesForToken.mockResolvedValueOnce({
      ok: true,
      frequencyInstant: true,
      frequencyWeekly: false,
      topicKeys: ["series:f1"],
      savedAt: "2027-03-13T15:00:00.000Z"
    })

    const result = await saveNewsletterPreferencesAction({
      token: "valid-token",
      frequencyInstant: true,
      frequencyWeekly: false,
      topicKeys: ["series:f1"],
      allChangeTypes: true
    })

    expect(result).toEqual({
      ok: true,
      frequencyInstant: true,
      frequencyWeekly: false,
      topicKeys: ["series:f1"],
      savedAt: "2027-03-13T15:00:00.000Z"
    })
    expect(mocks.savePreferencesForToken).toHaveBeenCalledWith(
      "valid-token",
      {
        frequencyInstant: true,
        frequencyWeekly: false,
        topicKeys: ["series:f1"],
        allChangeTypes: true
      },
      {
        ip: "203.0.113.5",
        userAgent: "PitLaneActionTest/1.0"
      }
    )
  })

  it("catches unexpected errors without logging the raw token", async () => {
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"
    const errorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined)
    mocks.headersMock.mockResolvedValueOnce(new Headers())
    mocks.savePreferencesForToken.mockRejectedValueOnce(new Error("db down"))

    const secretToken = "super-secret-raw-token-value-12345"
    const result = await saveNewsletterPreferencesAction({
      token: secretToken,
      frequencyInstant: false,
      frequencyWeekly: true,
      topicKeys: []
    })

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.code).toBe("error")
      expect(result.error).not.toContain(secretToken)
    }
    expect(errorSpy).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(errorSpy.mock.calls)).not.toContain(secretToken)
  })
})
