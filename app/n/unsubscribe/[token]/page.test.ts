import { readFileSync } from "node:fs"
import path from "node:path"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const headersMock = vi.hoisted(() => vi.fn())
vi.mock("next/headers", () => ({
  headers: headersMock
}))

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
  let selectCalls = 0
  let transactionCalls = 0

  const reset = () => {
    subscribers.clear()
    tokens.length = 0
    consents.length = 0
    failTransaction = false
    selectCalls = 0
    transactionCalls = 0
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
    get selectCalls() {
      return selectCalls
    },
    incSelectCalls() {
      selectCalls += 1
    },
    get transactionCalls() {
      return transactionCalls
    },
    incTransactionCalls() {
      transactionCalls += 1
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
          mockState.incSelectCalls()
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
        mockState.incTransactionCalls()
        if (mockState.failTransaction) {
          throw new Error("database unavailable")
        }
        return fn(tx)
      })
    }
  }
})

import { hashToken } from "@/lib/newsletter/tokens"
import { leaksInText } from "@/lib/public-content-hygiene"
import { SITEMAP_STATIC_PATHS } from "@/lib/sitemap-routes"
import { UnsubscribeConfirmCard } from "./_components/unsubscribe-confirm-card"
import { confirmUnsubscribeAction } from "./actions"
import UnsubscribePage, { dynamic, metadata } from "./page"

const SUBSCRIBER_ID = "11111111-1111-4111-8111-111111111111"
const RAW_TOKEN = "web-unsubscribe-raw-token-value-for-tests-123"

function seedSubscriberAndToken(rawToken = RAW_TOKEN) {
  const now = new Date("2027-03-13T15:00:00.000Z")
  mockState.subscribers.set(SUBSCRIBER_ID, {
    id: SUBSCRIBER_ID,
    email: "subscriber@example.test",
    status: "active",
    unsubscribedAt: null,
    updatedAt: now
  })
  mockState.tokens.push({
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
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
  headersMock.mockReset()
  headersMock.mockResolvedValue(
    new Headers({
      "x-forwarded-for": "203.0.113.88",
      "user-agent": "TestBrowser/1.0"
    })
  )
})

describe("unsubscribe page metadata and sitemap exclusion", () => {
  it("sets noindex, nofollow, no canonical, no-referrer, and force-dynamic", () => {
    expect(dynamic).toBe("force-dynamic")
    expect(metadata.title).toBe("Unsubscribe | PitLane Travel")
    expect(metadata.robots).toEqual({ index: false, follow: false })
    expect(metadata.alternates).toEqual({ canonical: null })
    expect(metadata.referrer).toBe("no-referrer")
  })

  it("keeps unsubscribe routes out of the sitemap", () => {
    for (const staticPath of SITEMAP_STATIC_PATHS) {
      expect(staticPath.startsWith("/n/")).toBe(false)
      expect(staticPath).not.toContain("unsubscribe")
    }
    const sitemapSource = readFileSync(
      path.join(process.cwd(), "app/sitemap.ts"),
      "utf8"
    )
    expect(sitemapSource).not.toContain("/n/unsubscribe")
    expect(sitemapSource).not.toContain("/n/u/")
  })
})

describe("GET /n/unsubscribe/[token] page render", () => {
  it("renders a confirmation button without unsubscribing or touching the database", async () => {
    seedSubscriberAndToken()

    const element = await UnsubscribePage({
      params: Promise.resolve({ token: RAW_TOKEN })
    })
    const html = renderToStaticMarkup(element)

    expect(html).toContain("Unsubscribe from race updates")
    expect(html).toContain("Confirm unsubscribe")
    expect(html).toContain("PitLane Travel")
    expect(html).not.toContain(RAW_TOKEN)
    expect(html.toLowerCase()).not.toContain("monthly")
    expect(html).not.toContain("/updates")
    expect(html).not.toContain("/newsletter/issues")
    expect(leaksInText("app/n/unsubscribe/[token]/page.tsx", html)).toEqual([])

    expect(mockState.selectCalls).toBe(0)
    expect(mockState.transactionCalls).toBe(0)
    expect(mockState.subscribers.get(SUBSCRIBER_ID)?.status).toBe("active")
    expect(mockState.consents).toHaveLength(0)
  })

  it("renders the confirmed view with a resubscribe note and gates /newsletter links behind signupEnabled", () => {
    const htmlWhenFlagOff = renderToStaticMarkup(
      React.createElement(UnsubscribeConfirmCard, {
        token: RAW_TOKEN,
        signupEnabled: false,
        initialStatus: "confirmed"
      })
    )
    expect(htmlWhenFlagOff).toContain("You&#x27;re unsubscribed")
    expect(htmlWhenFlagOff).toContain("Changed your mind?")
    expect(htmlWhenFlagOff).toContain("resubscribe")
    expect(htmlWhenFlagOff).not.toContain('href="/newsletter"')
    expect(htmlWhenFlagOff.toLowerCase()).not.toContain("monthly")
    expect(htmlWhenFlagOff).not.toContain("/updates")
    expect(htmlWhenFlagOff).not.toContain("/newsletter/issues")
    expect(htmlWhenFlagOff).not.toContain(RAW_TOKEN)

    const htmlWhenFlagOn = renderToStaticMarkup(
      React.createElement(UnsubscribeConfirmCard, {
        token: RAW_TOKEN,
        signupEnabled: true,
        initialStatus: "confirmed"
      })
    )
    expect(htmlWhenFlagOn).toContain('href="/newsletter"')
    expect(htmlWhenFlagOn).toContain("Changed your mind?")
  })
})

describe("confirmUnsubscribeAction server action", () => {
  it("unsubscribes immediately, writes consent without raw token or IP, and works with signup flag off", async () => {
    seedSubscriberAndToken()

    const result = await confirmUnsubscribeAction(RAW_TOKEN)

    expect(result).toEqual({ status: "confirmed" })
    const subscriber = mockState.subscribers.get(SUBSCRIBER_ID)
    expect(subscriber?.status).toBe("unsubscribed")
    expect(subscriber?.unsubscribedAt).toBeInstanceOf(Date)

    expect(mockState.consents).toHaveLength(1)
    expect(mockState.consents[0]).toMatchObject({
      subscriberId: SUBSCRIBER_ID,
      event: "unsubscribe",
      sourceUrl: "/n/unsubscribe/[token]",
      userAgent: "TestBrowser/1.0"
    })
    expect(JSON.stringify(mockState.consents[0])).not.toContain(RAW_TOKEN)
    expect(JSON.stringify(mockState.consents[0])).not.toContain("203.0.113.88")
  })

  it("returns the exact same generic response for unknown tokens with no side effects", async () => {
    seedSubscriberAndToken()

    const unknownResult = await confirmUnsubscribeAction("unknown-token-123")
    const validResult = await confirmUnsubscribeAction(RAW_TOKEN)

    expect(unknownResult).toEqual({ status: "confirmed" })
    expect(unknownResult).toEqual(validResult)
    expect(mockState.consents).toHaveLength(1)
  })

  it("is idempotent across repeat submissions", async () => {
    seedSubscriberAndToken()

    const first = await confirmUnsubscribeAction(RAW_TOKEN)
    const stampedAt = mockState.subscribers.get(SUBSCRIBER_ID)?.unsubscribedAt

    const second = await confirmUnsubscribeAction(RAW_TOKEN)

    expect(first).toEqual({ status: "confirmed" })
    expect(second).toEqual({ status: "confirmed" })
    expect(mockState.subscribers.get(SUBSCRIBER_ID)?.unsubscribedAt).toEqual(
      stampedAt
    )
    expect(mockState.consents).toHaveLength(1)
  })

  it("returns a generic error message without logging the raw token if DB fails", async () => {
    seedSubscriberAndToken()
    mockState.failTransaction = true
    const errorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined)

    const result = await confirmUnsubscribeAction(RAW_TOKEN)

    expect(result.status).toBe("error")
    if (result.status === "error") {
      expect(result.message).not.toContain(RAW_TOKEN)
      expect(result.message).not.toContain("database")
    }
    expect(errorSpy).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(errorSpy.mock.calls)).not.toContain(RAW_TOKEN)
  })
})
