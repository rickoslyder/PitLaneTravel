import { beforeEach, describe, expect, it, vi } from "vitest"
import { createFakeAuth, type FakeAuth } from "@/tests/support/fake-auth"
import { FLIGHT_SEARCH_LIMIT_PER_MINUTE } from "@/lib/flight-route-guards"

vi.mock("server-only", () => ({}))

const supplier = {
  suggestions: { list: vi.fn() },
  seatMaps: { get: vi.fn() },
  offerRequests: { create: vi.fn() }
}

let auth: FakeAuth

function searchRequest(body: unknown, ip = "203.0.113.7") {
  return new Request("https://example.com/api/flights/search", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body)
  })
}

const validSearch = {
  origin: "LHR",
  destination: "MEL",
  departureDate: "2027-03-10T00:00:00.000Z",
  passengers: 2
}

beforeEach(() => {
  vi.resetModules()
  vi.restoreAllMocks()
  vi.spyOn(console, "error").mockImplementation(() => undefined)
  vi.spyOn(console, "log").mockImplementation(() => undefined)
  supplier.suggestions.list.mockReset()
  supplier.seatMaps.get.mockReset()
  supplier.offerRequests.create.mockReset()
  auth = createFakeAuth()
  vi.doMock("@/lib/auth", () => auth.module)
  vi.doMock("@duffel/api", () => ({
    Duffel: vi.fn(function Duffel() {
      return supplier
    })
  }))
})

describe("POST /api/flights/search", () => {
  it.each([
    ["an unbounded passenger count", { passengers: 500_000_000 }],
    ["zero passengers", { passengers: 0 }],
    ["an origin that is not an airport code", { origin: "anywhere" }],
    ["a missing destination", { destination: undefined }],
    ["an invalid date", { departureDate: "soon" }]
  ])(
    "returns 400 for %s without calling the supplier",
    async (_l, override) => {
      const { POST } = await import("./search/route")
      const response = await POST(
        searchRequest({ ...validSearch, ...override })
      )
      expect(response.status).toBe(400)
      expect(supplier.offerRequests.create).not.toHaveBeenCalled()
    }
  )

  it("stays public: a valid signed-out search reaches the supplier", async () => {
    supplier.offerRequests.create.mockResolvedValue({ data: { offers: [] } })
    const { POST } = await import("./search/route")
    await POST(searchRequest(validSearch))
    expect(supplier.offerRequests.create).toHaveBeenCalledTimes(1)
    const [offerRequest] = supplier.offerRequests.create.mock.calls[0]
    expect(offerRequest.passengers).toHaveLength(2)
  })

  it("returns 429 once one address passes the per-minute limit", async () => {
    const { POST } = await import("./search/route")
    for (let i = 0; i < FLIGHT_SEARCH_LIMIT_PER_MINUTE; i++) {
      const response = await POST(searchRequest({ passengers: 0 }))
      expect(response.status).toBe(400)
    }
    const limited = await POST(searchRequest(validSearch))
    expect(limited.status).toBe(429)
    expect(supplier.offerRequests.create).not.toHaveBeenCalled()

    const otherAddress = await POST(
      searchRequest({ passengers: 0 }, "198.51.100.4")
    )
    expect(otherAddress.status).toBe(400)
  })
})

describe("GET /api/flights/airports/search", () => {
  const get = (query: string) =>
    new Request(`https://example.com/api/flights/airports/search${query}`, {
      headers: { "x-forwarded-for": "203.0.113.7" }
    })

  it("serves the fixed list for an empty search without calling the supplier", async () => {
    const { GET } = await import("./airports/search/route")
    for (const query of ["", "?query=", "?query=%20%20"]) {
      const response = await GET(get(query))
      const body = await response.json()
      expect(response.status).toBe(200)
      expect(body.airports.length).toBeGreaterThan(0)
      expect(body.airports[0]).toMatchObject({ code: "LHR" })
    }
    expect(supplier.suggestions.list).not.toHaveBeenCalled()
  })

  it("returns no results for a one-character or over-long term without calling the supplier", async () => {
    const { GET } = await import("./airports/search/route")
    for (const query of ["?query=L", `?query=${"x".repeat(61)}`]) {
      const response = await GET(get(query))
      expect((await response.json()).airports).toEqual([])
    }
    expect(supplier.suggestions.list).not.toHaveBeenCalled()
  })

  it("makes exactly one supplier call for a valid term", async () => {
    supplier.suggestions.list.mockResolvedValue({ data: [] })
    const { GET } = await import("./airports/search/route")
    const response = await GET(get("?query=Lon"))
    expect(response.status).toBe(200)
    expect(supplier.suggestions.list).toHaveBeenCalledTimes(1)
    expect(supplier.suggestions.list).toHaveBeenCalledWith({ query: "Lon" })
  })
})

describe("GET /api/flights/seats", () => {
  const get = (query: string) =>
    new Request(`https://example.com/api/flights/seats${query}`) as never

  it("returns 401 for a signed-out caller without calling the supplier", async () => {
    const { GET } = await import("./seats/route")
    const response = await GET(get("?offerId=off_12345&sliceId=sli_12345"))
    expect(response.status).toBe(401)
    expect(supplier.seatMaps.get).not.toHaveBeenCalled()
  })

  it("returns 400 for missing or malformed ids", async () => {
    auth.signIn("user_real")
    const { GET } = await import("./seats/route")
    const missing = await GET(get("?offerId=off_12345"))
    const malformed = await GET(get("?offerId=off_1%2F..&sliceId=sli_12345"))
    expect(missing.status).toBe(400)
    expect(malformed.status).toBe(400)
    expect(supplier.seatMaps.get).not.toHaveBeenCalled()
  })

  it("looks up the seat map for a signed-in caller", async () => {
    auth.signIn("user_real")
    supplier.seatMaps.get.mockResolvedValue({
      data: [{ slice_id: "sli_12345", cabins: [] }]
    })
    const { GET } = await import("./seats/route")
    const response = await GET(get("?offerId=off_12345&sliceId=sli_12345"))
    expect(response.status).toBe(200)
    expect(supplier.seatMaps.get).toHaveBeenCalledWith({
      offer_id: "off_12345"
    })
  })
})

describe("POST /api/flights/book and POST /api/flights/payment-intent profile creation", () => {
  const clerkAuthMock = vi.fn()
  const onConflictDoNothingMock = vi.fn()
  const valuesMock = vi.fn(() => ({
    onConflictDoNothing: onConflictDoNothingMock
  }))
  const insertMock = vi.fn(() => ({ values: valuesMock }))

  beforeEach(() => {
    vi.doUnmock("@/lib/auth")
    clerkAuthMock.mockReset()
    onConflictDoNothingMock.mockReset()
    valuesMock.mockClear()
    insertMock.mockClear()

    vi.doMock("@clerk/nextjs/server", () => ({
      auth: () => clerkAuthMock(),
      clerkClient: vi.fn()
    }))
    vi.doMock("@/db/db", () => ({
      db: {
        insert: insertMock
      }
    }))
    vi.doMock("@/lib/stripe", () => ({
      stripe: {
        paymentIntents: { retrieve: vi.fn(), create: vi.fn() },
        refunds: { create: vi.fn(), list: vi.fn() }
      }
    }))
    vi.doMock("@/lib/duffel", () => ({
      duffel: {
        offers: { get: vi.fn() },
        orders: { create: vi.fn() }
      }
    }))
  })

  it("rejects anonymous callers on /api/flights/book with 401 without inserting a profile", async () => {
    clerkAuthMock.mockResolvedValue({ userId: null })
    const { POST } = await import("./book/route")
    const response = await POST(
      new Request("https://example.com/api/flights/book", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({})
      })
    )
    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({ error: "Unauthorized" })
    expect(insertMock).not.toHaveBeenCalled()
  })

  it("ensures a non-admin profile for signed-in callers on /api/flights/book and keeps the 503 guard", async () => {
    clerkAuthMock.mockResolvedValue({ userId: "user_book_1" })
    onConflictDoNothingMock.mockResolvedValue(undefined)
    const { profilesTable } = await import("@/db/schema/profiles-schema")
    const { POST } = await import("./book/route")

    const response = await POST(
      new Request("https://example.com/api/flights/book", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({})
      })
    )

    expect(response.status).toBe(503)
    expect(await response.json()).toMatchObject({
      error: "Flight booking is not yet available"
    })
    expect(insertMock).toHaveBeenCalledTimes(1)
    expect(insertMock).toHaveBeenCalledWith(profilesTable)
    expect(valuesMock).toHaveBeenCalledWith({
      userId: "user_book_1",
      isAdmin: false
    })
    expect(onConflictDoNothingMock).toHaveBeenCalledWith({
      target: profilesTable.userId
    })
  })

  it("rejects anonymous callers on /api/flights/payment-intent with 401 without inserting a profile", async () => {
    clerkAuthMock.mockResolvedValue({ userId: null })
    const { POST } = await import("./payment-intent/route")
    const response = await POST(
      new Request("https://example.com/api/flights/payment-intent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ offerId: "off_123" })
      })
    )
    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({ error: "Unauthorized" })
    expect(insertMock).not.toHaveBeenCalled()
  })

  it("ensures a non-admin profile for signed-in callers on /api/flights/payment-intent and keeps the 503 guard", async () => {
    clerkAuthMock.mockResolvedValue({ userId: "user_pi_1" })
    onConflictDoNothingMock.mockResolvedValue(undefined)
    const { profilesTable } = await import("@/db/schema/profiles-schema")
    const { POST } = await import("./payment-intent/route")

    const response = await POST(
      new Request("https://example.com/api/flights/payment-intent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ offerId: "off_123" })
      })
    )

    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({
      error: "Flight booking is not yet available"
    })
    expect(insertMock).toHaveBeenCalledTimes(1)
    expect(insertMock).toHaveBeenCalledWith(profilesTable)
    expect(valuesMock).toHaveBeenCalledWith({
      userId: "user_pi_1",
      isAdmin: false
    })
    expect(onConflictDoNothingMock).toHaveBeenCalledWith({
      target: profilesTable.userId
    })
  })
})
