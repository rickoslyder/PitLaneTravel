import { describe, expect, it } from "vitest"
import {
  clientIpFromRequest,
  flightSearchSchema,
  normaliseAirportQuery,
  seatMapQuerySchema
} from "./flight-route-guards"

const search = {
  origin: "lhr",
  destination: "MEL",
  departureDate: "2027-03-10T00:00:00.000Z",
  passengers: 2
}

describe("flightSearchSchema", () => {
  it("accepts a valid search and upper-cases the airport codes", () => {
    const parsed = flightSearchSchema.parse(search)
    expect(parsed.origin).toBe("LHR")
    expect(parsed.destination).toBe("MEL")
  })

  it.each([
    ["zero passengers", { passengers: 0 }],
    ["ten passengers", { passengers: 10 }],
    ["a huge passenger count", { passengers: 1_000_000_000 }],
    ["a fractional passenger count", { passengers: 1.5 }],
    ["a passenger count sent as text", { passengers: "2" }],
    ["an origin that is not a three-letter code", { origin: "LONDON" }],
    ["a destination with digits", { destination: "M3L" }],
    ["a departure date that is not a date", { departureDate: "next week" }],
    ["a return date that is not a date", { returnDate: "whenever" }]
  ])("rejects %s", (_label, override) => {
    expect(flightSearchSchema.safeParse({ ...search, ...override }).success).toBe(
      false
    )
  })
})

describe("normaliseAirportQuery", () => {
  it("returns null for a missing, blank or one-character term", () => {
    expect(normaliseAirportQuery(null)).toBeNull()
    expect(normaliseAirportQuery("   ")).toBeNull()
    expect(normaliseAirportQuery("L")).toBeNull()
  })

  it("returns null for an over-long term and trims a valid one", () => {
    expect(normaliseAirportQuery("x".repeat(61))).toBeNull()
    expect(normaliseAirportQuery("  Lon ")).toBe("Lon")
  })
})

describe("seatMapQuerySchema", () => {
  it("rejects missing or malformed ids", () => {
    expect(
      seatMapQuerySchema.safeParse({ offerId: null, sliceId: "sli_1234" }).success
    ).toBe(false)
    expect(
      seatMapQuerySchema.safeParse({ offerId: "off_1/../x", sliceId: "sli_1234" })
        .success
    ).toBe(false)
  })
})

describe("clientIpFromRequest", () => {
  it("uses the first forwarded address, then x-real-ip, then a shared bucket", () => {
    const withHeaders = (headers: Record<string, string>) =>
      new Request("https://example.com/", { headers })
    expect(
      clientIpFromRequest(
        withHeaders({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" })
      )
    ).toBe("203.0.113.7")
    expect(clientIpFromRequest(withHeaders({ "x-real-ip": "203.0.113.9" }))).toBe(
      "203.0.113.9"
    )
    expect(clientIpFromRequest(withHeaders({}))).toBe("unknown")
  })
})
