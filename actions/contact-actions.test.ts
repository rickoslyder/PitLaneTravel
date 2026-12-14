import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { ContactFormData } from "./contact-actions"

vi.mock("server-only", () => ({}))

const PII_NAME = "Ada Lovelace"
const PII_EMAIL = "ada.lovelace@example.com"
const PII_MESSAGE =
  "Please help me change my hospitality booking for the British Grand Prix."
const PII_IP = "203.0.113.50"
const PII_USER_AGENT = "SecretAgent/9.9"
const PII_MARKERS = [PII_NAME, PII_EMAIL, PII_MESSAGE, PII_IP, PII_USER_AGENT]

const validForm: ContactFormData = {
  name: PII_NAME,
  email: PII_EMAIL,
  contactReason: "tickets",
  message: PII_MESSAGE
}

function serializeCalls(spy: ReturnType<typeof vi.spyOn>): string {
  return spy.mock.calls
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

function allLogText(
  log: ReturnType<typeof vi.spyOn>,
  error: ReturnType<typeof vi.spyOn>,
  warn: ReturnType<typeof vi.spyOn>,
  info: ReturnType<typeof vi.spyOn>,
  debug: ReturnType<typeof vi.spyOn>
): string {
  return [log, error, warn, info, debug].map(serializeCalls).join("\n")
}

function assertNoPii(...spies: ReturnType<typeof vi.spyOn>[]): void {
  const text = spies.map(serializeCalls).join("\n")
  for (const marker of PII_MARKERS) {
    expect(text, `logs must not contain ${marker}`).not.toContain(marker)
  }
  expect(text.toLowerCase()).not.toContain("user-agent")
  expect(text).not.toMatch(/x-forwarded-for/i)
}

describe("submitContactFormAction logging", () => {
  const send = vi.fn()
  const check = vi.fn()
  let log: ReturnType<typeof vi.spyOn>
  let error: ReturnType<typeof vi.spyOn>
  let warn: ReturnType<typeof vi.spyOn>
  let info: ReturnType<typeof vi.spyOn>
  let debug: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.resetModules()
    vi.restoreAllMocks()
    send.mockReset()
    check.mockReset()
    check.mockResolvedValue(undefined)
    send.mockResolvedValue({ data: { id: "email_test" }, error: null })

    log = vi.spyOn(console, "log").mockImplementation(() => {})
    error = vi.spyOn(console, "error").mockImplementation(() => {})
    warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    info = vi.spyOn(console, "info").mockImplementation(() => {})
    debug = vi.spyOn(console, "debug").mockImplementation(() => {})

    vi.doMock("@/lib/resend", () => ({
      resend: { emails: { send } }
    }))
    vi.doMock("@/lib/rate-limit", () => ({
      default: () => ({ check })
    }))
    vi.doMock("next/headers", () => ({
      headers: vi.fn().mockResolvedValue({
        get: (name: string) => {
          if (name.toLowerCase() === "x-forwarded-for") {
            return `${PII_IP}, 10.0.0.1`
          }
          if (name.toLowerCase() === "user-agent") {
            return PII_USER_AGENT
          }
          return null
        }
      })
    }))
    vi.doMock("@clerk/nextjs/server", () => ({
      auth: vi.fn().mockResolvedValue({ userId: "user_test" }),
      clerkClient: vi.fn()
    }))
    vi.doMock("@/db/db", () => ({
      db: {
        insert: vi.fn(() => ({
          values: vi.fn(() => ({
            onConflictDoNothing: vi.fn().mockResolvedValue(undefined)
          }))
        }))
      }
    }))
    vi.doMock("@/emails/contact-form-email", () => ({
      default: () => null
    }))
    vi.doMock("@/emails/confirmation-email", () => ({
      default: () => null
    }))
  })

  afterEach(() => {
    log.mockRestore()
    error.mockRestore()
    warn.mockRestore()
    info.mockRestore()
    debug.mockRestore()
    vi.doUnmock("@/lib/resend")
    vi.doUnmock("@/lib/rate-limit")
    vi.doUnmock("next/headers")
    vi.doUnmock("@clerk/nextjs/server")
    vi.doUnmock("@/db/db")
    vi.doUnmock("@/emails/contact-form-email")
    vi.doUnmock("@/emails/confirmation-email")
  })

  async function loadAction() {
    const mod = await import("./contact-actions")
    return mod.submitContactFormAction
  }

  it("logs only ok and a request id on success, never form or request PII", async () => {
    const submit = await loadAction()
    const result = await submit(validForm)

    expect(result.isSuccess).toBe(true)
    expect(log).toHaveBeenCalledWith("contact_form", {
      status: "ok",
      requestId: expect.stringMatching(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      )
    })
    expect(log).toHaveBeenCalledTimes(1)
    expect(error).not.toHaveBeenCalled()
    assertNoPii(log, error, warn, info, debug)
  })

  it("does not log the client IP when rate limited", async () => {
    check.mockRejectedValue(new Error("Rate limit exceeded"))
    const submit = await loadAction()
    const result = await submit(validForm)

    expect(result.isSuccess).toBe(false)
    expect(log).toHaveBeenCalledWith("contact_form", {
      status: "rate_limited",
      requestId: expect.any(String)
    })
    assertNoPii(log, error, warn, info, debug)
  })

  it("does not log submitted fields on a validation error", async () => {
    const submit = await loadAction()
    const result = await submit({
      ...validForm,
      email: "not-an-email",
      name: PII_NAME,
      message: PII_MESSAGE
    })

    expect(result.isSuccess).toBe(false)
    expect(log).toHaveBeenCalledWith("contact_form", {
      status: "validation_error",
      requestId: expect.any(String)
    })
    expect(error).not.toHaveBeenCalled()
    assertNoPii(log, error, warn, info, debug)
  })

  it("does not log the message body when the spam check fails", async () => {
    const submit = await loadAction()
    const result = await submit({
      ...validForm,
      message: `${PII_MESSAGE} See https://example.com for details.`
    })

    expect(result.isSuccess).toBe(false)
    expect(result.message).toMatch(/links/i)
    expect(log).toHaveBeenCalledWith("contact_form", {
      status: "spam",
      requestId: expect.any(String)
    })
    assertNoPii(log, error, warn, info, debug)
  })

  it("does not log Resend errors or payload when sending fails", async () => {
    send.mockRejectedValue(
      new Error(`Resend failed for ${PII_EMAIL}: ${PII_MESSAGE}`)
    )
    const submit = await loadAction()
    const result = await submit(validForm)

    expect(result.isSuccess).toBe(false)
    expect(log).toHaveBeenCalledWith("contact_form", {
      status: "email_error",
      requestId: expect.any(String)
    })
    expect(error).not.toHaveBeenCalled()
    assertNoPii(log, error, warn, info, debug)
    const text = allLogText(log, error, warn, info, debug)
    expect(text).not.toContain("Resend failed")
  })

  it("does not log Resend result objects when the provider returns an error", async () => {
    send.mockResolvedValue({
      data: null,
      error: {
        message: `Could not deliver to ${PII_EMAIL}`,
        name: "application_error"
      }
    })
    const submit = await loadAction()
    const result = await submit(validForm)

    expect(result.isSuccess).toBe(false)
    expect(log).toHaveBeenCalledWith("contact_form", {
      status: "email_error",
      requestId: expect.any(String)
    })
    assertNoPii(log, error, warn, info, debug)
  })
})
