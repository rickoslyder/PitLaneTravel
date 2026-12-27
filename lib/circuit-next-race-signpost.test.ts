import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, onTestFinished, vi } from "vitest"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

// Circuits to treat as having no photograph on file, to reach the drawing
// and locator heroes.
const unpicturedCircuits = vi.hoisted(() => new Set<string>())
vi.mock("@/data/circuit-photos", async importOriginal => {
  const actual = await importOriginal<typeof import("@/data/circuit-photos")>()
  const findCircuitPhoto: typeof actual.findCircuitPhoto = (slug, slot) =>
    unpicturedCircuits.has(slug) ? null : actual.findCircuitPhoto(slug, slot)
  return { ...actual, findCircuitPhoto }
})
import { CircuitIndexList } from "@/app/circuits/_components/circuit-index-list"
import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import type { HubCircuit, HubSeries } from "@/lib/circuit-hubs"
import { circuitIndexCards } from "@/lib/circuit-index-cards"
import { circuitIndexEntries } from "@/lib/circuit-index"
import { circuitSourceName } from "@/data/circuit-source-names"
import { SERIES } from "@/config/series"
import { seriesCalendarLinks } from "@/lib/series-calendars"
import {
  buildCircuitHub,
  circuitHubCardSummary,
  type HubRaceInput
} from "./circuit-hub-data"

const NOW = new Date("2026-12-15T12:00:00.000Z")
const STAMP = new Date("2026-01-01T00:00:00.000Z")

const INDYCAR: HubSeries = { slug: "indycar", name: "IndyCar", sortOrder: 3 }
const MOTOGP: HubSeries = { slug: "motogp", name: "MotoGP", sortOrder: 2 }

function circuit(
  name: string,
  series: HubSeries[],
  overrides: Partial<HubCircuit> = {}
): HubCircuit {
  return {
    series,
    id: `circuit-${name}`,
    name,
    location: "Lebanon, Tennessee",
    country: "United States",
    latitude: "36.0",
    longitude: "-86.0",
    imageUrl: null,
    trackMapUrl: null,
    timezoneId: "America/Chicago",
    timezoneName: null,
    openf1Key: null,
    openf1ShortName: null,
    websiteUrl: "https://example.com/",
    createdAt: STAMP,
    updatedAt: STAMP,
    ...overrides
  }
}

const FINISHED_INDYCAR: HubRaceInput = {
  id: "music-city-2026",
  name: "Music City Grand Prix",
  slug: "music-city-grand-prix-2026-indycar-2026",
  season: 2026,
  date: "2026-07-19T00:00:00.000Z",
  weekend_start: "2026-07-17T00:00:00.000Z",
  weekend_end: "2026-07-19T00:00:00.000Z",
  status: "completed",
  is_sprint_weekend: false,
  series: { slug: "indycar", name: "IndyCar" }
}

function hubInput(c: HubCircuit, races: HubRaceInput[]) {
  return {
    circuit: c,
    races,
    grandstands: [],
    locations: [],
    transport: [],
    now: NOW
  }
}

describe("Nashville Superspeedway next race", () => {
  const nashville = circuit("Nashville Superspeedway", [INDYCAR])

  it("reads the 2027 NASCAR weekend from the circuit's race data", () => {
    const hub = buildCircuitHub(hubInput(nashville, [FINISHED_INDYCAR]))
    const next = hub.hero.nextRaces[0]
    expect(next.dates).toBe("June 4–6, 2027")
    expect(next.seriesName).toBe("NASCAR")
    expect(next.state).toBe("upcoming")
    expect(next.external).toBe(true)
    expect(next.href).toMatch(/^https:\/\/www\.nashvillesuperspeedway\.com\//)
    expect(hub.hero.otherSeries).toEqual(["NASCAR"])
    expect(hub.hero.calendars).toEqual([])
    expect(hub.upcomingRaces.map(race => race.dates)).toEqual([
      "June 4–6, 2027"
    ])
    expect(hub.upcomingRaces[0].detail).toContain("Cup Series Sunday, June 6")
  })

  it("shows the weekend on the hub card and sorts by its start", () => {
    const cards = circuitIndexCards(
      [nashville],
      [{ ...FINISHED_INDYCAR, circuit_id: nashville.id }],
      NOW
    )
    const card = cards["nashville-superspeedway"]
    expect(card.nextRace?.dates).toBe("June 4–6, 2027")
    expect(card.nextRace?.external).toBe(true)
    expect(card.otherSeries).toEqual(["NASCAR"])
    expect(card.nextRaceStart).toBe("2027-06-04T00:00:00.000Z")
    expect(card.calendars).toEqual([])
  })

  it("renders the date first in a boxed Next race signpost", () => {
    const hub = buildCircuitHub(hubInput(nashville, [FINISHED_INDYCAR]))
    const html = renderToStaticMarkup(
      createElement(CircuitHubView, { hub, circuitPicker: [] })
    )
    expect(html).toContain("ch-signpost")
    expect(html).toMatch(/Next race[\s\S]*June 4–6, 2027[\s\S]*Cracker Barrel/)
  })

  it("moves past the weekend once it has finished", () => {
    const hub = buildCircuitHub({
      ...hubInput(nashville, [FINISHED_INDYCAR]),
      now: new Date("2027-06-08T12:00:00.000Z")
    })
    expect(hub.hero.nextRaces).toEqual([])
    expect(hub.finishedRaces.map(race => race.seriesName)).toContain("NASCAR")
  })
})

describe("a circuit with no dated upcoming race", () => {
  const phillipIsland = circuit("Phillip Island Grand Prix Circuit", [MOTOGP], {
    timezoneId: "Australia/Melbourne"
  })

  it("points to the official series calendar", () => {
    const hub = buildCircuitHub(hubInput(phillipIsland, []))
    expect(hub.hero.nextRaces).toEqual([])
    expect(hub.hero.calendars).toEqual([
      {
        label: "Official MotoGP calendar",
        href: "https://www.motogp.com/en/calendar/2027",
        external: true
      }
    ])
    const html = renderToStaticMarkup(
      createElement(CircuitHubView, { hub, circuitPicker: [] })
    )
    expect(html).toContain("Next race")
    expect(html).toContain("Dates not announced yet")
    expect(html).toContain("https://www.motogp.com/en/calendar/2027")
  })

  it("gives the hub card the same signpost data", () => {
    const summary = circuitHubCardSummary(phillipIsland, [], NOW)
    expect(summary.nextRace).toBeNull()
    expect(summary.calendars.map(link => link.href)).toEqual([
      "https://www.motogp.com/en/calendar/2027"
    ])
  })
})

describe("the signpost on each hero visual", () => {
  const cases = [
    {
      visual: "photograph",
      name: "Nashville Superspeedway",
      unpictured: false,
      marker: 'class="ch-hero-media"><figure'
    },
    {
      visual: "track drawing",
      name: "Brands Hatch",
      unpictured: true,
      marker: "data-circuit-track-hero"
    },
    {
      visual: "locator map",
      name: "Harbour Test Circuit",
      unpictured: true,
      marker: 'data-kind="locator"'
    }
  ]

  it.each(cases)(
    "boxes the dates above the race name beside a $visual",
    ({ name, unpictured, marker }) => {
      if (unpictured) {
        unpicturedCircuits.add(name.toLowerCase().replaceAll(" ", "-"))
      }
      onTestFinished(() => {
        unpicturedCircuits.clear()
      })
      const hub = buildCircuitHub(
        hubInput(circuit(name, [MOTOGP]), [
          {
            ...FINISHED_INDYCAR,
            id: "motogp-2027",
            name: "Harbour Grand Prix 2027",
            slug: "harbour-grand-prix-2027-motogp-2027",
            season: 2027,
            date: "2027-08-08T00:00:00.000Z",
            weekend_start: "2027-08-06T00:00:00.000Z",
            weekend_end: "2027-08-08T00:00:00.000Z",
            status: "upcoming",
            series: { slug: "motogp", name: "MotoGP" }
          }
        ])
      )
      const html = renderToStaticMarkup(
        createElement(CircuitHubView, { hub, circuitPicker: [] })
      )
      expect(html).toContain(marker)
      expect(html.match(/class="ch-signpost"/g)).toHaveLength(1)
      expect(html).toMatch(
        /class="ch-signpost-date">[^<]*2027<\/p><p class="ch-signpost-race">/
      )
    }
  )
})

describe("circuit index cards", () => {
  const nashville = circuit("Nashville Superspeedway", [INDYCAR])
  const assen = circuit("TT Circuit Assen", [MOTOGP], {
    location: "Assen",
    country: "Netherlands",
    timezoneId: "Europe/Amsterdam"
  })
  const hubs = [nashville, assen]
  const entries = circuitIndexEntries(hubs, [])
  const html = renderToStaticMarkup(
    createElement(CircuitIndexList, {
      entries,
      seriesEntries: entries,
      cards: circuitIndexCards(
        hubs,
        [{ ...FINISHED_INDYCAR, circuit_id: nashville.id }],
        NOW
      )
    })
  )
  const card = (slug: string) =>
    html
      .split("<article")
      .find(part => part.includes(`data-circuit-card="${slug}"`)) ?? ""

  it("boxes the Nashville dates above the race name and series", () => {
    expect(card("nashville-superspeedway")).toMatch(
      /class="ci-next"[\s\S]*Next race[\s\S]*class="ci-next-dates">June 4–6, 2027<\/p><p class="ci-next-race">[\s\S]*Cracker Barrel[\s\S]*class="ci-next-series">NASCAR/
    )
  })

  it("links the calendar from a card with no dated race", () => {
    expect(card("tt-circuit-assen")).toContain("Dates not announced yet")
    expect(card("tt-circuit-assen")).toContain(
      "https://www.motogp.com/en/calendar/2027"
    )
  })

  it("shows the Assen grandstand photograph with its credit", () => {
    expect(card("tt-circuit-assen")).toContain(
      "assen-geert-timmer-tribune-2025"
    )
    expect(card("tt-circuit-assen")).toContain("TeamEG00")
    expect(card("tt-circuit-assen")).not.toContain("motogp-leaders")
  })

  it("writes the map data credit on a card that draws the track", () => {
    onTestFinished(() => {
      unpicturedCircuits.clear()
    })
    unpicturedCircuits.add("tt-circuit-assen")
    const drawn = renderToStaticMarkup(
      createElement(CircuitIndexList, {
        entries,
        seriesEntries: entries,
        cards: circuitIndexCards(hubs, [], NOW)
      })
    )
    const assenCard =
      drawn
        .split("<article")
        .find(part => part.includes('data-circuit-card="tt-circuit-assen"')) ??
      ""
    expect(assenCard).toContain("TT Circuit Assen track map")
    expect(assenCard).toContain('class="ci-credit" data-kind="track"')
    expect(assenCard).toContain("data-track-map-credit")
    expect(assenCard).toContain("OpenStreetMap")
    expect(assenCard).not.toContain("data-photo-attribution")
  })

  it("has an official calendar for every series on the site", () => {
    expect(SERIES.length).toBeGreaterThan(0)
    for (const series of SERIES) {
      expect(seriesCalendarLinks([series])).toHaveLength(1)
    }
  })
})

describe("source link names", () => {
  it("names the Nashville sources by publisher and page", () => {
    expect(
      circuitSourceName(
        "https://www.nashvillesuperspeedway.com/fans/directions/"
      )
    ).toBe("Nashville Superspeedway: Directions")
  })

  it("never falls back to the raw address", () => {
    const name = circuitSourceName(
      "https://www.silverstone.co.uk/visit/getting-here-by-train"
    )
    expect(name).toBe("Getting here by train (silverstone.co.uk)")
    expect(circuitSourceName("https://www.gplb.com/")).toBe(
      "Official website (gplb.com)"
    )
  })
})
