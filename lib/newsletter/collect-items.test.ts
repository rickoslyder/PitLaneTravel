import { describe, expect, it } from "vitest"
import {
  buildObservedFacts,
  confidenceFor,
  diffFacts,
  type ObservedFact,
  type PriorFact,
  type RaceSnapshot,
  type TicketStateResolver
} from "./collect-items"

const SPA = "Circuit de Spa-Francorchamps"

function race(overrides: Partial<RaceSnapshot> = {}): RaceSnapshot {
  return {
    slug: "belgian-grand-prix-2027-f1-2027",
    name: "Belgian Grand Prix 2027",
    status: "upcoming",
    date: "2027-07-23T00:00:00.000Z",
    weekendStart: "2027-07-23T00:00:00.000Z",
    weekendEnd: "2027-07-25T00:00:00.000Z",
    cancellationReason: null,
    seriesSlug: "f1",
    circuitName: SPA,
    timezoneId: null,
    ...overrides
  }
}

/** Default resolver: the race is not yet on sale. */
const notOnSale: TicketStateResolver = () => ({
  status: "coming_soon",
  onSaleSourceUrl: null,
  onSaleDate: null
})

const onSale: TicketStateResolver = () => ({
  status: "on_sale",
  onSaleSourceUrl: "https://example.com/on-sale",
  onSaleDate: "2027-01-15"
})

function asPrior(
  facts: Array<{
    factKey: string
    raceKey: string | null
    circuitKey: string | null
    factValue: unknown
  }>
): PriorFact[] {
  return facts.map(fact => ({
    factKey: fact.factKey,
    raceKey: fact.raceKey,
    circuitKey: fact.circuitKey,
    factValue: fact.factValue
  }))
}

describe("diffFacts", () => {
  it("emits a cancelled candidate when a race status moves to cancelled", () => {
    const prior = asPrior(buildObservedFacts([race()], [], notOnSale))
    const current = buildObservedFacts(
      [race({ status: "cancelled", cancellationReason: "Track damage" })],
      [],
      notOnSale
    )

    const { candidates } = diffFacts(current, prior)

    expect(candidates).toHaveLength(1)
    expect(candidates[0].changeType).toBe("cancelled")
    expect(candidates[0].factKey).toBe("race_status")
    expect(candidates[0].factValue).toEqual({
      race_status: "cancelled",
      cancellation_reason: "Track damage"
    })
    expect(candidates[0].raceKey).toBe("race:belgian-grand-prix-2027-f1-2027")
    expect(candidates[0].circuitKey).toBe("circuit-de-spa-francorchamps")
    expect(candidates[0].seriesKey).toBe("f1")
    expect(candidates[0].pagePath).toBe(
      "/races/belgian-grand-prix-2027-f1-2027"
    )
    expect(candidates[0].headline).toContain(
      "Belgian Grand Prix 2027 cancelled"
    )
  })

  it("emits a date-moved candidate when the weekend dates change", () => {
    const prior = asPrior(buildObservedFacts([race()], [], notOnSale))
    const current = buildObservedFacts(
      [
        race({
          date: "2027-07-30T00:00:00.000Z",
          weekendStart: "2027-07-30T00:00:00.000Z",
          weekendEnd: "2027-08-01T00:00:00.000Z"
        })
      ],
      [],
      notOnSale
    )

    const { candidates } = diffFacts(current, prior)

    expect(candidates).toHaveLength(1)
    expect(candidates[0].changeType).toBe("date-moved")
    expect(candidates[0].headline).toContain("date moved")
  })

  it("emits an on-sale candidate when a race goes on sale", () => {
    const prior = asPrior(buildObservedFacts([race()], [], notOnSale))
    const current = buildObservedFacts([race()], [], onSale)

    const { candidates } = diffFacts(current, prior)

    expect(candidates).toHaveLength(1)
    expect(candidates[0].changeType).toBe("on-sale")
    expect(candidates[0].factKey).toBe("ticket_status")
    expect(candidates[0].factValue).toEqual({ ticket_status: "on_sale" })
    expect(candidates[0].officialSourceUrl).toBe("https://example.com/on-sale")
  })

  it("emits a grandstands candidate when a circuit gains a grandstand", () => {
    const circuit = {
      circuitName: SPA,
      grandstands: [{ name: "Gold 3", slug: "gold-3" }]
    }
    const prior = asPrior(buildObservedFacts([], [circuit], notOnSale))
    const current = buildObservedFacts(
      [],
      [
        {
          circuitName: SPA,
          grandstands: [
            { name: "Gold 3", slug: "gold-3" },
            { name: "New Stand", slug: "new-stand" }
          ]
        }
      ],
      notOnSale
    )

    const { candidates } = diffFacts(current, prior)

    expect(candidates).toHaveLength(1)
    expect(candidates[0].changeType).toBe("grandstands")
    expect(candidates[0].circuitKey).toBe("circuit-de-spa-francorchamps")
    expect(candidates[0].pagePath).toBe(
      "/circuits/circuit-de-spa-francorchamps/grandstands"
    )
  })

  it("emits nothing when nothing has changed", () => {
    const prior = asPrior(buildObservedFacts([race()], [], onSale))
    const current = buildObservedFacts([race()], [], onSale)

    const { candidates, baselines } = diffFacts(current, prior)

    expect(candidates).toHaveLength(0)
    expect(baselines).toHaveLength(0)
  })

  it("is idempotent: re-running against the persisted facts emits nothing", () => {
    const prior = asPrior(buildObservedFacts([race()], [], notOnSale))
    const current = buildObservedFacts(
      [race({ status: "cancelled" })],
      [],
      notOnSale
    )

    const first = diffFacts(current, prior)
    expect(first.candidates).toHaveLength(1)

    // The candidate and baseline have now been stored, so prior reflects current.
    const persisted = asPrior([...first.candidates, ...first.baselines])
    const second = diffFacts(current, persisted)
    expect(second.candidates).toHaveLength(0)
    expect(second.baselines).toHaveLength(0)
  })

  it("emits a candidate when a value returns to an earlier value", () => {
    const start = {
      date: "2027-07-23T00:00:00.000Z",
      weekendStart: "2027-07-23T00:00:00.000Z",
      weekendEnd: "2027-07-25T00:00:00.000Z"
    }
    const moved = {
      date: "2027-07-30T00:00:00.000Z",
      weekendStart: "2027-07-30T00:00:00.000Z",
      weekendEnd: "2027-08-01T00:00:00.000Z"
    }
    const a = buildObservedFacts([race(start)], [], notOnSale)
    const b = buildObservedFacts([race(moved)], [], notOnSale)

    const forward = diffFacts(b, asPrior(a))
    expect(forward.candidates).toHaveLength(1)
    expect(forward.candidates[0].changeType).toBe("date-moved")

    // B returns to A: the restoration is a change against the latest snapshot.
    const back = diffFacts(a, asPrior(b))
    expect(back.candidates).toHaveLength(1)
    expect(back.candidates[0].changeType).toBe("date-moved")
  })

  it("records a first-seen fact as a baseline, not a candidate", () => {
    const current = buildObservedFacts([race()], [], onSale)

    const { candidates, baselines } = diffFacts(current, [])

    expect(candidates).toHaveLength(0)
    expect(baselines.map(baseline => baseline.factKey).sort()).toEqual([
      "date",
      "race_status",
      "ticket_status"
    ])
  })
})

describe("confidenceFor", () => {
  it("is low without an official source", () => {
    expect(confidenceFor("cancelled", null, null)).toBe("low")
    expect(confidenceFor("on-sale", null, null)).toBe("low")
  })

  it("is high for on-sale with a source (no secondary required)", () => {
    expect(confidenceFor("on-sale", "https://example.com", null)).toBe("high")
  })

  it("requires a secondary source for date moves and cancellations", () => {
    expect(confidenceFor("date-moved", "https://example.com", null)).toBe(
      "medium"
    )
    expect(confidenceFor("cancelled", "https://example.com", null)).toBe(
      "medium"
    )
    expect(
      confidenceFor(
        "date-moved",
        "https://example.com",
        "https://example.com/2"
      )
    ).toBe("high")
  })
})
