import { describe, expect, it } from "vitest"
import {
  buildObservedFacts,
  collectNewsletterItems,
  type RaceSnapshot,
  type TicketStateResolver
} from "../collect-items"
import {
  checkDatabaseMatch,
  circuitSlugFromKey,
  GATE_DATABASE_MATCH,
  raceSlugFromKey,
  type GrandstandRow,
  type RaceRow
} from "./g5-database-match"
import { validItem } from "./test-utils"

const NOW = new Date("2027-01-16T12:00:00.000Z")

const SPA_RACE: RaceRow = {
  slug: "belgian-grand-prix-2027-f1-2027",
  status: "upcoming",
  date: new Date("2027-08-29T00:00:00.000Z"),
  weekendStart: new Date("2027-08-27T00:00:00.000Z"),
  weekendEnd: new Date("2027-08-29T00:00:00.000Z"),
  round: 14,
  cancellationReason: null
}

const SPA_GRANDSTANDS: GrandstandRow[] = [
  { name: "Gold 3", slug: "gold-3" },
  { name: "Gold 7", slug: "gold-7" }
]

function deps(
  race: RaceRow | null = SPA_RACE,
  ticketStatus: string | null = "on_sale",
  grandstands: GrandstandRow[] | null = SPA_GRANDSTANDS
) {
  return {
    getRaceBySlug: async (slug: string) =>
      slug === SPA_RACE.slug ? race : null,
    getTicketStateBySlug: async () =>
      ticketStatus
        ? {
            status: ticketStatus,
            onSaleSourceUrl: null,
            onSaleDate: null
          }
        : null,
    getGrandstandsByCircuitSlug: async () => grandstands,
    now: () => NOW
  }
}

describe("g5 database match", () => {
  it("passes a date fact when it matches the races row", async () => {
    const item = validItem({
      factKey: "date",
      factValue: { date: "2027-08-29" }
    })
    const result = await checkDatabaseMatch(item, deps())
    expect(result.passed).toBe(true)
  })

  it("fails on a date mismatch with the races row", async () => {
    const item = validItem({
      factKey: "date",
      factValue: { date: "2027-09-01" }
    })
    const result = await checkDatabaseMatch(item, deps())
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/do not match the races row/)
  })

  it("passes a cancellation race_status fact and reason", async () => {
    const item = validItem({
      factKey: "race_status",
      factValue: {
        race_status: "cancelled",
        cancellation_reason: "Track works"
      }
    })
    const result = await checkDatabaseMatch(
      item,
      deps({
        ...SPA_RACE,
        status: "cancelled",
        cancellationReason: "Track works"
      })
    )
    expect(result.passed).toBe(true)
  })

  it("fails when the race status differs from the races row", async () => {
    const item = validItem({
      factKey: "race_status",
      factValue: { race_status: "cancelled" }
    })
    const result = await checkDatabaseMatch(item, deps())
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/do not match the races row/)
  })

  it("fails when the race row is missing", async () => {
    const item = validItem({
      factKey: "race_status",
      factValue: { race_status: "upcoming" }
    })
    const result = await checkDatabaseMatch(item, deps(null))
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/no race row found/)
  })

  it("fails an upcoming race with a past date", async () => {
    const item = validItem({
      factKey: "race_status",
      factValue: { race_status: "upcoming" }
    })
    const result = await checkDatabaseMatch(
      item,
      deps({
        ...SPA_RACE,
        status: "upcoming",
        date: new Date("2020-01-01T00:00:00.000Z")
      })
    )
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/past/)
  })

  it("fails closed when the race reader throws", async () => {
    const item = validItem({
      factKey: "date",
      factValue: { date: "2027-08-29" }
    })
    const result = await checkDatabaseMatch(item, {
      getRaceBySlug: async () => {
        throw new Error("db down")
      },
      now: () => NOW
    })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/db down/)
  })

  it("passes a ticket_status fact when the ticket data agrees", async () => {
    const item = validItem()
    const result = await checkDatabaseMatch(item, deps())
    expect(result.passed).toBe(true)
    expect(result.detail.fieldsChecked).toEqual(["ticket_status"])
  })

  it("fails a ticket_status fact when the ticket data disagrees", async () => {
    const item = validItem({
      factValue: { ticket_status: "on_sale" }
    })
    const result = await checkDatabaseMatch(item, deps(SPA_RACE, "sold_out"))
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/ticket status does not match/)
  })

  it("falls back to the catalog ticket reader when no reader is injected", async () => {
    const item = validItem({
      raceKey: "grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027",
      factValue: { ticket_status: "on_sale" }
    })
    const result = await checkDatabaseMatch(item, {
      getRaceBySlug: async () => ({
        ...SPA_RACE,
        slug: "grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027"
      }),
      now: () => NOW
    })
    expect(result.passed).toBe(true)
  })

  it("fails a ticket_status fact when the race row is missing", async () => {
    const item = validItem()
    const result = await checkDatabaseMatch(item, deps(null))
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/no race row found/)
  })

  it("fails closed when the ticket reader throws", async () => {
    const item = validItem()
    const result = await checkDatabaseMatch(item, {
      getRaceBySlug: async () => SPA_RACE,
      getTicketStateBySlug: async () => {
        throw new Error("ticket table locked")
      },
      now: () => NOW
    })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/ticket table locked/)
  })

  it("passes a grandstands fact when the grandstand data agrees regardless of order", async () => {
    const item = validItem({
      raceKey: null,
      circuitKey: "circuit-de-spa-francorchamps",
      pagePath: "/circuits/circuit-de-spa-francorchamps/grandstands",
      factKey: "grandstands",
      factValue: { grandstands: [...SPA_GRANDSTANDS].reverse() }
    })
    const result = await checkDatabaseMatch(item, deps())
    expect(result.passed).toBe(true)
  })

  it("fails a grandstands fact when a grandstand is missing from the database", async () => {
    const item = validItem({
      raceKey: null,
      circuitKey: "circuit-de-spa-francorchamps",
      factKey: "grandstands",
      factValue: {
        grandstands: [
          ...SPA_GRANDSTANDS,
          { name: "New Stand", slug: "new-stand" }
        ]
      }
    })
    const result = await checkDatabaseMatch(item, deps())
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/grandstands do not match/)
  })

  it("fails a grandstands fact when no grandstand reader is configured", async () => {
    const result = await checkDatabaseMatch(
      validItem({
        raceKey: null,
        circuitKey: "silverstone-circuit",
        factKey: "grandstands",
        factValue: { grandstands: [] }
      }),
      {
        getRaceBySlug: async () => null,
        now: () => NOW
      }
    )
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/no grandstand reader configured/)
  })

  it("passes when the item has no race key and no grandstand kind", async () => {
    const item = validItem({ raceKey: null, factKey: null, factValue: null })
    const result = await checkDatabaseMatch(item, deps())
    expect(result.passed).toBe(true)
  })

  it("agrees with real collector output across race_status, date, ticket_status and grandstands", async () => {
    const beforeRace: RaceSnapshot = {
      slug: SPA_RACE.slug!,
      name: "Belgian Grand Prix 2027",
      status: "upcoming",
      date: "2027-07-25T13:00:00.000Z",
      weekendStart: "2027-07-23T09:00:00.000Z",
      weekendEnd: "2027-07-25T17:00:00.000Z",
      cancellationReason: null,
      seriesSlug: "f1",
      circuitName: "Circuit de Spa-Francorchamps",
      timezoneId: null
    }
    const beforeCancelledRace: RaceSnapshot = {
      ...beforeRace,
      slug: "madrid-e-prix-2027-formula-e-2027",
      name: "Madrid E-Prix 2027",
      seriesSlug: "formula-e",
      circuitName: "Circuito del Jarama"
    }
    const beforeTickets: TicketStateResolver = () => ({
      status: "coming_soon",
      onSaleSourceUrl: null,
      onSaleDate: null
    })
    const afterTickets: TicketStateResolver = slug =>
      slug === SPA_RACE.slug
        ? {
            status: "on_sale",
            onSaleSourceUrl: "https://official.example.test/spa/tickets",
            onSaleDate: "2027-01-15"
          }
        : { status: "coming_soon", onSaleSourceUrl: null, onSaleDate: null }

    const prior = buildObservedFacts(
      [beforeRace, beforeCancelledRace],
      [
        {
          circuitName: "Circuit de Spa-Francorchamps",
          grandstands: [{ name: "Gold 3", slug: "gold-3" }]
        }
      ],
      beforeTickets
    )

    const afterRace: RaceSnapshot = {
      ...beforeRace,
      date: "2027-08-29T13:00:00.000Z",
      weekendStart: "2027-08-27T09:00:00.000Z",
      weekendEnd: "2027-08-29T17:00:00.000Z"
    }
    const afterCancelledRace: RaceSnapshot = {
      ...beforeCancelledRace,
      status: "cancelled",
      cancellationReason: "Calendar revision"
    }

    const { candidates } = collectNewsletterItems({
      races: [afterRace, afterCancelledRace],
      circuits: [
        {
          circuitName: "Circuit de Spa-Francorchamps",
          grandstands: SPA_GRANDSTANDS
        }
      ],
      prior,
      resolveTicket: afterTickets
    })

    expect(candidates.map(c => c.factKey).sort()).toEqual([
      "date",
      "grandstands",
      "race_status",
      "ticket_status"
    ])

    const raceMap = new Map<string, RaceRow>([
      [SPA_RACE.slug!, SPA_RACE],
      [
        afterCancelledRace.slug!,
        {
          slug: afterCancelledRace.slug!,
          status: "cancelled",
          date: new Date(afterCancelledRace.date!),
          weekendStart: new Date(afterCancelledRace.weekendStart!),
          weekendEnd: new Date(afterCancelledRace.weekendEnd!),
          cancellationReason: "Calendar revision"
        }
      ]
    ])

    const agreeingDeps = {
      getRaceBySlug: async (slug: string) => raceMap.get(slug) ?? null,
      getTicketStateBySlug: afterTickets,
      getGrandstandsByCircuitSlug: async (slug: string) =>
        slug === "circuit-de-spa-francorchamps" ? SPA_GRANDSTANDS : null,
      now: () => NOW
    }

    for (const candidate of candidates) {
      const pass = await checkDatabaseMatch(candidate, agreeingDeps)
      expect(pass.passed, `expected ${candidate.factKey} to pass`).toBe(true)
    }

    const disagreeingDeps = {
      getRaceBySlug: async (slug: string) =>
        slug === SPA_RACE.slug
          ? { ...SPA_RACE, date: new Date("2027-09-05T13:00:00.000Z") }
          : {
              slug,
              status: "upcoming",
              date: new Date("2027-08-29T13:00:00.000Z"),
              cancellationReason: null
            },
      getTicketStateBySlug: beforeTickets,
      getGrandstandsByCircuitSlug: async () => [
        { name: "Gold 3", slug: "gold-3" }
      ],
      now: () => NOW
    }

    for (const candidate of candidates) {
      const fail = await checkDatabaseMatch(candidate, disagreeingDeps)
      expect(fail.passed, `expected ${candidate.factKey} to fail`).toBe(false)
    }
  })

  it("strips the race: and circuit: prefixes from keys", () => {
    expect(raceSlugFromKey("race:belgian-grand-prix-2027-f1-2027")).toBe(
      "belgian-grand-prix-2027-f1-2027"
    )
    expect(raceSlugFromKey(null)).toBeNull()
    expect(circuitSlugFromKey("circuit:silverstone-circuit")).toBe(
      "silverstone-circuit"
    )
    expect(circuitSlugFromKey(null)).toBeNull()
  })

  it("exposes the gate name", () => {
    expect(GATE_DATABASE_MATCH).toBe("g5_database_match")
  })
})
