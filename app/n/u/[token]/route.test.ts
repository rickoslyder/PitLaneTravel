import { beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

vi.mock("server-only", () => ({}))

const mockState = vi.hoisted(() => {
  const subscribers = new Map<
    string,
    {
      id: string
      email: string
      status:
        | "pending"
        | "active"
        | "unsubscribed"
        | "bounced"
        | "complained"
        | "suppressed"
      unsubscribedAt: Date | null
      updatedAt: Date
    }
  >()
  const tokens: Array<{
    id: string
    subscriberId: string
    purpose: "confirm" | "preferences" | "unsubscribe"
    tokenHash: string
    expiresAt: Date | null
    usedAt: Date | null
    createdAt: Date
    updatedAt: Date
  }> = []
  const consents: Array<Record<string, unknown>> = []
  let failTransaction = false

  const reset = () => {
    subscribers.clear()
    tokens.length = 0
    consents.length = 0
    failTransaction = false
  }

  return {
    subscribers,
    tokens,
    consents,
    get failTransaction() {
      return failTransaction
    },
    set failTransaction(value: boolean) {
      failTransaction = value
    },
    reset
  }
})

vi.mock("@/db/db", () => {
  function extractParamValues(node: unknown): unknown[] {
    if (!node || typeof node !== "object") return []
    if ("encoder" in node && "value" in node) {
      const val = (node as { value: unknown }).value
      return Array.isArray(val) ? val : [val]
    }
    if (
      "queryChunks" in node &&
      Array.isArray((node as { queryChunks: unknown[] }).queryChunks)
    ) {
      return (node as { queryChunks: unknown[] }).queryChunks.flatMap(chunk =>
        extractParamValues(chunk)
      )
    }
    return []
  }

  const select = vi.fn(() => ({
    from: vi.fn((table: unknown) => ({
      where: vi.fn((condition: unknown) => ({
        limit: vi.fn(async () => {
          const params = extractParamValues(condition)
          const tableName =
            typeof table === "object" && table !== null
              ? JSON.stringify(Object.keys(table))
              : ""
          if (tableName.includes("tokenHash")) {
            const hash = params.find(p => typeof p === "string")
            const match = mockState.tokens.find(row => row.tokenHash === hash)
            return match ? [match] : []
          }
          const subId = params.find(p => typeof p === "string")
          const sub = subId ? mockState.subscribers.get(subId) : undefined
          return sub ? [sub] : []
        })
      }))
    }))
  }))

  const tx = {
    select,
    update: vi.fn(() => ({
      set: vi.fn(
        (values: {
          status?: "unsubscribed"
          unsubscribedAt?: Date
          updatedAt?: Date
        }) => ({
          where: vi.fn((condition: unknown) => ({
            returning: vi.fn(async () => {
              const params = extractParamValues(condition)
              const subId = params.find(
                p => typeof p === "string" && mockState.subscribers.has(p)
              ) as string | undefined
              if (!subId) return []
              const sub = mockState.subscribers.get(subId)
              if (!sub) return []

              if (values.status === "unsubscribed") {
                if (sub.status !== "pending" && sub.status !== "active") {
                  return []
                }
                sub.status = "unsubscribed"
                sub.unsubscribedAt = values.unsubscribedAt ?? new Date()
                sub.updatedAt = values.updatedAt ?? new Date()
                return [{ id: sub.id }]
              }

              if (sub.unsubscribedAt !== null) {
                return []
              }
              sub.unsubscribedAt = values.unsubscribedAt ?? new Date()
              sub.updatedAt = values.updatedAt ?? new Date()
              return [{ id: sub.id }]
            })
          }))
        })
      )
    })),
    insert: vi.fn(() => ({
      values: vi.fn(async (row: Record<string, unknown>) => {
        mockState.consents.push(row)
      })
    }))
  }

  return {
    db: {
      select,
      transaction: vi.fn(async <T>(fn: (arg: typeof tx) => Promise<T>) => {
        if (mockState.failTransaction) {
          throw new Error("database unavailable")
        }
        return fn(tx)
      })
    }
  }
})

import { hashToken } from "@/lib/newsletter/tokens"
import { GET, POST } from "./route"

const SUBSCRIBER_ID = "11111111-1111-4111-8111-111111111111"
const RAW_TOKEN = "valid-one-click-unsubscribe-token-value-123456"

function seedSubscriberAndToken(
  rawToken = RAW_TOKEN,
  status: "active" | "pending" | "unsubscribed" = "active"
) {
  const now = new Date("2027-03-13T15:00:00.000Z")
  mockState.subscribers.set(SUBSCRIBER_ID, {
    id: SUBSCRIBER_ID,
    email: "fan@example.test",
    status,
    unsubscribedAt: status === "unsubscribed" ? now : null,
    updatedAt: now
  })
  mockState.tokens.push({
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    subscriberId: SUBSCRIBER_ID,
    purpose: "unsubscribe",
    tokenHash: hashToken(rawToken),
    expiresAt: null,
    usedAt: null,
    createdAt: now,
    updatedAt: now
  })
}

beforeEach(() => {
  vi.restoreAllMocks()
  mockState.reset()
  delete process.env.NEWSLETTER_SIGNUP_ENABLED
})

describe("POST /n/u/[token] (RFC 8058 one-click unsubscribe)", () => {
  it("returns 200 with an empty body and unsubscribes immediately even when signup flag is off", async () => {
    seedSubscriberAndToken()

    const request = new NextRequest(
      `https://www.pitlanetravel.com/n/u/${RAW_TOKEN}`,
      {
        method: "POST",
        headers: {
          "content-type": "application/x-www-form-urlencoded",
          "x-forwarded-for": "203.0.113.19, 10.0.0.1",
          "user-agent": "RFC8058-MailClient/1.0"
        },
        body: "List-Unsubscribe=One-Click"
      }
    )

    const response = await POST(request, {
      params: Promise.resolve({ token: RAW_TOKEN })
    })

    expect(response.status).toBe(200)
    expect(await response.text()).toBe("")
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow")
    expect(response.headers.get("cache-control")).toBe("no-store")
    expect(response.headers.get("referrer-policy")).toBe("no-referrer")

    const subscriber = mockState.subscribers.get(SUBSCRIBER_ID)
    expect(subscriber?.status).toBe("unsubscribed")
    expect(subscriber?.unsubscribedAt).toBeInstanceOf(Date)
    expect(mockState.consents).toHaveLength(1)
    expect(mockState.consents[0]).toMatchObject({
      subscriberId: SUBSCRIBER_ID,
      event: "unsubscribe",
      sourceUrl: "/n/u/[token]",
      userAgent: "RFC8058-MailClient/1.0"
    })
    expect(JSON.stringify(mockState.consents[0])).not.toContain(RAW_TOKEN)
    expect(JSON.stringify(mockState.consents[0])).not.toContain("203.0.113.19")
  })

  it("accepts charset parameters, additional form fields, and multipart/form-data", async () => {
    seedSubscriberAndToken("token-charset")
    const formUrlEncodedWithCharset = new NextRequest(
      "https://www.pitlanetravel.com/n/u/token-charset",
      {
        method: "POST",
        headers: {
          "content-type": "application/x-www-form-urlencoded; charset=utf-8"
        },
        body: "List-Unsubscribe=One-Click&extra=1"
      }
    )
    const res1 = await POST(formUrlEncodedWithCharset, {
      params: Promise.resolve({ token: "token-charset" })
    })
    expect(res1.status).toBe(200)
    expect(mockState.subscribers.get(SUBSCRIBER_ID)?.status).toBe(
      "unsubscribed"
    )

    mockState.reset()
    seedSubscriberAndToken("token-multipart")
    const formData = new FormData()
    formData.set("List-Unsubscribe", "One-Click")
    const multipartReq = new NextRequest(
      "https://www.pitlanetravel.com/n/u/token-multipart",
      {
        method: "POST",
        body: formData
      }
    )
    const res2 = await POST(multipartReq, {
      params: Promise.resolve({ token: "token-multipart" })
    })
    expect(res2.status).toBe(200)
    expect(await res2.text()).toBe("")
    expect(mockState.subscribers.get(SUBSCRIBER_ID)?.status).toBe(
      "unsubscribed"
    )
  })

  it("returns the exact same 200 empty response for an unknown token with no side effects", async () => {
    seedSubscriberAndToken()

    const request = new NextRequest(
      "https://www.pitlanetravel.com/n/u/unknown-token-value",
      {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: "List-Unsubscribe=One-Click"
      }
    )

    const response = await POST(request, {
      params: Promise.resolve({ token: "unknown-token-value" })
    })

    expect(response.status).toBe(200)
    expect(await response.text()).toBe("")
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow")
    expect(mockState.subscribers.get(SUBSCRIBER_ID)?.status).toBe("active")
    expect(mockState.subscribers.get(SUBSCRIBER_ID)?.unsubscribedAt).toBeNull()
    expect(mockState.consents).toHaveLength(0)
  })

  it("is idempotent on repeated POST requests", async () => {
    seedSubscriberAndToken()

    const buildReq = () =>
      new NextRequest(`https://www.pitlanetravel.com/n/u/${RAW_TOKEN}`, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: "List-Unsubscribe=One-Click"
      })

    const first = await POST(buildReq(), {
      params: Promise.resolve({ token: RAW_TOKEN })
    })
    const stampedAt = mockState.subscribers.get(SUBSCRIBER_ID)?.unsubscribedAt

    const second = await POST(buildReq(), {
      params: Promise.resolve({ token: RAW_TOKEN })
    })

    expect(first.status).toBe(200)
    expect(second.status).toBe(200)
    expect(await second.text()).toBe("")
    expect(mockState.subscribers.get(SUBSCRIBER_ID)?.unsubscribedAt).toEqual(
      stampedAt
    )
    expect(mockState.consents).toHaveLength(1)
  })

  it("rejects POST requests missing the RFC 8058 One-Click payload without mutating state", async () => {
    seedSubscriberAndToken()

    for (const body of [
      "",
      "List-Unsubscribe=No",
      "foo=bar",
      "a".repeat(5000)
    ]) {
      const request = new NextRequest(
        `https://www.pitlanetravel.com/n/u/${RAW_TOKEN}`,
        {
          method: "POST",
          headers: { "content-type": "application/x-www-form-urlencoded" },
          body
        }
      )
      const response = await POST(request, {
        params: Promise.resolve({ token: RAW_TOKEN })
      })
      expect(response.status).toBe(400)
      expect(await response.text()).toBe("")
      expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow")
    }

    expect(mockState.subscribers.get(SUBSCRIBER_ID)?.status).toBe("active")
    expect(mockState.consents).toHaveLength(0)
  })

  it("returns 500 without leaking token when database fails", async () => {
    seedSubscriberAndToken()
    mockState.failTransaction = true
    const errorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined)

    const request = new NextRequest(
      `https://www.pitlanetravel.com/n/u/${RAW_TOKEN}`,
      {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: "List-Unsubscribe=One-Click"
      }
    )

    const response = await POST(request, {
      params: Promise.resolve({ token: RAW_TOKEN })
    })

    expect(response.status).toBe(500)
    expect(await response.text()).toBe("")
    expect(errorSpy).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(errorSpy.mock.calls)).not.toContain(RAW_TOKEN)
  })
})

describe("GET /n/u/[token]", () => {
  it("never unsubscribes and redirects to /n/unsubscribe/[token]", async () => {
    seedSubscriberAndToken()

    const request = new NextRequest(
      `https://www.pitlanetravel.com/n/u/${RAW_TOKEN}`,
      { method: "GET" }
    )
    const response = await GET(request, {
      params: Promise.resolve({ token: RAW_TOKEN })
    })

    expect(response.status).toBe(302)
    expect(response.headers.get("location")).toBe(
      `https://www.pitlanetravel.com/n/unsubscribe/${RAW_TOKEN}`
    )
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow")
    expect(response.headers.get("cache-control")).toBe("no-store")
    expect(mockState.subscribers.get(SUBSCRIBER_ID)?.status).toBe("active")
    expect(mockState.subscribers.get(SUBSCRIBER_ID)?.unsubscribedAt).toBeNull()
    expect(mockState.consents).toHaveLength(0)
  })

  it("encodes unexpected token characters so redirects stay on /n/unsubscribe/[token]", async () => {
    const request = new NextRequest("https://www.pitlanetravel.com/n/u/test", {
      method: "GET"
    })
    const response = await GET(request, {
      params: Promise.resolve({ token: "../../evil.example" })
    })

    expect(response.status).toBe(302)
    const location = response.headers.get("location")
    expect(location).toBe(
      "https://www.pitlanetravel.com/n/unsubscribe/..%2F..%2Fevil.example"
    )
    expect(new URL(location!).origin).toBe("https://www.pitlanetravel.com")
  })
})
