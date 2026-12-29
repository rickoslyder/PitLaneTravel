import { describe, expect, it } from "vitest"
import { INDYCAR_VENUES } from "@/content/indycar-venues"
import { INDYCAR_2027_TRACKER } from "@/data/guides/indycar-2027-ticket-tracker"
import {
  RACE_TICKET_STATUS,
  type RaceTicketPriceLine,
  type RaceTicketStatusEntry
} from "@/data/race-ticket-status"
import {
  coverageFromStoredDays,
  dateRange,
  onDay,
  passFor,
  statesMultiDay,
  unknownCoverage
} from "@/lib/ticket-coverage"
import {
  admitsRaceDay,
  buildRaceTickets,
  heroTicketLine,
  isConcessionTicket,
  parsePrice,
  type TicketRowInput
} from "@/lib/race-tickets-view-model"
import { unlistedCheaperPrices } from "@/lib/ticket-price-guard"

/** A race run on Sunday, June 6, 2027. */
const RACE = {
  slug: "example-grand-prix-2027",
  name: "Example Grand Prix",
  date: "2027-06-06T00:00:00.000Z"
}

function entry(
  lines: RaceTicketPriceLine[],
  extra: Partial<RaceTicketStatusEntry> = {}
): RaceTicketStatusEntry {
  return {
    status: "on_sale",
    checkedOn: "2026-12-29",
    sellerUrl: "https://tickets.example.com/race",
    sellerName: "Example ticket office",
    prices: { headline: "Prices", lines, note: "" },
    ...extra
  }
}

function build(lines: RaceTicketPriceLine[], date = RACE.date) {
  return buildRaceTickets({
    race: { ...RACE, date },
    checked: entry(lines)
  })
}

const cost = (tickets: ReturnType<typeof build>) =>
  tickets.gift.find(cell => cell.key === "cost")!.text

describe("another day's price is never race-day entry", () => {
  it("ignores a Friday price, however it is worded", () => {
    const tickets = build([
      {
        label: "General admission, race weekend grandstand",
        price: "from €60",
        covers: onDay("2027-06-04")
      }
    ])
    expect(tickets.from).toBeNull()
    expect(heroTicketLine(tickets)?.long).toBe("Tickets on sale")
    expect(cost(tickets)).toContain("Not published yet")
  })

  it("ignores a Friday-to-Sunday price range whose day is not stated", () => {
    const tickets = build([
      {
        label: "Friday to Sunday",
        price: "from €60",
        covers: unknownCoverage
      },
      { label: "Sunday grandstand", price: "€960", covers: onDay("2027-06-06") }
    ])
    expect(tickets.from).toMatchObject({ amount: 960, pass: null })
    expect(heroTicketLine(tickets)?.long).toBe(
      "Tickets on sale · race-day entry from €960"
    )
  })

  it("works out race day from the race, so a Saturday race ignores Sunday", () => {
    const tickets = build(
      [
        { label: "Saturday", price: "€55", covers: onDay("2027-05-15") },
        { label: "Sunday", price: "€20", covers: onDay("2027-05-16") }
      ],
      "2027-05-15T00:00:00.000Z"
    )
    expect(tickets.from).toMatchObject({ amount: 55 })
  })

  it("takes both days of a race run over two, and not an earlier Sunday", () => {
    const tickets = buildRaceTickets({
      race: { ...RACE, date: "2027-06-12T00:00:00.000Z" },
      checked: entry(
        [
          { label: "Test Day", price: "€33", covers: onDay("2027-06-06") },
          { label: "Race day", price: "€77", covers: onDay("2027-06-13") },
          {
            label: "Race entry",
            price: "€112",
            covers: passFor("2027-06-12", "2027-06-13")
          }
        ],
        { raceDates: ["2027-06-12", "2027-06-13"] }
      )
    })
    expect(tickets.from).toMatchObject({ amount: 77, pass: null })
  })
})

describe("a multi-day total is never shown as a race-day price", () => {
  const tickets = build([
    {
      label: "Grandstand T10",
      price: "€520",
      covers: passFor("2027-06-04", "2027-06-06")
    }
  ])

  it("names the pass in the hero line and the from price", () => {
    expect(tickets.from?.pass).toBe("3-day pass")
    expect(heroTicketLine(tickets)).toEqual({
      long: "Tickets on sale · 3-day pass from €520",
      short: "On sale · 3-day pass from €520"
    })
  })

  it("names the pass in Cost for two", () => {
    expect(cost(tickets)).toContain(
      "Grandstand T10, 3-day pass: €1,040 for two."
    )
  })

  it("never calls any live race's pass price race-day entry", () => {
    let passes = 0
    for (const [slug, checked] of Object.entries(RACE_TICKET_STATUS)) {
      const lines = checked.prices?.lines ?? []
      const dates = lines.flatMap(line =>
        line.covers.kind === "day"
          ? [line.covers.date]
          : line.covers.kind === "pass"
            ? [...line.covers.dates]
            : []
      )
      if (dates.length === 0) continue
      const raceDay = checked.raceDates?.[0] ?? [...dates].sort().at(-1)!
      const live = buildRaceTickets({
        race: { slug, name: slug, date: `${raceDay}T00:00:00.000Z` },
        checked
      })
      const from = live.sellers
        .flatMap(seller => seller.products)
        .find(product => product.id === live.from?.productId)
      if (from?.coverage.kind !== "pass") continue
      passes += 1
      const hero = heroTicketLine(live)!
      expect(hero.long, slug).toContain(from.coverage.name)
      expect(hero.long, slug).not.toContain("race-day entry")
    }
    expect(passes).toBeGreaterThan(10)
  })
})

describe("unknown coverage is never race-day entry", () => {
  it("leaves out an unknown price even when it is the cheapest", () => {
    const tickets = build([
      { label: "Race day ticket", price: "€10", covers: unknownCoverage },
      { label: "Sunday", price: "€90", covers: onDay("2027-06-06") }
    ])
    expect(tickets.from).toMatchObject({ amount: 90 })
    expect(cost(tickets)).not.toContain("€20")
    expect(tickets.offerCount).toBe(1)
  })
})

describe("concession fares never set a headline price", () => {
  it("shows none when only a child fare admits on race day", () => {
    const tickets = build([
      { label: "Child under 12", price: "€5", covers: onDay("2027-06-06") }
    ])
    expect(tickets.from).toBeNull()
    expect(tickets.featuredProductId).toBeNull()
    expect(cost(tickets)).toContain("Not published yet")
  })
})

describe("stored ticket rows", () => {
  const row = (title: string, daysIncluded: unknown): TicketRowInput => ({
    id: 1,
    title,
    availability: "available",
    daysIncluded,
    resellerUrl: "https://tickets.example.com/row",
    currentPrice: { price: 300, currency: "€" }
  })
  const from = (title: string, days: unknown) =>
    buildRaceTickets({ race: RACE, rows: [row(title, days)] }).from

  it("reads days_included", () => {
    expect(from("Grandstand K", { sunday: true })).toMatchObject({
      pass: null
    })
    expect(
      from("Grandstand K", { friday: true, saturday: true, sunday: true })
    ).toMatchObject({ pass: "3-day pass" })
    expect(from("Grandstand K", { friday: true })).toBeNull()
  })

  it("does not guess when days_included is empty or contradicts the title", () => {
    expect(from("Sunday grandstand, race weekend", {})).toBeNull()
    expect(from("Friday grandstand", { sunday: true })).toBeNull()
    expect(
      from("Grandstand, 3 days", {
        thursday: true,
        friday: true,
        saturday: true,
        sunday: true
      })
    ).toBeNull()
  })

  it("places the weekdays in the week that ends on race day", () => {
    expect(
      coverageFromStoredDays({
        title: "Weekend",
        days: ["saturday", "sunday"],
        raceDates: ["2027-06-06"]
      })
    ).toEqual({
      kind: "pass",
      name: "2-day pass",
      dates: ["2027-06-05", "2027-06-06"]
    })
  })
})

describe("the recorded coverage agrees with each line's own wording", () => {
  const weekdays = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday"
  ]
  const weekday = (date: string) =>
    weekdays[new Date(`${date}T00:00:00Z`).getUTCDay()]

  it("matches named weekdays and day counts", () => {
    for (const [slug, checked] of Object.entries(RACE_TICKET_STATUS)) {
      for (const line of checked.prices?.lines ?? []) {
        const { covers, label } = line
        if (covers.kind === "unknown") continue
        const dates = covers.kind === "day" ? [covers.date] : covers.dates
        const days = dates.map(weekday)
        for (const day of weekdays) {
          if (new RegExp(`\\b${day}\\b`, "i").test(label)) {
            expect(days, `${slug}: ${label}`).toContain(day)
          }
        }
        const count = /\b(three|four|3|4)[- ]days?\b/i.exec(label)?.[1]
        if (count) {
          expect(dates.length, `${slug}: ${label}`).toBe(
            /three|3/i.test(count) ? 3 : 4
          )
        }
        if (covers.kind === "pass") expect(dates.length).toBeGreaterThan(1)
      }
    }
  })

  it("builds ranges and spots a name that already says it is several days", () => {
    expect(dateRange("2027-07-30", "2027-08-01")).toEqual([
      "2027-07-30",
      "2027-07-31",
      "2027-08-01"
    ])
    expect(statesMultiDay("Grandstand, Friday to Sunday")).toBe(true)
    expect(statesMultiDay("Weekend general admission")).toBe(true)
    expect(statesMultiDay("Sunday pass, 7 grandstands")).toBe(false)
    expect(statesMultiDay("T10 grandstand")).toBe(false)
  })
})

/** The guard for one checked status entry: cheaper prices with no line. */
function missingFromLines(checked: RaceTicketStatusEntry): string[] {
  const prices = checked.prices
  if (!prices) return []
  const dates = prices.lines.flatMap(line =>
    line.covers.kind === "day"
      ? [line.covers.date]
      : line.covers.kind === "pass"
        ? [...line.covers.dates]
        : []
  )
  const raceDates = checked.raceDates ?? [[...dates].sort().at(-1) ?? ""]
  return unlistedCheaperPrices({
    texts: [prices.headline, prices.note],
    listed: prices.lines.map(line => line.price),
    raceDay: prices.lines
      .filter(
        line =>
          !isConcessionTicket(line.label) &&
          (parsePrice(line.price)?.amount ?? 0) > 0 &&
          admitsRaceDay({
            name: line.label,
            coverage: line.covers,
            raceDates
          })
      )
      .map(line => line.price),
    declared: prices.otherPrices?.map(other => other.price)
  })
}

describe("a cheaper race-day ticket cannot hide in free text", () => {
  // The Monaco 2027 data as it stood before the Rocher passes were listed.
  const before: RaceTicketStatusEntry = {
    ...entry([
      {
        label:
          "Friday pass, Grandstands B, K3-K6, N, O High, P, L, T High and T Low",
        price: "from €285",
        covers: onDay("2027-06-04")
      },
      {
        label: "Saturday pass, 10 grandstands",
        price: "from €660",
        covers: onDay("2027-06-05")
      },
      {
        label: "Sunday pass, 7 grandstands",
        price: "from €960",
        covers: onDay("2027-06-06")
      }
    ])
  }
  before.prices = {
    ...before.prices!,
    headline:
      "Single-day seats are on sale in 11 grandstands, from €285 for a Friday seat in Grandstand T Low",
    note: "General admission on the Rocher is on sale again on the F1 store: €60 on Friday (marked last tickets), €120 on Saturday and €240 on Sunday."
  }

  it("fails on Monaco as it was", () => {
    expect(missingFromLines(before)).toEqual(["€60", "€120", "€240"])
  })

  it("passes on Monaco now, with race-day entry from the Rocher", () => {
    const slug = "monaco-grand-prix-2027-f1-2027"
    const checked = RACE_TICKET_STATUS[slug]
    expect(missingFromLines(checked)).toEqual([])
    const tickets = buildRaceTickets({
      race: { slug, name: "Monaco Grand Prix", date: RACE.date },
      checked
    })
    expect(tickets.from).toMatchObject({ amount: 240, pass: null })
  })

  it("holds for every checked headline and note", () => {
    for (const [slug, checked] of Object.entries(RACE_TICKET_STATUS)) {
      expect(missingFromLines(checked), slug).toEqual([])
    }
  })

  it("holds for every IndyCar venue's price cards", () => {
    for (const venue of INDYCAR_VENUES) {
      const cards = venue.template?.priceCards ?? []
      const row = INDYCAR_2027_TRACKER.find(
        item => item.circuitSlug === venue.slug
      )
      if (!row) continue
      const mark = row.currency === "EUR" ? "€" : "US$"
      const price = (amount: number | null) =>
        amount === null ? "" : `${mark}${amount}`
      const missing = unlistedCheaperPrices({
        texts: cards.flatMap(card => [
          card.title,
          card.summary ?? "",
          card.foot ?? "",
          ...card.includes.map(item => item.text)
        ]),
        listed: cards.map(card => price(card.price)),
        raceDay: cards
          .filter(
            card =>
              !isConcessionTicket(card.title) &&
              admitsRaceDay({
                name: card.title,
                coverage: card.covers,
                raceDates: [row.raceDay]
              })
          )
          .map(card => price(card.price)),
        declared: cards.flatMap(card =>
          (card.mentions ?? []).map(other => other.price)
        )
      })
      expect(missing, venue.slug).toEqual([])
    }
  })
})

describe("pinned race-day figures from the live data", () => {
  const featured = (tickets: ReturnType<typeof buildRaceTickets>) =>
    tickets.sellers
      .flatMap(seller => seller.products)
      .find(product => product.id === tickets.featuredProductId)

  it("Le Mans 2027: race-day entry is the €77 Sunday ticket", () => {
    const slug = "24-hours-of-le-mans-2027-wec-2027"
    const tickets = buildRaceTickets({
      race: {
        slug,
        name: "24 Hours of Le Mans",
        date: "2027-06-12T00:00:00.000Z"
      },
      checked: RACE_TICKET_STATUS[slug]
    })

    expect(tickets.from).toMatchObject({ amount: 77, currency: "€" })
    expect(featured(tickets)?.name).toBe("Race day entry, Sunday June 13, 2027")
    expect(cost(tickets)).toMatch(/^Race day entry: €154 for two/)
  })

  it("Long Beach 2027: race-day entry is the US$115 Sunday ticket", () => {
    const slug = "grand-prix-of-long-beach-2027-indycar-2027"
    const venue = INDYCAR_VENUES.find(
      item => item.slug === "streets-of-long-beach"
    )!
    // The same lines the IndyCar race page builds from the venue's price cards.
    const tickets = buildRaceTickets({
      race: {
        slug,
        name: "Grand Prix of Long Beach",
        date: "2027-04-18T00:00:00.000Z"
      },
      checked: RACE_TICKET_STATUS[slug] ?? null,
      extraLines: venue.template!.priceCards.map(card => ({
        label: card.title,
        price: `${card.from ? "From " : ""}US$${card.price}`,
        covers: card.covers
      }))
    })

    expect(tickets.from).toMatchObject({ amount: 115, currency: "US$" })
    expect(featured(tickets)?.name).toBe("General admission, Sunday")
    expect(cost(tickets)).toMatch(/^General admission: US\$230 for two/)
  })
})
