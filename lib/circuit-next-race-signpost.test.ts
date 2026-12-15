import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))
import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import type { HubCircuit, HubSeries } from "@/lib/circuit-hubs"
import { circuitIndexCards } from "@/lib/circuit-index-cards"
import { circuitSourceName } from "@/data/circuit-source-names"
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
