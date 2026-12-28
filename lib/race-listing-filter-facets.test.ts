import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { toListingCardModel } from "@/components/races/race-listing-card"
import { ListingCardView } from "@/components/races/race-listing-card-view"
import { RACE_TICKET_STATUS } from "@/data/race-ticket-status"
import { listingCountry } from "@/lib/listing-country"
import { listingAvailability } from "@/lib/race-listing-availability"
import {
  listingCardMatches,
  type ListingCardData,
  type ListingFilterState
} from "@/lib/race-listing-filter"
import type { RaceWithCircuitAndSeries } from "@/types/database"

function race(
  slug: string,
  country: string,
  extra: {
    name?: string
    circuit?: string
    location?: string
    date?: string
  } = {}
) {
  return {
    id: slug,
    slug,
    name: extra.name ?? slug,
    date: extra.date ?? "2027-07-04T12:00:00.000Z",
    season: 2027,
    status: "scheduled",
    country,
    circuit: {
      name: extra.circuit ?? "Some Circuit",
      location: extra.location ?? "Somewhere"
    },
    series: { slug: "f1", short_name: "F1" }
  } as unknown as RaceWithCircuitAndSeries
}

/** The card as the calendar reads it back from the DOM. */
function card(item: RaceWithCircuitAndSeries): ListingCardData {
  const model = toListingCardModel(
    item,
    "upcoming",
    undefined,
    undefined,
    listingAvailability({ race: item, finished: false })
  )
  return {
    timing: model.timing,
    seriesSlug: model.seriesSlug,
    name: model.name,
    circuitName: model.circuitName,
    country: model.filterCountry ?? model.country,
    location: model.location,
    month: model.month,
    availability: model.availability,
    searchAliases: model.searchAliases
  }
}

const state = (overrides: Partial<ListingFilterState>): ListingFilterState => ({
  timing: "upcoming",
  seriesSlug: null,
  search: "",
  availability: [],
  month: [],
  country: [],
  ...overrides
})

const names = (
  cards: ListingCardData[],
  overrides: Partial<ListingFilterState>
) =>
  cards
    .filter(item => listingCardMatches(item, state(overrides)))
    .map(item => item.name)

const slugWith = (status: string) => {
  const found = Object.entries(RACE_TICKET_STATUS).find(
    ([slug, entry]) => entry.status === status && slug.includes("2027")
  )
  if (!found) throw new Error(`no ${status} entry`)
  return found[0]
}

describe("availability facet", () => {
  const onSale = slugWith("on_sale")
  const soldOut = slugWith("sold_out")
  const waitlist = slugWith("waitlist")
  const cards = [
    card(race(onSale, "Austria")),
    card(race(soldOut, "Portugal")),
    card(race(waitlist, "Qatar")),
    card(race("unknown-race-2027", "Japan"))
  ]

  it("counts each status from the race page's ticket status", () => {
    const count = (value: string) =>
      cards.filter(item => item.availability === value).length
    expect(count("available")).toBe(1)
    expect(count("sold_out")).toBe(1)
    expect(count("pending")).toBe(1)
    expect(cards[3].availability).toBeNull()
  })

  it("filters July plus Available, and keeps unknown races out", () => {
    expect(
      names(cards, { availability: ["available"], month: ["July"] })
    ).toEqual([onSale])
    expect(
      names(cards, { availability: ["available", "sold_out", "pending"] })
    ).not.toContain("unknown-race-2027")
    expect(names(cards, {})).toHaveLength(4)
  })

  it("lets a stored live seller open a waitlist race, as the race page does", () => {
    const item = race(waitlist, "Qatar")
    expect(
      listingAvailability({
        race: item,
        finished: false,
        rows: [
          {
            availability: "available",
            resellerUrl: "https://tickets.example.com/race"
          }
        ]
      })
    ).toBe("available")
  })

  it("gives finished races no status", () => {
    expect(
      listingAvailability({ race: race(onSale, "Austria"), finished: true })
    ).toBeNull()
  })
})

describe("search aliases", () => {
  const cards = [
    card(
      race("london-e-prix-2027-race-1-formula-e-2027", "United Kingdom", {
        name: "Great Britain E-Prix 2027 (Brands Hatch) Race 1",
        circuit: "Brands Hatch",
        location: "West Kingsdown, Kent"
      })
    ),
    card(
      race("british-grand-prix-2027-f1-2027", "UK", {
        name: "British Grand Prix 2027",
        circuit: "Silverstone Circuit",
        location: "Silverstone Circuit"
      })
    ),
    card(
      race("brazilian-grand-prix-2027-f1-2027", "Brazil", {
        name: "Brazilian Grand Prix 2027",
        circuit: "Autódromo José Carlos Pace",
        location: "São Paulo"
      })
    )
  ]

  it.each(["London", "london e-prix", "LONDON"])(
    "finds only the London E-Prix for %s",
    search => {
      expect(names(cards, { search })).toEqual([
        "Great Britain E-Prix 2027 (Brands Hatch) Race 1"
      ])
    }
  )

  it("keeps earlier searches and finds circuit aliases", () => {
    expect(names(cards, { search: "brands hatch" })).toHaveLength(1)
    expect(names(cards, { search: "United Kingdom" })).toHaveLength(2)
    expect(names(cards, { search: "UK" })).toHaveLength(2)
    expect(names(cards, { search: "Interlagos" })).toEqual([
      "Brazilian Grand Prix 2027"
    ])
  })

  it("puts the aliases on the rendered card", () => {
    const model = toListingCardModel(
      race("london-e-prix-2027-race-2-formula-e-2027", "United Kingdom"),
      "upcoming",
      undefined,
      undefined
    )
    expect(
      renderToStaticMarkup(createElement(ListingCardView, { model }))
    ).toContain("London E-Prix")
  })
})

describe("one label per country", () => {
  it.each([
    ["UK", "United Kingdom"],
    ["United Kingdom", "United Kingdom"],
    ["USA", "United States"],
    ["United States", "United States"],
    ["UAE", "United Arab Emirates"],
    ["Turkey", "Turkey"],
    ["Narnia", "Narnia"]
  ])("%s is listed as %s", (stored, label) => {
    expect(listingCountry(stored).label).toBe(label)
  })

  it("combines counts and matches both spellings", () => {
    const cards = [
      card(race("a", "UK")),
      card(race("b", "United Kingdom")),
      card(race("c", "USA")),
      card(race("d", "United States"))
    ]
    expect(names(cards, { country: ["United Kingdom"] })).toEqual(["a", "b"])
    expect(names(cards, { country: ["United States"] })).toEqual(["c", "d"])
    expect(new Set(cards.map(item => item.country)).size).toBe(2)
  })
})
