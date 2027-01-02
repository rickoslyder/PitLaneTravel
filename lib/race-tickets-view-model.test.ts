import { describe, expect, it } from "vitest"
import {
  RACE_TICKET_STATUS,
  type RaceTicketPriceLine,
  type RaceTicketStatusEntry,
  type TicketCoverage
} from "@/data/race-ticket-status"
import { onDay, passFor, unknownCoverage } from "@/lib/ticket-coverage"
import {
  admitsRaceDay,
  buildRaceTickets,
  feeLine,
  heroTicketCta,
  heroTicketLine,
  parsePrice,
  raceTicketsForRace,
  sellerDisclosure,
  groupedAmount,
  isConcessionTicket,
  type TicketRowInput
} from "./race-tickets-view-model"

const INDY_RACE = {
  slug: "111th-running-of-the-indianapolis-500-2027-indycar-2027",
  name: "111th Running of the Indianapolis 500",
  // Sunday, May 30, 2027
  date: "2027-05-30T16:00:00.000Z",
  weekend_start: "2027-05-01T12:00:00.000Z",
  weekend_end: "2027-05-30T20:00:00.000Z"
}

const INDY_CHECKED: RaceTicketStatusEntry = {
  status: "on_sale",
  checkedOn: "2026-12-07",
  sellerUrl: "https://www.indianapolismotorspeedway.com",
  sellerName: "Indianapolis Motor Speedway"
}

const INDY_LINES = [
  {
    label: "General admission, Race Day",
    price: "US$55",
    covers: onDay("2027-05-30")
  },
  {
    label: "Reserved seat, Race Day",
    price: "From US$86",
    covers: onDay("2027-05-30")
  },
  { label: "Snake Pit wristband", price: "US$50", covers: onDay("2027-05-30") },
  {
    label: "Legends Day (May 29) general admission",
    price: "US$20",
    covers: onDay("2027-05-29")
  }
]

function row(over: Partial<TicketRowInput> & { id: number }): TicketRowInput {
  return {
    title: "Sunday grandstand",
    description: "",
    ticketType: "grandstand",
    availability: "available",
    daysIncluded: { sunday: true },
    resellerUrl: "https://tickets.example-circuit.com/sunday",
    currentPrice: { price: 120, currency: "€" },
    ...over
  }
}

describe("parsePrice", () => {
  it("reads the first price and keeps its currency prefix", () => {
    expect(parsePrice("US$55")).toMatchObject({ amount: 55, currency: "US$" })
    expect(parsePrice("€65")).toMatchObject({ amount: 65, currency: "€" })
    expect(parsePrice("CZK 2,340 (€98)")).toMatchObject({
      amount: 2340,
      currency: "CZK"
    })
    expect(parsePrice("From US$86")).toMatchObject({ amount: 86, from: true })
  })

  it("reads HUF amounts with their prefix", () => {
    expect(parsePrice("HUF 81,400")).toMatchObject({
      amount: 81400,
      currency: "HUF",
      text: "HUF 81,400"
    })
    expect(parsePrice("HUF 311,100")).toMatchObject({
      amount: 311100,
      currency: "HUF",
      text: "HUF 311,100"
    })
    expect(parsePrice("From HUF 81,400")).toMatchObject({
      amount: 81400,
      from: true
    })
  })

  it("returns null for anything it cannot read", () => {
    expect(parsePrice("Free")).toBeNull()
    expect(parsePrice("")).toBeNull()
    expect(parsePrice(null)).toBeNull()
  })
})

describe("admitsRaceDay", () => {
  const sunday = ["2027-05-30"]

  it("takes the days from the coverage, not from the name", () => {
    const admits = (covers: TicketCoverage, name = "Orange zone") =>
      admitsRaceDay({ name, coverage: covers, raceDates: sunday })
    expect(admits(onDay("2027-05-30"))).toBe(true)
    expect(admits(onDay("2027-05-28"))).toBe(false)
    expect(admits(passFor("2027-05-28", "2027-05-30"))).toBe(true)
    expect(admits(passFor("2027-05-28", "2027-05-29"))).toBe(false)
    expect(admits(onDay("2027-05-28"), "Sunday grandstand")).toBe(false)
  })

  it("never counts unknown coverage, whatever the name says", () => {
    for (const name of [
      "Sunday race day grandstand",
      "Weekend general admission",
      "General admission, 3 days",
      "Gate"
    ]) {
      expect(
        admitsRaceDay({ name, coverage: unknownCoverage, raceDates: sunday }),
        name
      ).toBe(false)
    }
  })

  it("leaves out add-ons even when they are sold for race day", () => {
    for (const name of [
      "Snake Pit wristband",
      "Camper access",
      "Moto Camp A, one person with a tent, three nights",
      "Sunday paddock"
    ]) {
      expect(
        admitsRaceDay({
          name,
          coverage: onDay("2027-05-30"),
          raceDates: sunday
        }),
        name
      ).toBe(false)
    }
  })
})

describe("the Indianapolis 500", () => {
  const tickets = buildRaceTickets({
    race: INDY_RACE,
    checked: INDY_CHECKED,
    extraLines: INDY_LINES
  })

  it("is buy now, with the checked seller holding the button", () => {
    expect(tickets.state).toBe("buy_now")
    expect(tickets.primary?.displayName).toBe("Indianapolis Motor Speedway")
    expect(tickets.primary?.finalDomain).toBe("indianapolismotorspeedway.com")
  })

  it("counts only race-day admission in the from price", () => {
    expect(tickets.from).toMatchObject({ amount: 55, text: "US$55" })
    expect(tickets.offerCount).toBe(2)
    expect(tickets.layout).toBe("few")
    const products = tickets.primary!.products
    const byName = (name: RegExp) => products.find(p => name.test(p.name))!
    expect(byName(/Snake Pit/).admitsRaceDay).toBe(false)
    expect(byName(/Legends Day/).admitsRaceDay).toBe(false)
  })

  it("never lets a US$20 pass or a US$50 wristband set the from price", () => {
    const cheapAddOnsOnly = buildRaceTickets({
      race: INDY_RACE,
      checked: INDY_CHECKED,
      extraLines: [INDY_LINES[2], INDY_LINES[3]]
    })
    expect(cheapAddOnsOnly.from).toBeNull()
    expect(cheapAddOnsOnly.offerCount).toBe(0)
    expect(cheapAddOnsOnly.layout).toBe("none")
  })

  it("is a month-long calendar with one race day", () => {
    expect(tickets.flags.monthLong).toBe(true)
    expect(tickets.flags.singleDay).toBe(false)
  })

  it("writes the cost for two for each tier, before fees", () => {
    const cost = tickets.gift.find(cell => cell.key === "cost")!
    expect(cost.unknown).toBe(false)
    expect(cost.text).toContain("General admission: US$110 for two.")
    expect(cost.text).toContain("Reserved seat: from US$172 for two.")
    expect(cost.text).toContain("Before fees.")
  })
})

describe("featured tier and the red button", () => {
  it("never features a sold-out tier", () => {
    const tickets = buildRaceTickets({
      race: INDY_RACE,
      rows: [
        row({
          id: 1,
          title: "Sunday race day grandstand",
          availability: "sold_out",
          currentPrice: { price: 80, currency: "$" }
        }),
        row({
          id: 2,
          title: "Sunday race day general admission",
          availability: "limited",
          currentPrice: { price: 95, currency: "$" }
        })
      ]
    })
    expect(tickets.state).toBe("buy_now")
    expect(tickets.featuredProductId).toBe("row-2")
    expect(tickets.from).toMatchObject({ amount: 95 })
    const soldOut = tickets.sellers[0].products.find(p => p.id === "row-1")!
    expect(soldOut.featured).toBe(false)
  })

  it("is not red anywhere when every tier is sold out", () => {
    const tickets = buildRaceTickets({
      race: INDY_RACE,
      rows: [
        row({ id: 1, availability: "sold_out" }),
        row({
          id: 2,
          availability: "sold_out",
          title: "Sunday general admission"
        })
      ]
    })
    expect(tickets.state).toBe("sold_out")
    expect(tickets.primary).toBeNull()
    expect(tickets.featuredProductId).toBeNull()
    expect(tickets.from).toBeNull()
    expect(heroTicketCta(tickets.state)).toEqual({
      label: "See ticket options",
      tone: "ink"
    })
  })
})

describe("a sold-out check", () => {
  const PORTUGAL_RACE = {
    slug: "portuguese-grand-prix-2027-f1-2027",
    name: "Portuguese Grand Prix",
    date: "2027-06-20T13:00:00.000Z",
    weekend_start: "2027-06-18T09:00:00.000Z",
    weekend_end: "2027-06-20T15:00:00.000Z"
  }
  const portugal = RACE_TICKET_STATUS[PORTUGAL_RACE.slug]
  // A travel package the circuit still lists, from another seller.
  const packageRow = row({
    id: 7,
    title: "Travel package",
    availability: "available",
    resellerUrl: "https://packages.example-travel.com/portugal"
  })

  it("is the checked state for the Portugal race in the repo data", () => {
    expect(portugal?.status).toBe("sold_out")
  })

  it("keeps the hero sold out when a stored row from another seller is still open", () => {
    const tickets = raceTicketsForRace({
      race: PORTUGAL_RACE,
      rows: [packageRow],
      checked: portugal ?? null,
      storeOffer: null,
      finished: false
    })
    expect(tickets.state).toBe("sold_out")
    expect(tickets.primary).toBeNull()
    expect(tickets.from).toBeNull()
    expect(heroTicketLine(tickets)).toEqual({
      long: "Tickets sold out",
      short: "Sold out"
    })
    expect(heroTicketCta(tickets.state)).toEqual({
      label: "See ticket options",
      tone: "ink"
    })
  })

  it("leaves an on-sale check with an open row from another seller as it was", () => {
    const tickets = raceTicketsForRace({
      race: PORTUGAL_RACE,
      rows: [packageRow],
      checked: { ...(portugal as RaceTicketStatusEntry), status: "on_sale" },
      storeOffer: null,
      finished: false
    })
    expect(tickets.state).toBe("buy_now")
  })

  it("every race the checked data marks sold out has a sold-out hero", () => {
    const soldOut = Object.entries(RACE_TICKET_STATUS).filter(
      ([, entry]) => entry.status === "sold_out"
    )
    expect(soldOut.map(([slug]) => slug)).toEqual([PORTUGAL_RACE.slug])
    for (const [slug, entry] of soldOut) {
      const tickets = raceTicketsForRace({
        race: { ...PORTUGAL_RACE, slug },
        rows: [packageRow],
        checked: entry,
        storeOffer: null,
        finished: false
      })
      expect(tickets.state, slug).toBe("sold_out")
    }
  })
})

describe("split sellers", () => {
  const australia: RaceTicketStatusEntry = {
    status: "on_sale",
    checkedOn: "2026-12-17",
    sellerUrl: "https://www.grandprix.com.au/en/tickets",
    sellerName: "Official Australian Grand Prix ticket page",
    replacesStoredListing: true,
    prices: {
      headline: "From A$130",
      lines: [
        {
          label: "General admission, race day",
          price: "A$130",
          covers: onDay("2027-03-14")
        }
      ],
      note: "Prices include booking fees."
    }
  }

  it("lets the seller that is on sale hold the button and quiets the closed one", () => {
    const tickets = buildRaceTickets({
      race: {
        slug: "australian-grand-prix-2027-f1-2027",
        name: "Australian Grand Prix",
        date: "2027-03-14T05:00:00.000Z"
      },
      checked: australia,
      rows: [
        row({
          id: 9,
          title: "Sunday general admission",
          availability: "not_on_sale",
          resellerUrl: "https://tickets.formula1.com/en/f1-australia"
        })
      ]
    })
    expect(tickets.state).toBe("buy_now")
    expect(tickets.primary?.displayName).toBe(
      "Official Australian Grand Prix ticket page"
    )
    expect(tickets.closedSellers).toEqual([
      {
        displayName: "Official F1 ticket store",
        line: "Official F1 ticket store: closed (checked December 17, 2026)"
      }
    ])
    expect(tickets.from).toMatchObject({ amount: 130, currency: "A$" })
    expect(tickets.gift.find(cell => cell.key === "cost")!.text).toContain(
      "Fees included."
    )
  })
})

describe("races that are not on sale", () => {
  const raceOne = {
    slug: "zandvoort-e-prix-2027-race-1-formula-e-2027",
    name: "Zandvoort E-Prix Race 1",
    date: "2027-06-19T13:00:00.000Z"
  }

  it("is ink, not red, when only register interest exists", () => {
    const tickets = buildRaceTickets({
      race: raceOne,
      checked: {
        status: "register_interest",
        checkedOn: "2026-12-17",
        sellerUrl: "https://www.fiaformulae.com/en/tickets",
        sellerName: "Official Formula E ticket page"
      }
    })
    expect(tickets.state).toBe("not_on_sale")
    expect(tickets.primary).toBeNull()
    expect(tickets.sellers[0].action).toBe("register")
    expect(heroTicketCta(tickets.state)).toEqual({
      label: "How to get tickets",
      tone: "ink"
    })
    expect(tickets.sellers[0].disclosure).toContain(
      "Formula E hands you on to a local official ticket office to pay."
    )
    expect(tickets.flags.doubleHeader).toEqual({ part: 1, of: 2 })
  })

  it("keeps the waitlist state and its seller", () => {
    const tickets = buildRaceTickets({
      race: {
        slug: "abu-dhabi-grand-prix-2027-f1-2027",
        name: "Abu Dhabi Grand Prix",
        date: "2027-12-05T13:00:00.000Z"
      },
      checked: {
        status: "waitlist",
        checkedOn: "2026-12-15",
        sellerUrl: "https://ticketing.formula1.com/abu-dhabi/",
        sellerName: "Official F1 ticket store"
      }
    })
    expect(tickets.state).toBe("waitlist")
    expect(tickets.sellers[0].action).toBe("waitlist")
    expect(tickets.sellers[0].href).toBe(
      "https://ticketing.formula1.com/abu-dhabi/"
    )
    expect(heroTicketCta(tickets.state)?.tone).toBe("ink")
  })

  it("has no button and no invented seller when the data holds nothing", () => {
    const tickets = buildRaceTickets({ race: raceOne })
    expect(tickets.state).toBe("unknown")
    expect(tickets.sellers).toEqual([])
    expect(tickets.layout).toBe("none")
    expect(heroTicketCta(tickets.state)).toBeNull()
  })
})

describe("disclosure beside every buy button", () => {
  it("is built from data: the domain and the kind of seller", () => {
    expect(
      sellerDisclosure({
        finalDomain: "indianapolismotorspeedway.com",
        kind: "official",
        monetised: false
      })
    ).toBe(
      "Opens indianapolismotorspeedway.com. Official seller. PitLane Travel doesn't sell tickets or earn from this link."
    )
    expect(
      sellerDisclosure({
        finalDomain: "p1travel.com",
        kind: "partner",
        monetised: true
      })
    ).toBe(
      "Opens p1travel.com. Partner link: we may earn a commission. Your price is the same."
    )
    expect(
      sellerDisclosure({
        finalDomain: "resale.example",
        kind: "authorised_reseller",
        monetised: false
      })
    ).toBe(
      "Opens resale.example. Authorised reseller. Prices may differ from face value."
    )
  })

  it("marks a Partnerize link as a partner link and reads the merchant from it", () => {
    const tickets = buildRaceTickets({
      race: INDY_RACE,
      rows: [
        row({
          id: 4,
          title: "Sunday race day grandstand",
          resellerUrl:
            "https://p1travel.prf.hn/click/camref:1100l5Hnf/destination:https%3A%2F%2Fwww.p1travel.com%2Fgrand-prix"
        })
      ]
    })
    const seller = tickets.sellers[0]
    expect(seller.monetised).toBe(true)
    expect(seller.kind).toBe("partner")
    expect(seller.partnerName).toBe("P1 Travel")
    expect(seller.finalDomain).toBe("p1travel.com")
    expect(seller.disclosure).toContain("we may earn a commission")
    expect(seller.href).toBe("/go/4")
    expect(seller.rel).toContain("sponsored")
  })

  it("keeps label, domain and disclosure from the same data", () => {
    const tickets = buildRaceTickets({
      race: INDY_RACE,
      checked: INDY_CHECKED
    })
    const seller = tickets.sellers[0]
    expect(seller.href).toContain(seller.finalDomain!)
    expect(seller.disclosure).toContain(`Opens ${seller.finalDomain}.`)
  })
})

describe("the gift block", () => {
  it("always has six cells and says what is not known", () => {
    const tickets = buildRaceTickets({ race: INDY_RACE })
    expect(tickets.gift).toHaveLength(6)
    const keys = tickets.gift.map(cell => cell.key)
    expect(keys).toEqual([
      "cost",
      "pay",
      "delivery",
      "transfer",
      "kids",
      "access"
    ])
    const cost = tickets.gift[0]
    expect(cost.unknown).toBe(true)
    expect(cost.text).toBe(
      "Not published yet. We'll show it here once the seller lists prices."
    )
  })

  it("names the seller in the unknown wording", () => {
    const tickets = buildRaceTickets({
      race: INDY_RACE,
      checked: INDY_CHECKED
    })
    const byKey = Object.fromEntries(tickets.gift.map(c => [c.key, c.text]))
    expect(byKey.delivery).toBe(
      "Not published yet. Check Indianapolis Motor Speedway's ticket terms."
    )
    expect(byKey.transfer).toBe(
      "Not published. Ask Indianapolis Motor Speedway before buying for someone else."
    )
    expect(byKey.pay).toBe("You pay Indianapolis Motor Speedway directly.")
  })

  it("uses Two races in place of Accessible seating on a double-header", () => {
    const tickets = buildRaceTickets({
      race: {
        slug: "berlin-e-prix-2027-race-2-formula-e-2027",
        name: "Berlin E-Prix Race 2",
        date: "2027-05-15T13:00:00.000Z"
      }
    })
    expect(tickets.gift.map(cell => cell.key)).toEqual([
      "cost",
      "pay",
      "delivery",
      "transfer",
      "kids",
      "two-races"
    ])
  })
})

describe("race states", () => {
  const base = {
    slug: "example-grand-prix-2027",
    name: "Example Grand Prix",
    date: "2027-06-06T13:00:00.000Z"
  }

  it("puts finished, cancelled and postponed ahead of any seller status", () => {
    const on = {
      checked: INDY_CHECKED,
      extraLines: INDY_LINES
    }
    expect(buildRaceTickets({ race: base, finished: true, ...on }).state).toBe(
      "finished"
    )
    expect(
      buildRaceTickets({ race: { ...base, status: "cancelled" }, ...on }).state
    ).toBe("cancelled")
    expect(
      buildRaceTickets({ race: { ...base, status: "postponed" }, ...on }).state
    ).toBe("postponed")
    expect(heroTicketCta("finished")).toBeNull()
    expect(heroTicketCta("cancelled")).toBeNull()
    expect(heroTicketCta("postponed")).toBeNull()
  })

  it("flags a single-day race, a first edition and unpublished times", () => {
    const tickets = buildRaceTickets({
      race: { ...base, weekend_start: base.date, weekend_end: base.date },
      firstEdition: true,
      sessionsPublished: false
    })
    expect(tickets.flags.singleDay).toBe(true)
    expect(tickets.flags.monthLong).toBe(false)
    expect(tickets.flags.firstEdition).toBe(true)
    expect(tickets.flags.timesNotPublished).toBe(true)
  })

  it("takes the on-sale date only from a checked source", () => {
    expect(buildRaceTickets({ race: base }).onSaleDate).toBeNull()
    expect(
      buildRaceTickets({
        race: base,
        checked: {
          status: "coming_soon",
          checkedOn: "2026-12-15",
          sellerUrl: "https://example.com/tickets",
          sellerName: "Example ticket office",
          onSaleDate: "2027-01-15"
        }
      }).onSaleDate
    ).toBe("2027-01-15")
  })
})

describe("layout by number of available admission products", () => {
  const lines = (count: number) =>
    Array.from({ length: count }, (_, index) => ({
      label: `Race day zone ${index + 1}`,
      price: `US$${50 + index}`,
      covers: onDay("2027-05-30")
    }))
  const layout = (count: number) =>
    buildRaceTickets({
      race: INDY_RACE,
      checked: INDY_CHECKED,
      extraLines: lines(count).map(line => ({
        ...line,
        label: `${line.label} general admission`
      }))
    }).layout

  it("maps 0, 1, 2 to 3, 4 to 6 and 7 or more", () => {
    expect(layout(0)).toBe("none")
    expect(layout(1)).toBe("single")
    expect(layout(2)).toBe("few")
    expect(layout(3)).toBe("few")
    expect(layout(4)).toBe("several")
    expect(layout(6)).toBe("several")
    expect(layout(7)).toBe("many")
  })
})

describe("feeLine", () => {
  it("quotes the seller's sentence or says fees are not published", () => {
    expect(feeLine("Prices include service costs. Children free.")).toBe(
      "Prices include service costs."
    )
    expect(feeLine("Children free.")).toBe("Fees not published.")
    expect(feeLine(null)).toBe("Fees not published.")
  })
})

describe("raceTicketsForRace", () => {
  it("ignores the checked status and the store once the race has finished", () => {
    const live = raceTicketsForRace({
      race: INDY_RACE,
      rows: [],
      checked: INDY_CHECKED,
      storeOffer: null,
      finished: false
    })
    expect(live.state).toBe("buy_now")
    const done = raceTicketsForRace({
      race: INDY_RACE,
      rows: [],
      checked: INDY_CHECKED,
      storeOffer: { href: "https://tickets.motogp.com/en/", label: "Store" },
      finished: true
    })
    expect(done.state).toBe("finished")
    expect(done.sellers).toEqual([])
  })
})

describe("heroTicketLine", () => {
  it("is null when the data holds nothing", () => {
    const tickets = buildRaceTickets({
      race: {
        slug: "zandvoort-e-prix-2027-race-1-formula-e-2027",
        name: "Zandvoort E-Prix Race 1",
        date: "2027-06-19T13:00:00.000Z"
      }
    })
    expect(heroTicketLine(tickets)).toBeNull()
  })

  it("names the seller on a waitlist and the date or its absence when not on sale", () => {
    const waitlist = buildRaceTickets({
      race: {
        slug: "abu-dhabi-grand-prix-2027-f1-2027",
        name: "Abu Dhabi Grand Prix",
        date: "2027-12-05T13:00:00.000Z"
      },
      checked: {
        status: "waitlist",
        checkedOn: "2026-12-15",
        sellerUrl: "https://ticketing.formula1.com/abu-dhabi/",
        sellerName: "Official F1 ticket store"
      }
    })
    expect(heroTicketLine(waitlist)).toEqual({
      long: expect.stringMatching(/^Waitlist open at /),
      short: "Waitlist open"
    })

    const register = buildRaceTickets({
      race: {
        slug: "zandvoort-e-prix-2027-race-1-formula-e-2027",
        name: "Zandvoort E-Prix Race 1",
        date: "2027-06-19T13:00:00.000Z"
      },
      checked: {
        status: "register_interest",
        checkedOn: "2026-12-17",
        sellerUrl: "https://www.fiaformulae.com/en/tickets",
        sellerName: "Official Formula E ticket page"
      }
    })
    const line = heroTicketLine(register)
    expect(line?.long).toMatch(/on sale|Not on general sale yet/)
    expect(line?.short).toBe(line?.long)
  })
})

describe("groupedAmount", () => {
  it("groups thousands with or without cents", () => {
    expect(groupedAmount(1043.71)).toBe("1,043.71")
    expect(groupedAmount(2087)).toBe("2,087")
    expect(groupedAmount(55)).toBe("55")
    expect(groupedAmount(86.5)).toBe("86.50")
  })
})

describe("adult fares set the headline price", () => {
  const RACE = {
    slug: "austrian-grand-prix-2027-f1-2027",
    name: "Austrian Grand Prix",
    // Sunday, July 4, 2027
    date: "2027-07-04T13:00:00.000Z",
    weekend_start: "2027-07-02T08:00:00.000Z",
    weekend_end: "2027-07-04T16:00:00.000Z"
  }
  const CHECKED: RaceTicketStatusEntry = {
    status: "on_sale",
    checkedOn: "2026-12-07",
    sellerUrl: "https://tickets.formula1.com",
    sellerName: "F1 Store"
  }
  const featuredName = (lines: RaceTicketPriceLine[]) => {
    const tickets = buildRaceTickets({
      race: RACE,
      checked: CHECKED,
      extraLines: lines
    })
    const product = tickets.sellers
      .flatMap(seller => seller.products)
      .find(item => item.id === tickets.featuredProductId)
    return { tickets, name: product?.name ?? null }
  }
  const costText = (tickets: ReturnType<typeof buildRaceTickets>) =>
    tickets.gift.find(cell => cell.key === "cost")!.text

  it("recognises child, junior, youth and reduced or disability lines", () => {
    for (const name of [
      "T3 grandstand, child under 15",
      "General admission, children aged 12 and under",
      "Junior grandstand",
      "Youth general admission",
      "General admission, reduced (disability badge)",
      "Grandstand, wheelchair space",
      "Disabled access, general admission",
      "Concession general admission"
    ]) {
      expect(isConcessionTicket(name), name).toBe(true)
    }
    for (const name of [
      "General admission, 3 days",
      "T3 grandstand, adult",
      "T3 grandstand, adult, 3 days",
      "Reduced view grandstand",
      "Bronze general admission, Sunday"
    ]) {
      expect(isConcessionTicket(name), name).toBe(false)
    }
  })

  it("picks an adult fare for Best available and Cost for two, as on Austria 2027", () => {
    const austria = RACE_TICKET_STATUS["austrian-grand-prix-2027-f1-2027"]
    const lines = austria?.prices?.lines ?? []
    expect(lines.map(line => line.label)).toEqual([
      "T10 grandstand, adult, 3 days",
      "T10 grandstand, reduced (disability badge), 3 days",
      "T10 grandstand, child under 15, 3 days",
      "T9 grandstand, adult, 3 days",
      "T9 grandstand, reduced (disability badge), 3 days",
      "T9 grandstand, child under 15, 3 days",
      "T3 grandstand, adult, 3 days",
      "T3 grandstand, reduced (disability badge), 3 days"
    ])
    expect(isConcessionTicket("T3 grandstand, adult, 3 days")).toBe(false)
    expect(
      isConcessionTicket("T3 grandstand, reduced (disability badge), 3 days")
    ).toBe(true)
    expect(isConcessionTicket("T3 grandstand, child under 15, 3 days")).toBe(
      true
    )

    const tickets = raceTicketsForRace({
      race: { ...RACE, date: "2027-07-11T13:00:00.000Z" },
      rows: [],
      checked: austria,
      storeOffer: null,
      finished: false
    })
    const products = tickets.sellers.flatMap(seller => seller.products)
    const featured = products.find(
      product => product.id === tickets.featuredProductId
    )
    expect(featured?.name).toBe("T10 grandstand, adult, 3 days")
    expect(featured?.priceText).toBe("€520")
    expect(products.map(product => product.name)).toEqual(
      expect.arrayContaining([
        "T3 grandstand, reduced (disability badge), 3 days",
        "T10 grandstand, child under 15, 3 days"
      ])
    )
    expect(products.map(product => product.name)).not.toContain(
      "T3 grandstand, child under 15, 3 days"
    )
    expect(products.filter(product => product.featured)).toHaveLength(1)

    const cost = costText(tickets)
    expect(cost).toContain("T10 grandstand, 3-day pass: €1,040 for two.")
    // Child €42 × 2 and reduced €330 × 2 must not set Cost for two.
    expect(cost).not.toContain("€84")
    expect(cost).not.toContain("€660")
    expect(cost).not.toMatch(/child|reduced|disab/i)
  })

  it.each([
    {
      slug: "british-grand-prix-2027-f1-2027",
      name: "British Grand Prix",
      // Sunday, July 4, 2027
      date: "2027-07-04T13:00:00.000Z",
      weekend_start: "2027-07-02T08:00:00.000Z",
      weekend_end: "2027-07-04T16:00:00.000Z",
      from: "£635",
      forTwo: "£1,270"
    },
    {
      slug: "italian-grand-prix-2027-f1-2027",
      name: "Italian Grand Prix",
      // Sunday, September 5, 2027
      date: "2027-09-05T13:00:00.000Z",
      weekend_start: "2027-09-03T08:00:00.000Z",
      weekend_end: "2027-09-05T16:00:00.000Z",
      from: "€899",
      forTwo: "€1,798"
    }
  ])(
    "counts the checked grandstand lines for $slug: From $from and Cost for two $forTwo",
    ({ from, forTwo, ...race }) => {
      const checked = RACE_TICKET_STATUS[race.slug]
      expect(checked).toBeDefined()
      const lines = checked!.prices?.lines ?? []
      expect(lines.length).toBeGreaterThan(0)
      // Each line names a "grandstand", so it counts as race-day admission.
      for (const line of lines) {
        expect(line.label, line.label).toMatch(/\bgrandstand\b/)
      }

      const tickets = buildRaceTickets({ race, checked, rows: [] })
      const products = tickets.sellers.flatMap(seller => seller.products)
      expect(products.length).toBe(lines.length)
      for (const product of products) {
        expect(product.admitsRaceDay, product.name).toBe(true)
      }
      expect(tickets.from?.text).toBe(from)
      expect(costText(tickets)).toContain(`${forTwo} for two`)
    }
  )

  it("counts the Rocher general admission lines for Monaco 2027: From €240, the Sunday Rocher pass featured", () => {
    // Sunday, June 6, 2027. The F1 store lists Rocher general admission again
    // (€60 / €120 / €240): the cheapest race-day admission, below every grandstand.
    const checked = RACE_TICKET_STATUS["monaco-grand-prix-2027-f1-2027"]
    expect(checked).toBeDefined()
    const lines = checked!.prices?.lines ?? []
    expect(lines.map(line => line.label).slice(0, 3)).toEqual([
      "Rocher general admission, Friday",
      "Rocher general admission, Saturday",
      "Rocher general admission, Sunday"
    ])

    const tickets = raceTicketsForRace({
      race: {
        slug: "monaco-grand-prix-2027-f1-2027",
        name: "Monaco Grand Prix",
        date: "2027-06-06T13:00:00.000Z",
        weekend_start: "2027-06-04T08:00:00.000Z",
        weekend_end: "2027-06-06T16:00:00.000Z"
      },
      rows: [],
      checked,
      storeOffer: null,
      finished: false
    })
    const products = tickets.sellers.flatMap(seller => seller.products)
    expect(products.length).toBe(lines.length)
    expect(
      products.find(
        product => product.name === "Rocher general admission, Friday"
      )?.admitsRaceDay
    ).toBe(false)
    expect(
      products.find(
        product => product.name === "Rocher general admission, Sunday"
      )?.admitsRaceDay
    ).toBe(true)
    expect(tickets.from?.text).toBe("€240")
    expect(costText(tickets)).toContain("€480 for two")
    const featured = products.find(
      product => product.id === tickets.featuredProductId
    )
    expect(featured?.name).toBe("Rocher general admission, Sunday")
    expect(products.filter(product => product.featured)).toHaveLength(1)
    // The hero's two strings, as the Monaco page printed €960 before the lines.
    expect(tickets.state).toBe("buy_now")
    expect(heroTicketLine(tickets)).toEqual({
      long: "Tickets on sale · race-day entry from €240",
      short: "On sale · entry from €240"
    })
  })

  it("keeps child and reduced lines in the product list, but never features them", () => {
    const { tickets, name } = featuredName([
      {
        label: "T3 grandstand, child under 15",
        price: "US$44.82",
        covers: onDay("2027-07-04")
      },
      {
        label: "General admission, reduced (disability badge)",
        price: "US$105.65",
        covers: onDay("2027-07-04")
      },
      {
        label: "General admission, 3 days",
        price: "US$212.37",
        covers: passFor("2027-07-02", "2027-07-04")
      },
      {
        label: "T3 grandstand, adult",
        price: "US$704.35",
        covers: onDay("2027-07-04")
      }
    ])
    expect(name).toBe("General admission, 3 days")
    const products = tickets.sellers.flatMap(seller => seller.products)
    expect(products.map(product => product.name)).toEqual(
      expect.arrayContaining([
        "T3 grandstand, child under 15",
        "General admission, reduced (disability badge)"
      ])
    )
    expect(products.filter(product => product.featured)).toHaveLength(1)
    expect(tickets.offerCount).toBe(4)
  })

  it("leaves out child, junior and youth lines from Cost for two", () => {
    const { tickets } = featuredName([
      {
        label: "Junior grandstand",
        price: "US$20",
        covers: onDay("2027-07-04")
      },
      {
        label: "Youth general admission",
        price: "US$15",
        covers: onDay("2027-07-04")
      },
      {
        label: "General admission, 3 days",
        price: "US$200",
        covers: passFor("2027-07-02", "2027-07-04")
      },
      {
        label: "T3 grandstand, adult",
        price: "US$700",
        covers: onDay("2027-07-04")
      }
    ])
    const cost = costText(tickets)
    expect(cost).toContain("General admission, 3-day pass: US$400 for two.")
    expect(cost).toContain("T3 grandstand: US$1,400 for two.")
    expect(cost).not.toMatch(/Junior|Youth/)
  })

  it("is unchanged when every line is an adult fare", () => {
    const { tickets, name } = featuredName([
      {
        label: "General admission, Race Day",
        price: "US$55",
        covers: onDay("2027-07-04")
      },
      {
        label: "Reserved seat, Race Day",
        price: "From US$86",
        covers: onDay("2027-07-04")
      }
    ])
    expect(name).toBe("General admission, Race Day")
    expect(costText(tickets)).toContain("General admission: US$110 for two.")
    expect(costText(tickets)).toContain("Reserved seat: from US$172 for two.")
  })

  it("keeps child, junior, youth and reduced fares out of the from price", () => {
    const { tickets } = featuredName([
      {
        label: "General admission, child under 15",
        price: "€42",
        covers: onDay("2027-07-04")
      },
      { label: "Junior grandstand", price: "€55", covers: onDay("2027-07-04") },
      {
        label: "Youth general admission",
        price: "€60",
        covers: onDay("2027-07-04")
      },
      {
        label: "General admission, reduced (disability badge)",
        price: "€330",
        covers: onDay("2027-07-04")
      },
      {
        label: "Grandstand, wheelchair space",
        price: "€100",
        covers: onDay("2027-07-04")
      },
      {
        label: "General admission, 3 days",
        price: "€660",
        covers: passFor("2027-07-02", "2027-07-04")
      }
    ])
    expect(tickets.from).toMatchObject({
      text: "€660",
      amount: 660,
      currency: "€"
    })
    const featured = tickets.sellers
      .flatMap(seller => seller.products)
      .find(product => product.id === tickets.featuredProductId)
    expect(tickets.from?.productId).toBe(featured?.id)
  })

  it("shows the adult fare in from on Austria 2027, not the child fare", () => {
    const austria = RACE_TICKET_STATUS["austrian-grand-prix-2027-f1-2027"]
    const tickets = raceTicketsForRace({
      race: { ...RACE, date: "2027-07-11T13:00:00.000Z" },
      rows: [],
      checked: austria,
      storeOffer: null,
      finished: false
    })
    expect(tickets.from).toMatchObject({
      text: "€520",
      amount: 520,
      currency: "€"
    })
  })

  it("shows no headline price when a race lists only concession lines", () => {
    const { tickets, name } = featuredName([
      {
        label: "General admission, child under 12",
        price: "US$10",
        covers: onDay("2027-07-04")
      },
      {
        label: "Grandstand, reduced (disability badge)",
        price: "US$90",
        covers: onDay("2027-07-04")
      }
    ])
    expect(tickets.state).toBe("buy_now")
    expect(name).toBeNull()
    expect(tickets.from).toBeNull()
    expect(costText(tickets)).toContain("Not published yet")
  })

  it("does not crash when the concession line has no readable price", () => {
    const { tickets, name } = featuredName([
      {
        label: "General admission, child under 12",
        price: "Free",
        covers: onDay("2027-07-04")
      },
      {
        label: "General admission, 3 days",
        price: "US$212.37",
        covers: passFor("2027-07-02", "2027-07-04")
      }
    ])
    expect(name).toBe("General admission, 3 days")
    expect(costText(tickets)).toContain("US$424.74 for two.")
  })
})

describe("age-band and concession tiers never set the headline price", () => {
  const live = (slug: string, weekendStart: string, weekendEnd: string) => {
    const tickets = raceTicketsForRace({
      race: {
        slug,
        name: slug,
        date: weekendEnd,
        weekend_start: weekendStart,
        weekend_end: weekendEnd
      },
      rows: [],
      checked: RACE_TICKET_STATUS[slug],
      storeOffer: null,
      finished: false
    })
    const products = tickets.sellers.flatMap(seller => seller.products)
    const featured = products.find(
      product => product.id === tickets.featuredProductId
    )
    const cost = tickets.gift.find(cell => cell.key === "cost")!.text
    return { tickets, products, featured, cost }
  }

  it("Portugal MotoGP 2027: the ages 8 to 16 grandstand is not the headline", () => {
    const { tickets, products, featured, cost } = live(
      "grand-prix-of-portugal-2027-motogp-2027",
      "2027-10-01T09:00:00.000Z",
      "2027-10-03T15:00:00.000Z"
    )
    expect(tickets.from).toMatchObject({ amount: 155.78, text: "€155.78" })
    expect(featured?.amount).toBe(155.78)
    expect(featured?.name).toBe("Grandstand Portimão, Friday to Sunday")
    expect(tickets.from?.productId).toBe(featured?.id)
    expect(cost).toContain("Grandstand Portimão, 3-day pass: €311.56 for two.")
    expect(cost).not.toContain("171.90")
    expect(cost).not.toContain("85.95")
    // Still listed in full.
    expect(products.map(product => product.name)).toContain(
      "Main Grandstand, lower tier, ages 8 to 16"
    )
  })

  it("Spain MotoGP 2027: the ages 65 and over or 14 to 25 GA is not the headline", () => {
    const { tickets, products, featured, cost } = live(
      "grand-prix-of-spain-2027-motogp-2027",
      "2027-05-07T09:00:00.000Z",
      "2027-05-09T15:00:00.000Z"
    )
    expect(tickets.from).toMatchObject({ amount: 80.58, text: "€80.58" })
    expect(featured?.amount).toBe(80.58)
    expect(featured?.name).toBe("General admission, Friday to Sunday")
    expect(cost).toContain("General admission, 3-day pass: €161.16 for two.")
    expect(cost).not.toContain("59.09")
    expect(cost).not.toContain("118.18")
    expect(products.map(product => product.name)).toContain(
      "General admission, ages 65 and over or 14 to 25"
    )
  })

  it("Imola WEC 2027: the ages 13 to 24 and over 65 GA is not the headline", () => {
    const { tickets, products, featured, cost } = live(
      "6-hours-of-imola-2027-wec-2027",
      "2027-04-09T09:00:00.000Z",
      "2027-04-11T15:00:00.000Z"
    )
    // Not the concession's €40 (or €80 for two).
    expect(tickets.from?.amount).not.toBe(40)
    expect(featured?.name).not.toMatch(/ages/)
    expect(tickets.from?.productId).toBe(featured?.id)
    // The cheapest adult race-day line is the Sunday ticket at €50; the adult
    // weekend general admission (€60) sets the €120 for two.
    expect(tickets.from).toMatchObject({ amount: 50, text: "€50" })
    expect(cost).toContain("Weekend general admission: €120 for two.")
    expect(cost).not.toContain("€80")
    expect(products.map(product => product.name)).toContain(
      "Weekend general admission, ages 13 to 24 and over 65"
    )
  })

  it("keeps age-band lines out of the headline for synthetic labels", () => {
    const RACE = {
      slug: "synthetic-2027",
      name: "Synthetic Grand Prix",
      date: "2027-07-04T13:00:00.000Z",
      weekend_start: "2027-07-02T08:00:00.000Z",
      weekend_end: "2027-07-04T16:00:00.000Z"
    }
    const CHECKED: RaceTicketStatusEntry = {
      status: "on_sale",
      checkedOn: "2026-12-07",
      sellerUrl: "https://tickets.example-circuit.com",
      sellerName: "Example Circuit"
    }
    for (const concession of [
      "General admission, senior",
      "General admission, seniors",
      "General admission, student",
      "General admission, under 25",
      "General admission, over 65",
      "General admission, 65 and over",
      "General admission, ages 14 to 25",
      "General admission, pensioner",
      "General admission, half price",
      "Grandstand A, half price (meia-entrada)",
      "Junior seat in T2, T4 or T6, ages 14 and under, with an adult"
    ]) {
      const tickets = buildRaceTickets({
        race: RACE,
        checked: CHECKED,
        extraLines: [
          { label: concession, price: "€20", covers: onDay("2027-07-04") },
          {
            label: "General admission, 3 days",
            price: "€100",
            covers: passFor("2027-07-02", "2027-07-04")
          }
        ]
      })
      expect(tickets.from, concession).toMatchObject({ amount: 100 })
      const featured = tickets.sellers
        .flatMap(seller => seller.products)
        .find(product => product.id === tickets.featuredProductId)
      expect(featured?.name, concession).toBe("General admission, 3 days")
      const cost = tickets.gift.find(cell => cell.key === "cost")!.text
      expect(cost, concession).toContain(
        "General admission, 3-day pass: €200 for two."
      )
      expect(cost, concession).not.toContain("€40")
      expect(
        tickets.sellers
          .flatMap(seller => seller.products)
          .map(product => product.name),
        concession
      ).toContain(concession)
    }
  })

  it("recognises age bands and concessions without catching adult labels", () => {
    for (const name of [
      "Main Grandstand, lower tier, ages 8 to 16",
      "General admission, ages 65 and over or 14 to 25",
      "Weekend general admission, ages 13 to 24 and over 65",
      "Junior seat in T2, T4 or T6, ages 14 and under, with an adult",
      "General admission, aged 12",
      "General admission, under 25",
      "General admission, under-12s",
      "General admission, over 65",
      "General admission, over-65s",
      "General admission, 65 and over",
      "Student general admission",
      "Senior grandstand",
      "Pensioner ticket",
      "Grandstand, half-price",
      "Arquibancada, meia-entrada"
    ]) {
      expect(isConcessionTicket(name), name).toBe(true)
    }
    for (const name of [
      "Turn 15 grandstand",
      "Grandstand Turn 15, 3-day pass",
      "3-day pass",
      "General admission, three days",
      "Grandstand Portimão, Friday to Sunday",
      "Main Grandstand, lower tier (covered), Friday to Sunday",
      "Weekend general admission with paddock and pit walk",
      "Premium grandstand, valid over 3 days",
      "Grandstand R9, Friday to Sunday",
      "Pit Lane Walk, 2 or more people"
    ]) {
      expect(isConcessionTicket(name), name).toBe(false)
    }
  })
})

describe("the price reader reads every stored price form", () => {
  it("reads a space after a currency symbol, and a three-letter code", () => {
    expect(parsePrice("R$ 132")).toMatchObject({ amount: 132, currency: "R$" })
    expect(parsePrice("R$ 132")).toMatchObject({ text: "R$ 132" })
    expect(parsePrice("R$ 66 to R$ 222.60")).toMatchObject({
      amount: 66,
      currency: "R$"
    })
    expect(parsePrice("JPY 9,600")).toMatchObject({
      amount: 9600,
      currency: "JPY",
      text: "JPY 9,600"
    })
    expect(parsePrice("US$55")).toMatchObject({ amount: 55, currency: "US$" })
    expect(parsePrice("CZK 2,340 (€98)")).toMatchObject({
      amount: 2340,
      currency: "CZK"
    })
  })

  const live = (slug: string, date: string) =>
    raceTicketsForRace({
      race: { slug, name: slug, date, weekend_start: null, weekend_end: null },
      rows: [],
      checked: RACE_TICKET_STATUS[slug],
      storeOffer: null,
      finished: false
    })

  it("British Grand Prix 2027: the six 3-day grandstands set the price", () => {
    const tickets = live(
      "british-grand-prix-2027-f1-2027",
      "2027-07-04T14:00:00.000Z"
    )
    expect(tickets.from).toMatchObject({ amount: 635, text: "£635" })
    expect(tickets.offerCount).toBe(6)
    expect(tickets.layout).not.toBe("none")
  })

  it("Italian Grand Prix 2027: the three listed grandstands set the price", () => {
    const tickets = live(
      "italian-grand-prix-2027-f1-2027",
      "2027-09-05T13:00:00.000Z"
    )
    expect(tickets.from).toMatchObject({ amount: 899, text: "€899" })
    expect(tickets.offerCount).toBe(3)
    const cost = tickets.gift.find(cell => cell.key === "cost")!.text
    expect(cost).toContain(
      "Laterale Parabolica A and B grandstand (21A and 21B), 3-day pass: €1,798 for two"
    )
    // Every bracket that opens in a tier's name closes.
    expect(cost.split("(").length).toBe(cost.split(")").length)
  })

  it("6 Hours of Fuji 2027: the yen prices are read", () => {
    const tickets = live(
      "6-hours-of-fuji-2027-wec-2027",
      "2027-09-26T02:00:00.000Z"
    )
    expect(tickets.from).toMatchObject({ amount: 9600, currency: "JPY" })
    expect(tickets.featuredProductId).toContain("super-early-bird")
    const cost = tickets.gift.find(cell => cell.key === "cost")!.text
    expect(cost).toContain("JPY 19,200 for two")
    expect(cost).not.toContain("Not published yet")
  })

  it("Rolex 6 Hours of São Paulo 2027: the real prices are read, half price stays out", () => {
    const tickets = live(
      "rolex-6-hours-of-sao-paulo-2027-wec-2027",
      "2027-07-11T13:00:00.000Z"
    )
    expect(tickets.from).toMatchObject({ amount: 300, currency: "R$" })
    const products = tickets.sellers.flatMap(seller => seller.products)
    const featured = products.find(
      product => product.id === tickets.featuredProductId
    )!
    expect(featured.name).toBe("Grandstand A, Sunday (race day), full price")
    // The half-price rows stay in the list and still admit on race day; they
    // are kept out of the headline as concession fares.
    expect(
      products
        .filter(
          product => product.admitsRaceDay && !isConcessionTicket(product.name)
        )
        .map(product => product.amount)
    ).toEqual([300, 445.2, 792, 967.2])
    expect(
      products.filter(product => /meia-entrada/.test(product.name))
    ).toHaveLength(2)
    const cost = tickets.gift.find(cell => cell.key === "cost")!.text
    expect(cost).not.toContain("Not published yet")
    expect(cost).toContain("R$600 for two")
  })

  it("puts a space after a three-letter code in Cost for two", () => {
    const tickets = live(
      "grand-prix-of-czechia-2027-motogp-2027",
      "2027-07-18T13:00:00.000Z"
    )
    const cost = tickets.gift.find(cell => cell.key === "cost")!.text
    expect(cost).toMatch(/CZK [\d,]+ for two/)
    expect(cost).not.toMatch(/CZK\d/)
  })
})

describe("F1 store sell-out copy, December 25, 2026", () => {
  const raceFor = (slug: string, name: string, date: string) => ({
    slug,
    name,
    date,
    weekend_start: date,
    weekend_end: date
  })
  const build = (slug: string, name: string, date: string) =>
    raceTicketsForRace({
      race: raceFor(slug, name, date),
      rows: [],
      checked: RACE_TICKET_STATUS[slug],
      storeOffer: null,
      finished: false
    })
  const cell = (tickets: ReturnType<typeof build>, key: string) =>
    tickets.gift.find(item => item.key === key)!.text

  it("shows Hungary 2027 in forint", () => {
    const tickets = build(
      "hungarian-grand-prix-2027-f1-2027",
      "Hungarian Grand Prix",
      "2027-08-01T13:00:00.000Z"
    )
    expect(tickets.from?.text).toBe("HUF 198,600")
    expect(tickets.from?.amount).toBe(198600)
    expect(tickets.from?.currency).toBe("HUF")
    const featured = tickets.sellers
      .flatMap(seller => seller.products)
      .find(product => product.id === tickets.featuredProductId)
    expect(featured?.name).toBe("Grid 3 grandstand, 3 days")
    expect(featured?.priceText).toBe("HUF 198,600")
    expect(
      tickets.sellers
        .flatMap(seller => seller.products)
        .find(product => product.name.startsWith("Hungaroring grandstand"))
        ?.priceText
    ).toBe("HUF 311,100")
    expect(cell(tickets, "cost")).toContain(
      "Grid 3 grandstand, 3-day pass: HUF 397,200 for two."
    )
    expect(cell(tickets, "cost")).toContain(
      "Hungaroring grandstand (main straight), 3-day pass: HUF 622,200 for two."
    )
    expect(cell(tickets, "cost")).not.toMatch(/Chicane 3|US\$/)
  })

  it("shows Belgium 2027 in euros", () => {
    const tickets = build(
      "belgian-grand-prix-2027-f1-2027",
      "Belgian Grand Prix",
      "2027-07-25T13:00:00.000Z"
    )
    // Race-day admission sets "From": Sunday general admission, not the
    // Friday and Saturday ticket in the €170 headline.
    expect(tickets.from?.text).toBe("€215")
    expect(tickets.from?.amount).toBe(215)
    expect(tickets.from?.currency).toBe("€")
    const prices = tickets.sellers
      .flatMap(seller => seller.products)
      .map(product => product.priceText)
    expect(prices).toEqual(
      expect.arrayContaining(["€170", "€215", "€245", "€365", "€410"])
    )
    expect(cell(tickets, "cost")).toContain("€430 for two")
    expect(cell(tickets, "cost")).not.toContain("US$")
  })
})

describe("children's rule from a sourced guide", () => {
  const kids = (slug: string) =>
    buildRaceTickets({
      race: {
        slug,
        name: "Abu Dhabi Grand Prix",
        date: "2027-12-12T13:00:00.000Z"
      }
    }).gift.find(cell => cell.key === "kids")

  it("answers Abu Dhabi 2027 with the dated 2026 rule and the guide link", () => {
    const cell = kids("abu-dhabi-grand-prix-2027-f1-2027")
    expect(cell?.unknown).toBe(false)
    expect(cell?.text).toContain("In 2026, under-3s went free")
    expect(cell?.text).toContain("headphones for children")
    expect(cell?.link?.href).toBe(
      "/guides/abu-dhabi-grand-prix-travel-guide/with-kids"
    )
  })

  it("leaves other races unanswered", () => {
    const cell = kids("qatar-grand-prix-2027-f1-2027")
    expect(cell?.unknown).toBe(true)
    expect(cell?.link).toBeUndefined()
  })
})

describe("Austria 2027 F1 fee wording", () => {
  const build = (slug: string, date: string) =>
    buildRaceTickets({
      race: {
        slug,
        name: slug,
        date,
        weekend_start: date,
        weekend_end: date
      },
      checked: RACE_TICKET_STATUS[slug],
      rows: [],
      now: new Date("2027-01-02T07:30:00.000Z")
    })

  it("shows no booking fees on every Austria 2027 card and in Cost for two", () => {
    const tickets = build(
      "austrian-grand-prix-2027-f1-2027",
      "2027-07-11T13:00:00.000Z"
    )
    const products = tickets.sellers.flatMap(seller => seller.products)
    expect(products).toHaveLength(8)
    for (const product of products) {
      expect(product.fee).toBe("No booking fees on the F1 store.")
    }
    expect(tickets.gift.find(cell => cell.key === "cost")?.text).toBe(
      "T10 grandstand, 3-day pass: €1,040 for two. T9 grandstand, 3-day pass: €1,200 for two. T3 grandstand, 3-day pass: €1,360 for two. No booking fees on the F1 store."
    )
  })

  it("keeps the existing fee wording for Britain 2027", () => {
    const tickets = build(
      "british-grand-prix-2027-f1-2027",
      "2027-07-04T14:00:00.000Z"
    )
    const products = tickets.sellers.flatMap(seller => seller.products)
    expect(products.length).toBeGreaterThan(0)
    for (const product of products) {
      expect(product.fee).toBe("Fees not published.")
    }
    expect(tickets.gift.find(cell => cell.key === "cost")?.text).toMatch(
      / Before fees\.$/
    )
  })

  it("sets the fee override only for Austria 2027", () => {
    const overrides = Object.entries(RACE_TICKET_STATUS)
      .filter(([, entry]) => entry.prices?.feeOverride !== undefined)
      .map(([slug]) => slug)
    expect(overrides).toEqual(["austrian-grand-prix-2027-f1-2027"])
  })
})
