import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import { getBuiltIndyCarVenue } from "@/content/indycar-venues"
import type { SelectGrandstand } from "@/db/schema"
import type { HubCircuit, HubSeries } from "@/lib/circuit-hubs"
import { buildCircuitHub, type HubRaceInput } from "@/lib/circuit-hub-data"
import { canonicalUrl } from "@/lib/site-metadata"
import { indyCarPlainText } from "./indycar-text"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

/**
 * The same page with and without the IndyCar block. With `built` off, the
 * view sees no built venue, which is how the page read before the guide.
 */
const state = vi.hoisted(() => ({ built: true }))
vi.mock("@/content/indycar-venues", async importOriginal => {
  const actual =
    await importOriginal<typeof import("@/content/indycar-venues")>()
  return {
    ...actual,
    getBuiltIndyCarVenue: (slug: string | null | undefined) =>
      state.built ? actual.getBuiltIndyCarVenue(slug) : null
  }
})

const NOW = new Date("2026-12-07T12:00:00.000Z")
const STAMP = new Date("2026-01-01T00:00:00.000Z")
const F1: HubSeries = { slug: "f1", name: "Formula 1", sortOrder: 0 }
const MOTOGP: HubSeries = { slug: "motogp", name: "MotoGP", sortOrder: 2 }
const INDYCAR: HubSeries = { slug: "indycar", name: "IndyCar", sortOrder: 3 }

const CIRCUIT: HubCircuit = {
  // Stored order: Formula 1 first, then the series sort order.
  series: [F1, MOTOGP, INDYCAR],
  id: "circuit-bcn",
  name: "Circuit de Barcelona-Catalunya",
  location: "Montmeló",
  country: "Spain",
  latitude: "41.5667000",
  longitude: "2.2611000",
  imageUrl: null,
  trackMapUrl: null,
  timezoneId: "Europe/Madrid",
  timezoneName: null,
  openf1Key: null,
  openf1ShortName: null,
  websiteUrl: "https://www.circuitcat.com/",
  createdAt: STAMP,
  updatedAt: STAMP
}

function race(overrides: Partial<HubRaceInput>): HubRaceInput {
  return {
    id: "race",
    name: "Spanish Grand Prix 2027",
    slug: "spanish-grand-prix-2027-f1-2027",
    season: 2027,
    date: "2027-06-06T00:00:00.000Z",
    weekend_start: "2027-06-04T00:00:00.000Z",
    weekend_end: "2027-06-06T00:00:00.000Z",
    status: "upcoming",
    is_sprint_weekend: false,
    series: F1,
    ...overrides
  }
}

const RACES: HubRaceInput[] = [
  race({ id: "f1" }),
  race({
    id: "motogp",
    name: "Grand Prix of Catalonia 2027",
    slug: "grand-prix-of-catalunya-2027-motogp-2027",
    date: "2027-09-12T00:00:00.000Z",
    weekend_start: "2027-09-10T00:00:00.000Z",
    weekend_end: "2027-09-12T00:00:00.000Z",
    series: MOTOGP
  }),
  race({
    id: "indycar",
    name: "Grand Prix of Barcelona 2027",
    slug: "grand-prix-of-barcelona-2027-indycar-2027",
    date: "2027-07-18T00:00:00.000Z",
    weekend_start: "2027-07-16T00:00:00.000Z",
    weekend_end: "2027-07-18T00:00:00.000Z",
    series: INDYCAR
  })
]

const STAND: SelectGrandstand = {
  id: "stand-1",
  circuitId: CIRCUIT.id,
  name: "Main Grandstand",
  slug: "main-grandstand",
  description: null,
  viewRating: 4,
  covered: true,
  hasBigScreen: false,
  priceTier: "mid",
  typicalPrice: null,
  priceCurrency: "EUR",
  bestFor: "Pit lane",
  pros: null,
  cons: null,
  viewsOf: null,
  sunExposure: "shaded",
  imageUrl: null,
  createdAt: STAMP,
  updatedAt: STAMP
}

function renderPage() {
  const hub = buildCircuitHub({
    circuit: CIRCUIT,
    races: RACES,
    grandstands: [STAND],
    locations: [],
    transport: [],
    now: NOW
  })
  return {
    hub,
    html: renderToStaticMarkup(createElement(CircuitHubView, { hub }))
  }
}

type JsonLd = Record<string, any>

function jsonLd(html: string): JsonLd[] {
  return [
    ...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
    )
  ].map(match => JSON.parse(match[1]))
}

/** The page without the IndyCar block and its link in the "On this page" list. */
function withoutIndyCar(html: string): string {
  const start = html.indexOf('<section id="indycar"')
  if (start < 0) return html
  const tags = /<section\b[^>]*>|<\/section>/g
  tags.lastIndex = start
  let depth = 0
  let end = html.length
  for (let match = tags.exec(html); match; match = tags.exec(html)) {
    depth += match[0] === "</section>" ? -1 : 1
    if (depth === 0) {
      end = tags.lastIndex
      break
    }
  }
  return (html.slice(0, start) + html.slice(end)).replace(
    /<li><a href="#indycar"[^>]*>IndyCar<\/a><\/li>/,
    ""
  )
}

describe("Barcelona circuit page with the IndyCar guide", () => {
  state.built = false
  const control = renderPage()
  state.built = true
  const withGuide = renderPage()
  const venue = getBuiltIndyCarVenue("circuit-de-barcelona-catalunya")!

  it("adds the IndyCar block, clearly scoped, beside the Formula 1 and MotoGP content", () => {
    expect(withGuide.hub.series).toEqual(["Formula 1", "MotoGP", "IndyCar"])
    expect(withGuide.html).toContain('<section id="indycar"')
    expect(withGuide.html).toContain(
      "IndyCar at Circuit de Barcelona-Catalunya"
    )
    expect(withGuide.html).toContain(
      "This section covers IndyCar only. Formula 1 and MotoGP race here too"
    )
    expect(withGuide.html).toContain('id="indycar-getting-there"')
    expect(withGuide.html).toContain(
      "Zones and prices are on the race page above."
    )
    expect(control.html).not.toContain('id="indycar"')
  })

  it("renders its Formula 1 and MotoGP content unchanged", () => {
    for (const marker of [
      ">Formula 1 grandstands</h3>",
      "These grandstand notes describe Formula 1 seating.",
      'href="/races/spanish-grand-prix-2027-f1-2027"',
      'href="/races/grand-prix-of-catalunya-2027-motogp-2027"',
      "Series: Formula 1, MotoGP and IndyCar"
    ]) {
      expect(withGuide.html, marker).toContain(marker)
    }
    // Structured data is compared separately below.
    const scripts = /<script type="application\/ld\+json">[\s\S]*?<\/script>/g
    expect(withoutIndyCar(withGuide.html).replace(scripts, "")).toBe(
      control.html.replace(scripts, "")
    )
  })

  it("only appends the IndyCar questions to the page's structured data", () => {
    const before = jsonLd(control.html)
    const after = jsonLd(withGuide.html)
    const added = venue.circuitGuide!.faq.map(item => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: indyCarPlainText(item.answer) }
    }))
    const page = before.find(data => data["@type"] === "FAQPage")
    const expected = page
      ? before.map(data =>
          data["@type"] === "FAQPage"
            ? { ...data, mainEntity: [...data.mainEntity, ...added] }
            : data
        )
      : [
          ...before,
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "@id": `${canonicalUrl(withGuide.hub.path)}#indycar-faq`,
            mainEntity: added
          }
        ]
    expect(after).toEqual(expected)
  })
})
