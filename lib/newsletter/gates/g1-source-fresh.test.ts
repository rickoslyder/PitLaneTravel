import { describe, expect, it } from "vitest"
import {
  checkSourceFresh,
  GATE_SOURCE_FRESH,
  SOURCE_MAX_AGE_HOURS
} from "./g1-source-fresh"
import { fetchMock, textResponse, validItem } from "./test-utils"

const NOW = new Date("2027-01-16T12:00:00.000Z")
const FRESH = new Date("2027-01-16T11:00:00.000Z")
const SOURCE_TEXT =
  "General sale for the Belgian Grand Prix has opened (on_sale)."

function item(overrides: Parameters<typeof validItem>[0] = {}) {
  return validItem({ sourceCheckedAt: FRESH, ...overrides })
}

function deps(fetchImpl = fetchMock(() => textResponse(SOURCE_TEXT))) {
  return { fetch: fetchImpl, now: () => NOW }
}

describe("g1 source fresh", () => {
  it("passes a fresh source that still carries the claim", async () => {
    const result = await checkSourceFresh(item(), deps())
    expect(result.passed).toBe(true)
  })

  it("fails a source checked 25 hours ago", async () => {
    const stale = item({
      sourceCheckedAt: new Date("2027-01-15T11:00:00.000Z")
    })
    const result = await checkSourceFresh(stale, deps())
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/25\.0 hours ago/)
  })

  it("fails when the source no longer carries the claim", async () => {
    const result = await checkSourceFresh(
      item({ factKey: "race_status", factValue: { race_status: "cancelled" } }),
      deps(fetchMock(() => textResponse("The event will go ahead as planned.")))
    )
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/gone or changed/)
  })

  it("fails when the source mentions only the field name, not the value", async () => {
    const result = await checkSourceFresh(
      item({ factKey: "race_status", factValue: { race_status: "cancelled" } }),
      deps(fetchMock(() => textResponse("The event race_status is unknown.")))
    )
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/gone or changed/)
  })

  it("requires every value of a multi-field claim", async () => {
    const claim = { race_status: "cancelled", date: "2027-08-29" }
    const partial = await checkSourceFresh(
      item({ factValue: claim }),
      deps(fetchMock(() => textResponse("The race is cancelled.")))
    )
    expect(partial.passed).toBe(false)

    const complete = await checkSourceFresh(
      item({ factValue: claim }),
      deps(
        fetchMock(() =>
          textResponse("The race is cancelled and moved to 2027-08-29.")
        )
      )
    )
    expect(complete.passed).toBe(true)
  })

  it("fails when the source returns an error status", async () => {
    const result = await checkSourceFresh(
      item(),
      deps(fetchMock(() => textResponse("nope", 500)))
    )
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/HTTP 500/)
  })

  it("fails closed when the fetch rejects", async () => {
    const result = await checkSourceFresh(
      item(),
      deps(
        fetchMock(() => {
          throw new Error("network down")
        })
      )
    )
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/network down/)
  })

  it("requires a secondary source for a move and checks it", async () => {
    const result = await checkSourceFresh(
      item({
        changeType: "date-moved",
        secondarySourceUrl: "https://example.com/spa-moved",
        factValue: { date: "2027-08-29" }
      }),
      deps(fetchMock(() => textResponse("The race moved to 2027-08-29.")))
    )
    expect(result.passed).toBe(true)
  })

  it("fails a move without a secondary source", async () => {
    const result = await checkSourceFresh(
      item({ changeType: "date-moved", secondarySourceUrl: null }),
      deps()
    )
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/secondary source/)
  })

  it("exposes the gate name and the 24-hour limit", () => {
    expect(GATE_SOURCE_FRESH).toBe("g1_source_fresh")
    expect(SOURCE_MAX_AGE_HOURS).toBe(24)
  })
})
