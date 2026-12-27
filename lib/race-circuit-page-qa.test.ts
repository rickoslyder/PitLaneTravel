import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))
vi.mock("@clerk/nextjs", () => ({
  useUser: () => ({ user: null, isLoaded: true })
}))

vi.mock("@/actions/db/currency-actions", () => ({
  convertPriceAction: vi.fn()
}))
vi.mock("@/actions/db/airports-actions", () => ({
  syncAirportCoordinatesAction: vi.fn(),
  findNearbyAirportsAction: vi.fn()
}))
vi.mock("@/components/races/tickets/WaitlistForm", () => ({
  WaitlistForm: () => null
}))

import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import { RaceTicketStatusChip } from "@/components/races/ticket-status-chip"
import { RaceInfoTab } from "@/components/races/tabs/RaceInfoTab"
import { TicketSection } from "@/components/races/tickets/TicketSection"
import type { TicketData } from "@/components/races/tickets/use-tickets"
import { FlightSearch } from "@/components/races/travel/FlightSearch"
import { RACE_TICKET_STATUS } from "@/data/race-ticket-status"
import { seriesTicketSale } from "@/data/series-ticket-on-sale"
import { TRACK_MAPS } from "@/data/track-maps"
import { buildCircuitHub } from "@/lib/circuit-hub-data"
import type { HubCircuit } from "@/lib/circuit-hubs"
import { houseCreditHtml } from "@/lib/circuit-photo-credit"
import {
  getCircuitTravelContent,
  listCircuitTravelContentSlugs
} from "@/lib/circuit-travel-content"
import { loadRacePageContent } from "@/lib/load-race-page-content"
import { raceDatesLabel } from "@/lib/race-key-facts"
import {
  NETHERLANDS_MOTOGP_2027_SLUG,
  SPA_WEC_2027_SLUG,
  withCheckedWeekend,
  withRacePageOverrides
} from "@/lib/race-page-overrides"
import { raceWeekendSessions } from "@/lib/race-weekend-sessions"
import type { RaceWithDetails } from "@/types/race"

const STORE = "https://tickets.motogp.com/en/21141-netherlands/"
const STAMP = new Date("2026-01-01T00:00:00.000Z")
/** Escaped tags in the visible words mean markup was printed. */
const MARKUP = /&lt;|<table/

/** The stored row as the database holds it today. */
const STALE_ROW = {
  id: 7,
  raceId: "dutch-tt",
  title: "MotoGP Grand Prix of the Netherlands 2027 (Dutch TT)",
  seatingDetails: "MotoGP Tickets (official)",
  description:
    "Official MotoGP ticket store. As of 16 Nov 2026 the official page said tickets for this event are not available yet.",
  ticketType: "grandstand",
  availability: "not_on_sale",
  daysIncluded: { friday: true, saturday: true, sunday: true },
  resellerUrl: "https://tickets.motogp.com/en/",
  isChildTicket: false,
  features: [],
  currentPrice: null
}

function dutchRace(slug = NETHERLANDS_MOTOGP_2027_SLUG): RaceWithDetails {
  return withCheckedWeekend({
    id: "dutch-tt",
    slug,
    name: "Grand Prix of the Netherlands 2027 (Dutch TT)",
    season: 2027,
    status: "upcoming",
    date: "2027-06-27T12:00:00.000Z",
    weekend_start: null,
    weekend_end: null,
    country: "Netherlands",
    description:
      "Provisional. Dates are from the provisional 2027 MotoGP calendar.",
    series: { slug: "motogp", name: "MotoGP", short_name: "MotoGP" },
    circuit: {
      id: "assen",
      name: "TT Circuit Assen",
      location: "Assen",
      country: "Netherlands",
      timezone_id: "Europe/Amsterdam",
      locations: [],
      transport_info: [],
      local_attractions: []
    }
  } as unknown as RaceWithDetails & { date: string })
}

const STALE_TICKETS = {
  tickets: [STALE_ROW],
  packages: []
} as unknown as TicketData

function ticketsTab(race: RaceWithDetails, tickets = STALE_TICKETS) {
  return renderToStaticMarkup(createElement(TicketSection, { race, tickets }))
}

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .replaceAll("&#x27;", "'")

describe("Dutch TT tickets", () => {
  it("shows the same on-sale status and seller as the hero and Information tab", () => {
    const race = withRacePageOverrides(dutchRace())
    const tickets = ticketsTab(race)
    const chip = renderToStaticMarkup(
      createElement(RaceTicketStatusChip, {
        slug: race.slug,
        listingState: "listed"
      })
    )
    const info = renderToStaticMarkup(
      createElement(RaceInfoTab, { race, ...loadRacePageContent(race) })
    )

    expect(text(chip)).toContain("Tickets on sale")
    for (const html of [tickets, info]) {
      expect(text(html)).toContain("On sale")
      expect(text(html)).toContain("checked December 7, 2026")
      expect(html).toContain(`href="${STORE}"`)
      expect(html).not.toMatch(/Not on sale yet|16 Nov 2026/)
    }
    expect(tickets).not.toContain('href="https://tickets.motogp.com/en/"')
    expect(tickets).not.toContain('href="/go/')
  })

  it("leaves another race's stored row as it is", () => {
    const html = ticketsTab(dutchRace("grand-prix-of-japan-2027-motogp-2027"))
    expect(html).toContain("Not on sale yet")
  })

  it("shows the December 15 on-sale check in place of a stored not-on-sale row", () => {
    for (const slug of [
      "canadian-grand-prix-2027-f1-2027",
      "grand-prix-of-spain-2027-motogp-2027"
    ]) {
      const html = ticketsTab(dutchRace(slug))
      expect(html, slug).toContain("checked December 15, 2026")
      expect(html, slug).toContain("On sale")
      expect(html, slug).not.toMatch(/Not on sale yet|16 Nov 2026/)
    }
  })

  it("shows no search or filter for a short list, and keeps day pills readable", () => {
    // Japan keeps its stored row; Dutch TT's is replaced by the checked sale.
    const html = ticketsTab(dutchRace("grand-prix-of-japan-2027-motogp-2027"))
    expect(html).not.toContain('aria-label="Ticket type"')
    expect(html).not.toContain("Search tickets")
    expect(html).not.toMatch(/capitalize[^"]*opacity-50/)
    expect(html).toContain("not included")
  })
})

describe("2027 ticket lists", () => {
  it("agree on status, date and seller for the Dutch TT and Spa WEC", () => {
    for (const slug of [NETHERLANDS_MOTOGP_2027_SLUG, SPA_WEC_2027_SLUG]) {
      const checked = RACE_TICKET_STATUS[slug]
      const series = seriesTicketSale(slug)!
      expect(series.status, slug).toBe(checked.status)
      expect(series.sellerUrl, slug).toBe(checked.sellerUrl)
      expect(series.onSaleDate, slug).toBe(checked.onSaleDate ?? null)
    }
  })

  it("keeps the dated Spa status and seller on an empty Tickets tab", () => {
    const race = {
      ...dutchRace(SPA_WEC_2027_SLUG),
      name: "TotalEnergies 6 Hours of Spa-Francorchamps 2027",
      date: "2027-05-15T12:00:00.000Z",
      series: { slug: "wec", name: "WEC", short_name: "WEC" }
    } as RaceWithDetails
    const html = ticketsTab(race, { tickets: [], packages: [] })
    expect(text(html)).toContain(
      "On sale since June 16, 2026 (checked December 7, 2026)"
    )
    expect(html).toContain("Ticketmaster Belgium")
    expect(html).toContain('href="https://www.ticketmaster.be/')
  })
})

describe("Dutch TT dates and description", () => {
  it("shows the June 25–27 weekend and drops the provisional note", () => {
    const race = withRacePageOverrides(dutchRace())
    expect(raceDatesLabel(race)).toBe("June 25–27, 2027")
    expect(race.description).not.toMatch(/provisional/i)
    expect(race.description).toContain("Sprint qualifying")
    expect(race.description).toContain(
      "MotoGP published the series weekend schedule for 2027"
    )
  })

  it("lets a stored weekend win", () => {
    const stored = {
      slug: NETHERLANDS_MOTOGP_2027_SLUG,
      date: "2027-06-27",
      weekend_start: "2027-06-24"
    }
    expect(withCheckedWeekend(stored)).toBe(stored)
  })
})

describe("6 Hours of Spa travel tab", () => {
  const raceDate = new Date("2027-05-15T12:00:00.000Z")

  it("lists the published WEC programme", () => {
    const days = raceWeekendSessions(raceDate, SPA_WEC_2027_SLUG)
    expect(days.map(day => day.date.toISOString().slice(0, 10))).toEqual([
      "2027-05-12",
      "2027-05-13",
      "2027-05-14",
      "2027-05-15"
    ])
    const words = days.map(day => day.description).join(" | ")
    expect(words).toContain("Free Practice 1 and Free Practice 2")
    expect(words).toContain("Qualifying and Hyperpole")
    expect(words).toContain("Race, 2:00 PM local time")
    expect(words).not.toMatch(/Sprint|check organizer/i)
    expect(days[0].onTrack).toBe(false)
  })

  it("names both flight search comboboxes", () => {
    const html = renderToStaticMarkup(
      createElement(FlightSearch, {
        race: {
          slug: SPA_WEC_2027_SLUG,
          date: raceDate.toISOString(),
          circuit: { name: "Circuit de Spa-Francorchamps" }
        } as never,
        nearestAirports: [
          { id: "a", airportCode: "LGG", name: "Liège Airport" }
        ] as never,
        onSearch: () => undefined
      })
    )
    const comboboxes = html.match(/<button[^>]*role="combobox"[^>]*>/g) ?? []
    expect(comboboxes).toHaveLength(2)
    for (const tag of comboboxes) expect(tag).toMatch(/aria-label="[^"]+"/)
    expect(html).toContain('aria-label="Departure airport"')
    expect(html).toContain("FIA WEC")
  })
})

function spaHub() {
  return buildCircuitHub({
    circuit: {
      series: [{ slug: "f1", name: "Formula 1", sortOrder: 0 }],
      id: "spa",
      name: "Circuit de Spa-Francorchamps",
      location: "Stavelot",
      country: "Belgium",
      latitude: "50.4372",
      longitude: "5.9714",
      timezoneId: "Europe/Brussels",
      websiteUrl: null,
      createdAt: STAMP,
      updatedAt: STAMP
    } as unknown as HubCircuit,
    races: [],
    grandstands: [],
    locations: [],
    transport: [],
    now: new Date("2026-12-07T12:00:00.000Z")
  })
}

describe("travel card tables", () => {
  it("draws the City Shuttles fares as a table", () => {
    const html = renderToStaticMarkup(
      createElement(CircuitHubView, { hub: spaHub() })
    )
    expect(text(html)).not.toMatch(MARKUP)
    expect(html).toContain(
      'aria-label="City Shuttles, Belgian Grand Prix information"'
    )
    expect(html).toContain('scope="col"')
    expect(html).toContain('scope="row"')
    const table = html.slice(html.indexOf("<table"), html.indexOf("</table>"))
    expect(text(table)).toMatch(/From Departs Price/)
    expect(text(table)).toContain("Brussels-Midi 06:30 €63")
    expect(text(table)).toContain("Cologne (Ottoplatz 7) 07:00 €56")
    expect(text(table)).toContain("Aachen (Friedlandstraße 2) 07:30 €63")
    expect(text(table)).toContain("Liège (Place des Guillemins 11) 07:30 €63")
  })

  it("reads every stored table and leaves no markup in any circuit's copy", () => {
    let tables = 0
    for (const slug of listCircuitTravelContentSlugs()) {
      const content = getCircuitTravelContent(slug)!
      expect(JSON.stringify(content), slug).not.toMatch(/<\/?[a-z]/i)
      for (const section of content.sections) {
        tables += section.cards.filter(card => card.table).length
      }
    }
    expect(tables).toBe(7)
  })

  it("keeps the fares on the Belgian Grand Prix race page", () => {
    const race = {
      ...dutchRace("belgian-grand-prix-2027-f1-2027"),
      description: null,
      series: { slug: "f1", name: "Formula 1", short_name: "F1" },
      circuit_hub_path: "/circuits/circuit-de-spa-francorchamps",
      circuit: {
        ...dutchRace().circuit!,
        name: "Circuit de Spa-Francorchamps"
      }
    } as RaceWithDetails
    const html = renderToStaticMarkup(
      createElement(RaceInfoTab, { race, ...loadRacePageContent(race) })
    )
    expect(text(html)).not.toMatch(MARKUP)
    expect(text(html)).toContain("Brussels-Midi 06:30 €63")
  })
})

describe("credits", () => {
  it("puts circuit photo credits in author, licence, source order", () => {
    for (const photo of spaHub().photoCredits) {
      const line = text(photo.creditHtml).replace(/ ,/g, ",").trim()
      expect(line).not.toContain("·")
      expect(line).toMatch(/, CC BY-SA \d\.0.*, via Wikimedia Commons$/)
    }
    expect(
      houseCreditHtml(
        'Photo: <a href="s">A</a>, via <a href="s">Wikimedia Commons</a> · <a href="l">CC0</a>. Cropped from the original.'
      )
    ).toBe(
      'Photo: <a href="s">A</a>, <a href="l">CC0</a> (cropped), via <a href="s">Wikimedia Commons</a>'
    )
    expect(houseCreditHtml("Graphic: original artwork")).toBe(
      "Graphic: original artwork"
    )
  })

  it("names the circuit in the Assen track map credit", () => {
    const assen = TRACK_MAPS.find(map => map.slug === "tt-circuit-assen")!
    expect(assen.usedOn[0].name).toBe("the TT Circuit Assen circuit guide")
  })
})
