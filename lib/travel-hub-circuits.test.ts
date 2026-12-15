import { describe, expect, it } from "vitest"
import { getCircuitTravelContent } from "@/lib/circuit-travel-content"
import {
  buildTravelHubCircuits,
  seasonChipForRaces,
  seasonChipLabel,
  travelHubStats,
  compareTravelHubCircuitNames
} from "@/lib/travel-hub-circuits"
import { TRAVEL_HUB_SLUGS } from "@/lib/travel-hubs"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"

const SAMPLE_CIRCUITS = [
  {
    slug: "circuit-de-la-sarthe",
    name: "Circuit de la Sarthe",
    location: "Le Mans, France",
    country: "France",
    latitude: 47.95,
    longitude: 0.224
  },
  {
    slug: "yas-marina-circuit",
    name: "Yas Marina Circuit",
    location: "Abu Dhabi, United Arab Emirates",
    country: "United Arab Emirates",
    latitude: 24.467,
    longitude: 54.603
  },
  {
    slug: "autodromo-jose-carlos-pace",
    name: "Autódromo José Carlos Pace",
    location: "São Paulo, Brazil",
    country: "Brazil",
    latitude: -23.701,
    longitude: -46.697
  },
  {
    slug: "kansas-speedway",
    name: "Kansas Speedway",
    location: "Kansas City, United States",
    country: "United States",
    latitude: 39.115,
    longitude: -94.831
  },
  {
    slug: "balaton-park-circuit",
    name: "Balaton Park Circuit",
    location: "Balatonfőkajár, Hungary",
    country: "Hungary",
    latitude: 46.97,
    longitude: 18.2
  },
  {
    slug: "phillip-island-grand-prix-circuit",
    name: "Phillip Island Grand Prix Circuit",
    location: "Phillip Island, Australia",
    country: "Australia",
    latitude: -38.5,
    longitude: 145.23
  }
]

describe("seasonChipForRaces", () => {
  it("labels a past, 2026-only calendar as Raced in 2026", () => {
    expect(
      seasonChipForRaces([
        { season: 2026, status: "completed", date: "2026-06-01" }
      ])
    ).toBe("raced-in-2026")
    expect(seasonChipLabel("raced-in-2026")).toBe(TRAVEL_HUB_UI.racedIn2026)
  })

  it("does not chip a still-current 2026-only calendar", () => {
    expect(
      seasonChipForRaces([
        { season: 2026, status: "upcoming", date: "2026-12-15" }
      ])
    ).toBeNull()
  })

  it("does not chip a circuit that also has a later season", () => {
    expect(
      seasonChipForRaces([
        { season: 2026, status: "completed" },
        { season: 2027, status: "upcoming" }
      ])
    ).toBeNull()
  })
})

describe("buildTravelHubCircuits", () => {
  const flights = buildTravelHubCircuits("flights", SAMPLE_CIRCUITS, [
    {
      circuitSlug: "balaton-park-circuit",
      season: 2026,
      status: "completed",
      date: "2026-05-01",
      slug: "balaton-2026-motogp-2026",
      series: { slug: "motogp", name: "MotoGP" }
    },
    {
      circuitSlug: "phillip-island-grand-prix-circuit",
      season: 2026,
      status: "completed",
      date: "2026-04-01",
      slug: "phillip-island-2026-motogp-2026",
      series: { slug: "motogp", name: "MotoGP" }
    }
  ])

  it("keeps every A–Z row and adds published hubs that the table does not list", () => {
    expect(flights.length).toBeGreaterThanOrEqual(72)
    expect(flights.some(circuit => circuit.slug === "kansas-speedway")).toBe(
      true
    )
    expect(
      flights.some(circuit => circuit.slug === "circuit-de-la-sarthe")
    ).toBe(true)
  })

  it("does not list Le Mans-Arnage as a fly-in airport", () => {
    const sarthe = flights.find(
      circuit => circuit.slug === "circuit-de-la-sarthe"
    )
    expect(sarthe).toBeDefined()
    expect(sarthe?.airports.some(airport => airport.code === "LME")).toBe(false)
    expect(sarthe?.airports.some(airport => /arnage/i.test(airport.name))).toBe(
      false
    )
    expect(sarthe?.airports.some(airport => airport.code === "CDG")).toBe(true)
    expect(sarthe?.airports.some(airport => airport.code === "ORY")).toBe(true)
  })

  it("does not ship the unofficial GRU 30 km or AUH 30 min figures", () => {
    const packed = JSON.stringify(flights)
    expect(packed).not.toMatch(/GRU[\s\S]{0,80}30\s*km/i)
    expect(packed).not.toMatch(/30\s*km[\s\S]{0,80}GRU/i)
    expect(packed).not.toMatch(/AUH[\s\S]{0,80}30\s*min/i)
    expect(packed).not.toMatch(/30\s*min[\s\S]{0,80}AUH/i)
    const yas = flights.find(circuit => circuit.slug === "yas-marina-circuit")
    const auh = yas?.airports.find(airport => airport.code === "AUH")
    expect(auh?.distance === "30 min" || auh?.transferTime === "30 min").toBe(
      false
    )
    expect(auh?.transferTime).not.toBe("about 30 min")
    const interlagos = flights.find(
      circuit => circuit.slug === "autodromo-jose-carlos-pace"
    )
    const gru = interlagos?.airports.find(airport => airport.code === "GRU")
    if (gru) {
      expect(gru.distance ?? "").not.toMatch(/^\s*30\s*km\s*$/i)
      expect(gru.distance ?? "").not.toMatch(/about 30 km/i)
    }
  })

  it("uses official F1 ticketing wording for Sabiha Gökçen", () => {
    const istanbul = flights.find(circuit => circuit.slug === "istanbul-park")
    const saw = istanbul?.airports.find(airport => airport.code === "SAW")
    expect(saw?.distance).toMatch(/15–20 km/)
    expect(JSON.stringify(saw)).not.toMatch(/About 20 minutes/)
  })

  it("gives Balaton and Phillip Island the Raced in 2026 chip", () => {
    const balaton = flights.find(
      circuit => circuit.slug === "balaton-park-circuit"
    )
    const island = flights.find(
      circuit => circuit.slug === "phillip-island-grand-prix-circuit"
    )
    expect(balaton?.seasonChip).toBe("raced-in-2026")
    expect(island?.seasonChip).toBe("raced-in-2026")
  })

  it("links only to travel section ids that exist on the published circuit hubs", () => {
    for (const slug of TRAVEL_HUB_SLUGS) {
      const records = buildTravelHubCircuits(slug, SAMPLE_CIRCUITS, [])
      for (const circuit of records) {
        const match = /\/circuits\/([a-z0-9-]+)#([A-Za-z0-9-]+)$/.exec(
          circuit.sectionHref
        )
        expect(match, circuit.sectionHref).toBeTruthy()
        const content = getCircuitTravelContent(circuit.slug)
        if (!content) continue
        const hash = match![2]
        const sectionId =
          hash === "getting-around" ? "getting-around-on-race-weekend" : hash
        expect(
          content.sections.some(section => section.id === sectionId),
          `${slug} ${circuit.slug} #${hash}`
        ).toBe(true)
      }
    }
  })

  it("computes stat tiles from the records rather than typed totals", () => {
    const stats = travelHubStats("flights", flights)
    expect(stats[0]).toEqual({
      label: "Circuits",
      value: String(flights.length)
    })
    expect(Number(stats[2]?.value)).toBe(
      flights.filter(circuit => circuit.hasNotes).length
    )
  })

  it("keeps public records free of internal paths and review shorthand", () => {
    const packed = TRAVEL_HUB_SLUGS.map(slug =>
      JSON.stringify(buildTravelHubCircuits(slug, SAMPLE_CIRCUITS, []))
    ).join("\n")
    expect(packed).not.toMatch(/\/workspace\//)
    expect(packed).not.toMatch(/\bHOLD\b/)
    expect(packed).not.toMatch(/\bTODO\b/)
    expect(packed.toLowerCase()).not.toMatch(
      /\b(agent id|bot id|sendtoagent|cloud agent)\b/
    )
  })

  it("labels Kansas Speedway as IndyCar from the Writer A–Z row", () => {
    const kansas = flights.find(circuit => circuit.slug === "kansas-speedway")
    expect(kansas?.seriesLabel).toBe("IndyCar")
    expect(kansas?.series.map(item => item.slug)).toEqual(["indycar"])
    expect(kansas?.where).toBe("Kansas City, Kansas, United States")
    expect(kansas?.writerSeeGuide).toBe(true)
  })

  it("shows the published road distance for Kansas City International", () => {
    const kansas = flights.find(circuit => circuit.slug === "kansas-speedway")
    const mci = kansas?.airports.find(airport => airport.code === "MCI")
    expect(mci).toBeDefined()
    expect(mci?.distance).toBe("about 37.4 km")
  })

  it("sorts circuit names without regard to case or accents", () => {
    expect(
      compareTravelHubCircuitNames("istanbul park", "Kansas Speedway")
    ).toBeLessThan(0)
    expect(
      compareTravelHubCircuitNames("Kansas Speedway", "las vegas strip circuit")
    ).toBeLessThan(0)
    const names = flights.map(circuit => circuit.name)
    const sorted = [...names].sort(compareTravelHubCircuitNames)
    expect(names).toEqual(sorted)
  })

  it("keeps the Writer Sarthe airports and LME note, without adding Nantes", () => {
    const sarthe = flights.find(
      circuit => circuit.slug === "circuit-de-la-sarthe"
    )
    expect(sarthe).toBeDefined()
    const writerCodes = (sarthe?.writerAirports ?? []).map(
      airport => airport.code
    )
    expect(writerCodes).toEqual(["CDG", "ORY"])
    expect(sarthe?.writerNotes.join(" ")).toMatch(
      /Le Mans-Arnage aerodrome.*LME.*business aviation only/
    )
    expect(
      (sarthe?.writerAirports ?? []).some(airport => airport.code === "NTE")
    ).toBe(false)
    expect(sarthe?.writerNotes.join(" ")).not.toMatch(/\bNTE\b/)
  })

  it("gives Sepang a KUL badge and an official airport URL", () => {
    const sepang = flights.find(
      circuit => circuit.slug === "petronas-sepang-international-circuit"
    )
    const kul = [
      ...(sepang?.writerAirports ?? []),
      ...(sepang?.airports ?? [])
    ].find(
      airport => airport.code === "KUL" || /Kuala Lumpur/i.test(airport.name)
    )
    expect(kul?.code).toBe("KUL")
    expect(kul?.href).toBe("https://www.malaysiaairports.com.my/en/klia1")
  })
})
