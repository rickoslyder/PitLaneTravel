import { describe, expect, it } from "vitest"
import { flightSearchUrl } from "./flight-search-link"

const window = { arrive: "2027-05-27", leave: "2027-05-31" }

describe("flightSearchUrl", () => {
  it("fills in the arrival airport and the days to plan for", () => {
    const url = flightSearchUrl({ airportCode: "IND", window })!
    const parsed = new URL(url)
    expect(parsed.hostname).toBe("www.google.com")
    expect(parsed.searchParams.get("q")).toBe(
      "Flights to IND on 2027-05-27 through 2027-05-31"
    )
  })

  it("carries no partner or tracking parameters", () => {
    const url = new URL(flightSearchUrl({ airportCode: "mel", window })!)
    expect([...url.searchParams.keys()]).toEqual(["q"])
    expect(url.searchParams.get("q")).toContain("MEL")
  })

  it("gives no link without an airport code or dates", () => {
    expect(flightSearchUrl({ airportCode: null, window })).toBeNull()
    expect(flightSearchUrl({ airportCode: "Indianapolis", window })).toBeNull()
    expect(flightSearchUrl({ airportCode: "IND", window: null })).toBeNull()
  })
})
