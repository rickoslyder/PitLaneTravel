import { existsSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import { RaceHero } from "@/components/races/hero/RaceHero"
import { RaceCrossNote } from "@/components/races/race-cross-note"
import { RaceKeyFacts } from "@/components/races/race-key-facts"
import {
  raceInfoContent,
  RaceInfoTab
} from "@/components/races/tabs/RaceInfoTab"
import { TrackMap } from "@/components/races/track-map"
import { RACE_TICKET_STATUS } from "@/data/race-ticket-status"
import { buildCircuitHub, type HubRaceInput } from "@/lib/circuit-hub-data"
import type { HubCircuit, HubSeries } from "@/lib/circuit-hubs"
import { getCircuitTravelContent } from "@/lib/circuit-travel-content"
import { formatDistanceKm } from "@/lib/format-distance"
import { loadRacePageContent } from "@/lib/load-race-page-content"
import { ticketKeyFact } from "@/lib/race-key-facts"
import { buildRacePageMetadata } from "@/lib/race-page-metadata"
import {
  BAHRAIN_IN_MALAYSIA_2026_SLUG,
  BAHRAIN_SAKHIR_2026_SLUG,
  GERMANY_MOTOGP_2027_SLUG,
  SPA_WEC_2027_SLUG,
  withPublicRaceName,
  withRacePageOverrides
} from "@/lib/race-page-overrides"
import {
  transportRowsForSeries,
  travelContentForSeries
} from "@/lib/series-travel-content"
import type { RaceWithDetails } from "@/types/race"

const ASSEN_SLUG = "grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027"
const STAMP = new Date("2026-01-01T00:00:00.000Z")
const NOW = new Date("2026-12-07T12:00:00.000Z")

/** Belgian Grand Prix shuttle times, fares and car park hours. */
const F1_ONLY =
  /City Shuttle|TEC |07:30|13:00|16:30|19:30|06:00|22:00|€3\.50|€56|€63/

function spaWecRace(): RaceWithDetails {
  return {
    id: "spa-wec-2027",
    slug: SPA_WEC_2027_SLUG,
    name: "TotalEnergies 6 Hours of Spa-Francorchamps 2027",
    season: 2027,
    status: "upcoming",
    date: "2027-05-15T12:00:00.000Z",
    weekend_start: "2027-05-13T00:00:00.000Z",
    weekend_end: "2027-05-15T12:00:00.000Z",
    country: "Belgium",
    description: null,
    series: {
      slug: "wec",
      name: "World Endurance Championship",
      short_name: "WEC"
    },
    circuit_hub_path: "/circuits/circuit-de-spa-francorchamps",
    circuit: {
      id: "spa",
      name: "Circuit de Spa-Francorchamps",
      location: "Stavelot",
      country: "Belgium",
      timezone_id: "Europe/Brussels",
      image_url: null,
      track_map_url:
        "https://example.supabase.co/storage/circuit_maps/belgium_circuit.png",
      details: { length: 7.004, corners: 19, drs_zones: 2 },
      locations: [],
      local_attractions: [],
      transport_info: [
        {
          id: "t1",
          circuit_id: "spa",
          type: "parking",
          name: "parking",
          description: "Multiple parking areas with shuttle service",
          options: null
        }
      ]
    }
  } as unknown as RaceWithDetails
}

describe("2027 ticket status", () => {
  it("has the Dutch TT on sale at the official event store", () => {
    expect(RACE_TICKET_STATUS[ASSEN_SLUG]).toMatchObject({
      status: "on_sale",
      checkedOn: "2026-12-07",
      sellerName: "Official MotoGP ticket store",
      sellerUrl: "https://tickets.motogp.com/en/21141-netherlands/"
    })
  })

  it("has Spa WEC on sale since June 16, 2026 at Ticketmaster Belgium", () => {
    const entry = RACE_TICKET_STATUS[SPA_WEC_2027_SLUG]
    expect(entry).toMatchObject({
      status: "on_sale",
      onSaleDate: "2026-06-16",
      checkedOn: "2026-12-07",
      sellerName: "Ticketmaster Belgium"
    })
    expect(ticketKeyFact(SPA_WEC_2027_SLUG)).toMatchObject({
      label: "On sale since June 16, 2026",
      checkedOnLabel: "checked December 7, 2026"
    })
    const labels = entry.prices!.lines.map(line => line.label)
    expect(new Set(labels).size).toBe(labels.length)
    expect(labels).toHaveLength(14)
  })
})

describe("2027 6 Hours of Spa race page", () => {
  it("shows start time, track figures and prices in key facts", () => {
    const html = renderToStaticMarkup(
      createElement(RaceKeyFacts, { race: spaWecRace() })
    )
    expect(html).toContain("Saturday, May 15, 2027, 2:00 PM local time")
    expect(html).toContain("4.4 miles (7.004 km), 20 turns")
    expect(html).toContain("On sale since June 16, 2026")
    expect(html).toContain("€65 for the weekend")
    expect(html).toContain("Ticketmaster Belgium")
    expect(html).not.toContain("DRS")
  })

  it("replaces the Formula 1 diagram with the licensed map and drops DRS", () => {
    const race = withRacePageOverrides(spaWecRace())
    expect(race.circuit?.details).toMatchObject({ corners: 20, drs_zones: 0 })
    const html = renderToStaticMarkup(
      createElement(TrackMap, {
        trackMapUrl: race.circuit?.track_map_url,
        name: "Circuit de Spa-Francorchamps",
        circuitName: race.circuit?.name,
        seriesSlug: race.series?.slug
      })
    )
    expect(html).toContain(
      "/images/track-maps/circuit-de-spa-francorchamps.svg"
    )
    expect(html).not.toContain("circuit_maps")
    expect(html).toContain("OpenStreetMap contributors")
    expect(html).toContain("https://www.openstreetmap.org/copyright")
    expect(html).toContain("ODbL")
  })

  it("keeps Belgian Grand Prix transport off every section", () => {
    const race = withRacePageOverrides(spaWecRace())
    const content = loadRacePageContent(race)
    const { fill } = raceInfoContent(race, undefined, content)
    const text = JSON.stringify([
      content.travelContent,
      fill,
      race.circuit?.transport_info
    ])
    expect(text).not.toMatch(F1_ONLY)
    expect(text).not.toContain("with shuttle service")
    expect(text).toContain("Verviers-Central is the nearest station.")
    expect(text).toContain(
      "The 2027 WEC shuttle plan and parking hours have not been published."
    )
    expect(fill.sections.map(section => section.id)).toEqual(
      expect.arrayContaining(["getting-there", "where-to-stay", "weekend"])
    )
    const weekend = fill.sections.find(section => section.id === "weekend")!
    expect(weekend.paragraphs[0]).toContain(
      "Thursday and Friday session times have not been published yet."
    )
    expect(weekend.sessions.map(session => session.name)).toEqual(["Race"])
    expect(weekend.sessions[0].time).toContain("2:00 PM")
  })

  it("renders the Information tab with WEC access notes and the licensed map", () => {
    const race = withRacePageOverrides(spaWecRace())
    const content = loadRacePageContent(race)
    const html = renderToStaticMarkup(
      createElement(RaceInfoTab, { race, ...content })
    )
    expect(html).not.toMatch(F1_ONLY)
    expect(html).not.toContain("DRS Zones")
    expect(html).not.toContain("circuit_maps")
    // The series template's WEC facts, with this page's published figures.
    for (const fact of [
      "Lap length",
      "7.004",
      "4.4",
      "miles (<span>7.004</span> km)",
      "Race format"
    ]) {
      expect(html).toContain(fact)
    }
    expect(html).toContain("Shuttles and parking")
    expect(html).toContain(
      "/images/track-maps/circuit-de-spa-francorchamps.svg"
    )
    expect(html).toContain("May 15")
  })

  it("leaves the Belgian Grand Prix and other circuits as published", () => {
    const spa = getCircuitTravelContent("circuit-de-spa-francorchamps")!
    expect(travelContentForSeries(spa, { seriesSlug: "f1" })).toBe(spa)
    const assen = getCircuitTravelContent("tt-circuit-assen")!
    expect(travelContentForSeries(assen, { seriesSlug: "wec" })).toBe(assen)
    const rows = [{ id: "1", name: "parking" }]
    expect(
      transportRowsForSeries(rows, {
        circuitSlug: "circuit-de-spa-francorchamps",
        seriesSlug: "f1"
      })
    ).toBe(rows)
  })

  it("uses the licensed WEC photograph with its crops, caption and credit", () => {
    const html = renderToStaticMarkup(
      createElement(RaceHero, {
        race: spaWecRace(),
        onTabChange: () => undefined
      })
    )
    expect(html).not.toContain("data-race-hero-fallback")
    expect(html).not.toContain("photo coming soon")
    for (const file of [
      "spa-wec-hypercar-start-2024.webp",
      "spa-wec-hypercar-start-2024-hero-1800.webp",
      "spa-wec-hypercar-start-2024-mobile.webp"
    ]) {
      expect(html).toContain(`/images/race-cards/${file}`)
      expect(
        existsSync(path.join(process.cwd(), "public/images/race-cards", file))
      ).toBe(true)
    }
    expect(html).toContain(
      "The Hypercar field at the start of the 6 Hours of Spa-Francorchamps (2024)."
    )
    expect(html).toContain("MarcelX42")
    expect(html).toContain("CC BY-SA 4.0</a> (cropped), via")
  })
})

function hubCircuit(name: string, series: HubSeries): HubCircuit {
  return {
    series: [series],
    id: "circuit-1",
    name,
    location: null,
    country: "Netherlands",
    latitude: "52.9616667",
    longitude: "6.5233333",
    imageUrl: null,
    trackMapUrl: null,
    timezoneId: "Europe/Amsterdam",
    timezoneName: null,
    openf1Key: null,
    openf1ShortName: null,
    websiteUrl: null,
    createdAt: STAMP,
    updatedAt: STAMP
  } as unknown as HubCircuit
}

function renderHub(
  name: string,
  series: HubSeries,
  race: Partial<HubRaceInput>
) {
  const hub = buildCircuitHub({
    circuit: hubCircuit(name, series),
    races: [
      {
        id: "r1",
        season: 2027,
        date: "2027-06-27T00:00:00.000Z",
        status: "upcoming",
        is_sprint_weekend: false,
        series: { slug: series.slug, name: series.name },
        ...race
      } as HubRaceInput
    ],
    grandstands: [],
    locations: [],
    transport: [],
    now: NOW
  })
  return {
    hub,
    html: renderToStaticMarkup(createElement(CircuitHubView, { hub }))
  }
}

describe("circuit hubs", () => {
  it("fills the Assen page with the map, figures, tickets and stands", () => {
    const { hub, html } = renderHub(
      "TT Circuit Assen",
      { slug: "motogp", name: "MotoGP", sortOrder: 2 },
      { name: "Grand Prix of the Netherlands 2027", slug: ASSEN_SLUG }
    )
    expect(hub.sections.map(section => section.id)).toContain("seating")
    expect(html).toContain("/images/track-maps/tt-circuit-assen.svg")
    expect(html).toContain("2.8 miles (4.542 km)")
    expect(html).toContain("18 (12 right, 6 left)")
    expect(html).toContain("Ossebroeken Grandstand")
    expect(html).toContain("On sale (checked December 7, 2026)")
    expect(html).not.toMatch(/coming soon|provisional|Ossebroken|\$\d/i)
  })

  it("shows the credited hero photo, track map and lap length on the Le Mans circuit page", () => {
    const { hub, html } = renderHub(
      "Circuit de la Sarthe",
      { slug: "wec", name: "World Endurance Championship", sortOrder: 3 },
      {
        name: "24 Hours of Le Mans 2027",
        slug: "24-hours-of-le-mans-2027-wec-2027"
      }
    )
    expect(hub.sections.map(section => section.id)).not.toContain("seating")
    expect(html).toContain("le-mans-esses-night-2014.webp")
    expect(html).toContain("Nic Redhead")
    expect(html).toContain("/images/track-maps/circuit-de-la-sarthe.svg")
    expect(html).toContain("OpenStreetMap contributors")
    expect(html).toContain("13.626 km (8 miles)")
  })

  it("labels the Spa travel copy as Belgian Grand Prix information", () => {
    const { hub, html } = renderHub(
      "Circuit de Spa-Francorchamps",
      { slug: "f1", name: "Formula 1", sortOrder: 0 },
      {
        name: "Belgian Grand Prix 2027",
        slug: "belgian-grand-prix-2027-f1-2027"
      }
    )
    expect(html).toContain("Belgian Grand Prix information")
    expect(html).toContain(`href="/races/${SPA_WEC_2027_SLUG}"`)
    expect(html).toContain("City Shuttles")
    expect(
      hub.faqs.find(faq => faq.answer.includes("City Shuttle"))?.answer
    ).toMatch(/^Belgian Grand Prix information\./)
  })
})

describe("Sachsenring", () => {
  const content = getCircuitTravelContent("sachsenring")!
  const text = JSON.stringify(content)

  it("gives the measured walking distance in the site format", () => {
    const distance = formatDistanceKm(1.57, {
      approximate: true,
      style: "long"
    })
    expect(distance).toBe("about 1 mile (1.57 km)")
    expect(text).toContain(distance!)
    expect(text).toContain("OpenStreetMap contributors, ODbL")
    expect(text).not.toContain("pending.")
  })

  it("drops the provisional wording and names the hotel list's owner", () => {
    expect(text).not.toMatch(/provisional|circuit's own/i)
    expect(text).toContain("Fahrsicherheitszentrum Sachsenring")
    const race = withRacePageOverrides({
      slug: GERMANY_MOTOGP_2027_SLUG,
      description: "Provisional. Dates can still change.",
      circuit: null
    } as unknown as RaceWithDetails)
    expect(race.description).toContain("July 9–11, 2027")
    expect(race.description).not.toMatch(/provisional/i)
  })
})

describe("2026 Bahrain Grand Prix pages", () => {
  const stored = "Bahrain Grand Prix 2026"
  const title = (slug: string) =>
    buildRacePageMetadata({
      raceName: withPublicRaceName({ slug, name: stored }).name
    }).title

  it("gives the two pages different titles and headings", () => {
    expect(title(BAHRAIN_IN_MALAYSIA_2026_SLUG)).toBe(
      "Bahrain Grand Prix in Malaysia 2026: Race Weekend Guide"
    )
    expect(title(BAHRAIN_SAKHIR_2026_SLUG)).toBe(
      "Bahrain Grand Prix 2026: Race Weekend Guide"
    )
  })

  it("links each page to the other", () => {
    const note = (slug: string) =>
      renderToStaticMarkup(createElement(RaceCrossNote, { slug }))
    const cancelled = note(BAHRAIN_SAKHIR_2026_SLUG)
    expect(cancelled).toContain("Moved to Sepang, Malaysia, October 2–4")
    expect(cancelled).toContain(
      `href="/races/${BAHRAIN_IN_MALAYSIA_2026_SLUG}"`
    )
    const sepang = note(BAHRAIN_IN_MALAYSIA_2026_SLUG)
    expect(sepang).toContain(`href="/races/${BAHRAIN_SAKHIR_2026_SLUG}"`)
    expect(sepang).toContain("https://www.formula1.com/en/racing/2026/bahrain")
    expect(note("bahrain-grand-prix-2027-f1-2027")).toBe("")
  })
})
