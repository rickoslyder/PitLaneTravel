import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))
vi.mock("server-only", () => ({}))
vi.mock("@clerk/nextjs", () => ({
  useAuth: () => ({ userId: null })
}))

import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import { RaceKeyFacts } from "@/components/races/race-key-facts"
import { TicketSection } from "@/components/races/tickets/TicketSection"
import { RACE_TICKET_STATUS } from "@/data/race-ticket-status"
import { seriesTicketSale } from "@/data/series-ticket-on-sale"
import type { HubCircuit, HubSeries } from "@/lib/circuit-hubs"
import {
  buildCircuitHub,
  type CircuitHubInput,
  type HubRaceInput
} from "@/lib/circuit-hub-data"
import { ticketKeyFact } from "@/lib/race-key-facts"
import type { RaceWithDetails } from "@/types/race"

const NOW = new Date("2026-12-17T12:00:00.000Z")
const STAMP = new Date("2026-01-01T00:00:00.000Z")
const WEC: HubSeries = { slug: "wec", name: "WEC", sortOrder: 4 }
const CHECKED_LABEL = "checked December 17, 2026"

const ON_SALE_ROUNDS = [
  {
    circuit: "Lusail International Circuit",
    slug: "qatar-1812km-2027-wec-2027",
    name: "Qatar 1812 km 2027",
    raceDay: "2027-03-27",
    weekendStart: "2027-03-25",
    sellerName: "Lusail International Circuit ticket shop",
    sellerUrl: "https://tickets.lcsc.qa",
    label: "On sale since November 10, 2026",
    onSaleDate: "2026-11-10",
    onSaleSourceUrl: null,
    headlinePrices: ["QAR 50"],
    linePrices: ["QAR 50", "Free"]
  },
  {
    circuit: "Silverstone Circuit",
    slug: "6-hours-of-silverstone-2027-wec-2027",
    name: "6 Hours of Silverstone 2027",
    raceDay: "2027-04-25",
    weekendStart: "2027-04-23",
    sellerName: "Silverstone Circuit",
    sellerUrl:
      "https://www.silverstone.co.uk/events/world-endurance-championship",
    label: "On sale since June 16, 2026",
    onSaleDate: "2026-06-16",
    onSaleSourceUrl:
      "https://www.fiawec.com/en/news/2027-tickets-on-sale-for-imola-silverstone-and-spa/13636",
    headlinePrices: ["£36", "£52", "£72", "£98"],
    linePrices: [
      "£36",
      "£52",
      "£72",
      "£98",
      "Free",
      "£15",
      "£20",
      "£8",
      "£18",
      "£10",
      "Sold out"
    ]
  },
  {
    circuit: "Autódromo José Carlos Pace",
    slug: "rolex-6-hours-of-sao-paulo-2027-wec-2027",
    name: "Rolex 6 Hours of São Paulo 2027",
    raceDay: "2027-07-11",
    weekendStart: "2027-07-09",
    sellerName: "Ticketmaster Brasil",
    sellerUrl: "https://www.ticketmaster.com.br/event/fiawecsaopaulo",
    label: "On sale",
    onSaleDate: null,
    onSaleSourceUrl: null,
    headlinePrices: ["R$ 132", "R$ 252", "R$ 300", "R$ 445.20"],
    linePrices: [
      "R$ 132",
      "R$ 252",
      "R$ 300",
      "R$ 445.20",
      "R$ 240",
      "R$ 456",
      "R$ 792",
      "R$ 967.20"
    ]
  },
  {
    circuit: "Circuit of The Americas",
    slug: "lone-star-le-mans-2027-wec-2027",
    name: "Lone Star Le Mans 2027",
    raceDay: "2027-09-12",
    weekendStart: "2027-09-10",
    sellerName: "Circuit of The Americas",
    sellerUrl:
      "https://circuitoftheamericas.com/event/fia-world-endurance-championship/tickets/",
    label: "On sale",
    onSaleDate: null,
    onSaleSourceUrl: null,
    headlinePrices: ["$74.50"],
    linePrices: ["$74.50"]
  }
] as const

const BAHRAIN = {
  circuit: "Bahrain International Circuit",
  slug: "bapco-energies-8-hours-of-bahrain-2027-wec-2027",
  name: "Bapco Energies 8 Hours of Bahrain 2027",
  raceDay: "2027-11-06",
  weekendStart: "2027-11-04"
} as const

type Round = (typeof ON_SALE_ROUNDS)[number] | typeof BAHRAIN

function circuit(name: string): HubCircuit {
  return {
    series: [WEC],
    id: "circuit-1",
    name,
    location: "Example Town",
    country: "Example Country",
    latitude: "0",
    longitude: "0",
    imageUrl: null,
    trackMapUrl: null,
    timezoneId: "Europe/London",
    timezoneName: null,
    openf1Key: null,
    openf1ShortName: null,
    websiteUrl: null,
    createdAt: STAMP,
    updatedAt: STAMP
  }
}

function race(round: Round): RaceWithDetails {
  return {
    id: round.slug,
    name: round.name,
    slug: round.slug,
    season: 2027,
    round: 1,
    country: "Example",
    description: null,
    status: "upcoming",
    date: `${round.raceDay}T13:00:00.000Z`,
    weekend_start: `${round.weekendStart}T09:00:00.000Z`,
    weekend_end: `${round.raceDay}T12:00:00.000Z`,
    is_sprint_weekend: false,
    series: { slug: "wec", name: "WEC", short_name: "WEC" },
    circuit: {
      id: "circuit-1",
      name: round.circuit,
      location: "Example Town",
      country: "Example Country",
      image_url: null,
      timezone_id: "Europe/London"
    }
  } as unknown as RaceWithDetails
}

function renderHub(round: Round) {
  const input: CircuitHubInput = {
    circuit: circuit(round.circuit),
    races: [race(round) as HubRaceInput],
    grandstands: [],
    locations: [],
    transport: [],
    now: NOW
  }
  const hub = buildCircuitHub(input)
  const html = renderToStaticMarkup(createElement(CircuitHubView, { hub }))
  return { hub, html }
}

function textOf(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/\s+/g, " ")
}

const sellerHref = (url: string) => new URL(url).toString()

describe("2027 WEC ticket status for Qatar, Silverstone, São Paulo, COTA and Bahrain", () => {
  it.each(ON_SALE_ROUNDS)("records $name as on sale at $sellerName", round => {
    const entry = RACE_TICKET_STATUS[round.slug]
    expect(entry, round.slug).toBeDefined()
    expect(entry).toMatchObject({
      status: "on_sale",
      checkedOn: "2026-12-17",
      sellerName: round.sellerName,
      sellerUrl: round.sellerUrl
    })
    expect(entry.replacesStoredListing).toBeUndefined()
    expect(entry.onSaleDate ?? null).toBe(round.onSaleDate)
    expect(entry.onSaleSourceUrl ?? null).toBe(round.onSaleSourceUrl)

    expect(ticketKeyFact(round.slug)).toMatchObject({
      label: round.label,
      checkedOnLabel: CHECKED_LABEL,
      sellerName: round.sellerName,
      sellerUrl: sellerHref(round.sellerUrl)
    })

    const prices = entry.prices!
    expect(prices).toBeDefined()
    for (const price of round.headlinePrices) {
      expect(prices.headline).toContain(price)
    }
    const linePrices = prices.lines.map(line => line.price)
    for (const price of round.linePrices) {
      expect(linePrices).toContain(price)
    }
    const labels = prices.lines.map(line => line.label)
    expect(new Set(labels).size).toBe(labels.length)
    expect(prices.note).toMatch(/\.$/)
    expect(prices.note).toContain("Prices are in")
  })

  it.each(ON_SALE_ROUNDS)(
    "shows the dated status and the seller in the Tickets tab of $name",
    round => {
      const html = renderToStaticMarkup(
        createElement(TicketSection, { race: race(round) })
      )
      expect(html).toContain(`${round.label} (${CHECKED_LABEL})`)
      expect(html).toContain(`href="${sellerHref(round.sellerUrl)}"`)
      expect(html).toContain(`Buy from ${round.sellerName}`)
      expect(html).not.toMatch(/On sale (from .+ )?at /)
      expect(html).not.toContain("listed yet")
    }
  )

  it.each(ON_SALE_ROUNDS)(
    "prints the price list in Key facts for $name",
    round => {
      const html = renderToStaticMarkup(
        createElement(RaceKeyFacts, { race: race(round) })
      )
      const text = textOf(html)
      expect(html).toContain('data-race-key-facts=""')
      expect(html).toContain('data-ticket-prices=""')
      expect(text).toContain(`${round.label} (${CHECKED_LABEL}).`)
      expect(text).toContain("All entry prices")
      for (const price of round.headlinePrices) {
        expect(text).toContain(price)
      }
    }
  )

  it("keeps Bahrain as not on sale yet, with the series page as its source and no alert sign-up claimed", () => {
    const entry = RACE_TICKET_STATUS[BAHRAIN.slug]
    expect(entry).toBeDefined()
    expect(entry).toMatchObject({
      status: "coming_soon",
      checkedOn: "2026-12-17",
      sellerUrl: "https://www.fiawec.com/en/page/ticketing",
      sellerName: "FIA WEC"
    })
    expect(entry.prices).toBeUndefined()
    expect(entry.onSaleDate).toBeUndefined()
    expect(entry.replacesStoredListing).toBeUndefined()
    const ticket = ticketKeyFact(BAHRAIN.slug)
    expect(ticket).toMatchObject({
      label: "Not on sale yet",
      checkedOnLabel: CHECKED_LABEL,
      sellerUrl: "https://www.fiawec.com/en/page/ticketing"
    })
    expect(ticket?.prices).toBeUndefined()

    const html = renderToStaticMarkup(
      createElement(TicketSection, { race: race(BAHRAIN) })
    )
    expect(html).toContain("Tickets not on sale yet")
    expect(html).toContain('href="https://www.fiawec.com/en/page/ticketing"')
    expect(html).not.toContain("Buy from ")
    expect(html).not.toContain("All entry prices")
  })

  it.each([...ON_SALE_ROUNDS, BAHRAIN])(
    "agrees with the series-wide table on the seller of $name",
    round => {
      const entry = RACE_TICKET_STATUS[round.slug]
      const series = seriesTicketSale(round.slug)
      expect(series).not.toBeNull()
      expect(series!.sellerUrl).toBe(entry.sellerUrl)
      expect(series!.status).toBe(
        entry.status === "on_sale" ? "on_sale" : "not_on_sale"
      )
    }
  )

  it.each([...ON_SALE_ROUNDS, BAHRAIN])(
    "gives the $circuit hub a Tickets section",
    round => {
      const { hub, html } = renderHub(round)
      const ticket = hub.tickets.find(
        item => item.raceHref === `/races/${round.slug}`
      )
      expect(ticket).toBeDefined()
      expect(ticket!.checkedOnLabel).toBe(CHECKED_LABEL)
      expect(html).toMatch(/<h2 id="tickets"/)
      expect(html).toContain(`href="/races/${round.slug}"`)
    }
  )
})
