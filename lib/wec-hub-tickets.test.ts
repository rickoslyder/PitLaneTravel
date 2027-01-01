import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import { RACE_TICKET_STATUS } from "@/data/race-ticket-status"
import type { HubCircuit, HubSeries } from "@/lib/circuit-hubs"
import {
  buildCircuitHub,
  type CircuitHubInput,
  type HubRaceInput
} from "@/lib/circuit-hub-data"
import { ticketKeyFact } from "@/lib/race-key-facts"

const NOW = new Date("2026-12-15T12:00:00.000Z")
const STAMP = new Date("2026-01-01T00:00:00.000Z")
const WEC: HubSeries = { slug: "wec", name: "WEC", sortOrder: 4 }

const ROUNDS = [
  {
    circuit: "Fuji Speedway",
    slug: "6-hours-of-fuji-2027-wec-2027",
    name: "6 Hours of Fuji 2027",
    raceDay: "2027-09-26",
    weekendStart: "2027-09-24",
    sellerName: "Fuji Speedway",
    sellerUrl: "https://fujispeedway.jp/motorsports/2027-wec-rd8",
    label: "On sale",
    price: "JPY 9,600"
  },
  {
    circuit: "Circuit de la Sarthe",
    slug: "24-hours-of-le-mans-2027-wec-2027",
    name: "24 Hours of Le Mans 2027",
    raceDay: "2027-06-13",
    weekendStart: "2027-06-09",
    sellerName: "24 Hours of Le Mans ticket site",
    sellerUrl: "https://www.24h-lemans.com/en/tickets",
    label: "On sale",
    price: "€126"
  },
  {
    circuit: "Autodromo Enzo e Dino Ferrari",
    slug: "6-hours-of-imola-2027-wec-2027",
    name: "6 Hours of Imola 2027",
    raceDay: "2027-04-11",
    weekendStart: "2027-04-09",
    sellerName: "Autodromo Imola",
    sellerUrl: "https://www.autodromoimola.it/en/wec/tickets-wec/",
    label: "On sale since June 16, 2026",
    price: "€60"
  }
] as const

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

function race(round: (typeof ROUNDS)[number]): HubRaceInput {
  return {
    id: round.slug,
    name: round.name,
    slug: round.slug,
    season: 2027,
    date: `${round.raceDay}T13:00:00.000Z`,
    weekend_start: `${round.weekendStart}T09:00:00.000Z`,
    weekend_end: `${round.raceDay}T12:00:00.000Z`,
    status: "upcoming",
    is_sprint_weekend: false,
    series: { slug: "wec", name: "WEC" }
  } as HubRaceInput
}

function renderHub(round: (typeof ROUNDS)[number]) {
  const input: CircuitHubInput = {
    circuit: circuit(round.circuit),
    races: [race(round)],
    grandstands: [],
    locations: [],
    transport: [],
    now: NOW
  }
  const hub = buildCircuitHub(input)
  const html = renderToStaticMarkup(createElement(CircuitHubView, { hub }))
  return { hub, html }
}

describe("2027 WEC ticket status for Fuji, Le Mans and Imola", () => {
  it.each(ROUNDS)("records $name as on sale at its official seller", round => {
    const entry = RACE_TICKET_STATUS[round.slug]
    const imola = round.slug === "6-hours-of-imola-2027-wec-2027"
    expect(entry).toMatchObject({
      status: "on_sale",
      checkedOn: imola ? "2027-01-01" : "2026-12-15",
      sellerName: round.sellerName,
      sellerUrl: round.sellerUrl
    })
    expect(ticketKeyFact(round.slug)).toMatchObject({
      label: round.label,
      checkedOnLabel: imola
        ? "checked January 1, 2027"
        : "checked December 15, 2026",
      sellerUrl: round.sellerUrl
    })
    const prices = entry.prices!
    expect(prices.headline).toContain(round.price)
    expect(prices.lines.length).toBeGreaterThan(1)
    const labels = prices.lines.map(line => line.label)
    expect(new Set(labels).size).toBe(labels.length)
    expect(prices.note).toMatch(/\.$/)
  })

  it.each(ROUNDS)("gives the $circuit hub a Tickets section", round => {
    const { hub, html } = renderHub(round)
    expect(hub.tickets).toHaveLength(1)
    expect(hub.tickets[0]).toMatchObject({
      raceHref: `/races/${round.slug}`,
      sellerUrl: round.sellerUrl,
      sellerName: round.sellerName
    })
    expect(html).toMatch(/<h2 id="tickets"/)
    expect(html).toContain(
      `${round.label} (checked ${round.slug === "6-hours-of-imola-2027-wec-2027" ? "January 1, 2027" : "December 15, 2026"})`
    )
    expect(html).toContain(`href="${round.sellerUrl}"`)
    expect(html).toContain(`href="/races/${round.slug}"`)
    expect(hub.sources).toContainEqual({
      label: `${round.sellerName}: ${round.name}`,
      url: round.sellerUrl,
      checkedOn:
        round.slug === "6-hours-of-imola-2027-wec-2027"
          ? "January 1, 2027"
          : "December 15, 2026"
    })
    expect(hub.faqs.map(faq => faq.sectionId)).toContain("tickets")
  })
})
