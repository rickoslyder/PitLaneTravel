import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  buildRaceInfoFill,
  raceInfoFillHasData,
  raceInfoFillSectionIds
} from "./race-info-fill"
import { loadRacePageContent } from "./load-race-page-content"
import type { RaceWithDetails } from "@/types/race"

function fillFrom(raceInput: RaceWithDetails, extra = {}) {
  return buildRaceInfoFill(raceInput, {
    ...loadRacePageContent(raceInput),
    ...extra
  })
}

function race(partial: Partial<RaceWithDetails> = {}): RaceWithDetails {
  return {
    id: "race-1",
    name: "Berlin E-Prix 2026 Race 1",
    slug: "berlin-e-prix-2026-race-1-formula-e-2026",
    date: "2026-07-11T12:00:00.000Z",
    weekend_start: "2026-07-11T00:00:00.000Z",
    weekend_end: "2026-07-12T00:00:00.000Z",
    season: 2026,
    status: "completed",
    description: null,
    circuit_hub_path: "/circuits/tempelhof-airport-street-circuit",
    series: {
      id: "s-fe",
      name: "Formula E",
      short_name: "FE",
      slug: "formula-e",
      event_noun: "E-Prix",
      accent_color: null
    },
    circuit: {
      id: "c-berlin",
      name: "Tempelhof Airport Street Circuit",
      location: "Berlin",
      country: "Germany",
      latitude: 0,
      longitude: 0,
      image_url: null,
      track_map_url: null,
      openf1_key: null,
      openf1_short_name: null,
      created_at: "",
      updated_at: "",
      timezone_id: "Europe/Berlin",
      timezone_name: "Europe/Berlin",
      website_url: null,
      details: undefined,
      locations: [],
      transport_info: []
    },
    supporting_series: [],
    ...partial
  } as RaceWithDetails
}

describe("buildRaceInfoFill", () => {
  it("builds a circuit summary from location and the hub path, without inventing layout or a result", () => {
    const fill = buildRaceInfoFill(race())
    const summary = fill.sections.find(
      section => section.id === "circuit-summary"
    )
    expect(summary?.paragraphs[0]).toBe(
      "Tempelhof Airport Street Circuit is in Berlin, Germany."
    )
    expect(summary?.facts.map(fact => fact.term)).not.toContain("Length")
    expect(summary?.facts.map(fact => fact.term)).not.toContain("Layout")
    expect(summary?.facts.map(fact => fact.term)).not.toContain("Lap record")
    expect(summary?.links).toContainEqual({
      label: "Tempelhof Airport Street Circuit guide",
      href: "/circuits/tempelhof-airport-street-circuit"
    })
    expect(raceInfoFillSectionIds(fill)).not.toContain("how-it-went")
    expect(
      fill.sections.find(section => section.id === "how-it-went")
    ).toBeUndefined()
  })

  it("includes length, corners and a lap record only when those values are in the data", () => {
    const fill = buildRaceInfoFill(
      race({
        series: {
          id: "s-f1",
          name: "Formula 1",
          short_name: "F1",
          slug: "f1",
          event_noun: "Grand Prix",
          accent_color: null
        },
        circuit: {
          ...race().circuit!,
          name: "Yas Marina Circuit",
          location: "Abu Dhabi",
          country: "United Arab Emirates",
          details: {
            id: "d1",
            circuit_id: "c1",
            length: 5.281,
            corners: 16,
            drs_zones: 2,
            lap_record_time: "1:25.637",
            lap_record_year: 2024,
            lap_record_driver: "Kevin Magnussen",
            created_at: "",
            updated_at: ""
          }
        }
      })
    )
    const facts = fill.sections.find(s => s.id === "circuit-summary")!.facts
    expect(facts).toContainEqual({
      term: "Length",
      text: "3.3 miles (5.281 km)"
    })
    expect(facts).toContainEqual({ term: "Layout", text: "16 corners" })
    expect(facts).not.toContainEqual({ term: "DRS zones", text: "2" })
    expect(facts.some(fact => fact.term === "Lap record")).toBe(true)
  })

  it("keeps DRS zones for pre-2026 Formula 1 only", () => {
    const fill = buildRaceInfoFill(
      race({
        season: 2025,
        series: {
          id: "s-f1",
          name: "Formula 1",
          short_name: "F1",
          slug: "f1",
          event_noun: "Grand Prix",
          accent_color: null
        },
        circuit: {
          ...race().circuit!,
          name: "Yas Marina Circuit",
          location: "Abu Dhabi",
          country: "United Arab Emirates",
          details: {
            id: "d1",
            circuit_id: "c1",
            length: 5.281,
            corners: 16,
            drs_zones: 2,
            lap_record_time: null,
            lap_record_year: null,
            lap_record_driver: null,
            created_at: "",
            updated_at: ""
          }
        }
      })
    )
    const facts = fill.sections.find(s => s.id === "circuit-summary")!.facts
    expect(facts).toContainEqual({ term: "DRS zones", text: "2" })
  })

  it("omits circuit stats when the page already shows them", () => {
    const fill = buildRaceInfoFill(
      race({
        circuit: {
          ...race().circuit!,
          details: {
            id: "d1",
            circuit_id: "c1",
            length: 5.281,
            corners: 16,
            drs_zones: 2,
            lap_record_time: null,
            lap_record_year: null,
            lap_record_driver: null,
            created_at: "",
            updated_at: ""
          }
        }
      }),
      { omitCircuitStats: true }
    )
    const terms = fill.sections
      .find(section => section.id === "circuit-summary")!
      .facts.map(fact => fact.term)
    expect(terms).not.toContain("Length")
    expect(terms).not.toContain("Layout")
    expect(terms).not.toContain("DRS zones")
  })

  it("uses official airport notes when they are already in the airport data", () => {
    const fill = fillFrom(
      race({
        circuit_hub_path: "/circuits/sachsenring",
        circuit: {
          ...race().circuit!,
          name: "Sachsenring",
          location: "Hohenstein-Ernstthal",
          country: "Germany",
          locations: [],
          transport_info: []
        }
      })
    )
    const getting = fill.sections.find(s => s.id === "getting-there")!
    const airports = getting.cards.filter(card => card.kind === "airport")
    expect(airports.map(card => card.title)).toEqual([
      "Dresden",
      "Leipzig/Halle",
      "Prague Václav Havel"
    ])
    expect(airports[0].value).toBe("59 miles (95 km)")
    expect(airports[1].value).toBe("93 miles (150 km)")
    expect(airports.some(card => /km/.test(card.value ?? ""))).toBe(true)
    expect(
      getting.links.some(
        link => link.external && link.href.startsWith("https://")
      )
    ).toBe(true)
    expect(
      getting.links.every(
        link => !link.external || link.href.startsWith("https://")
      )
    ).toBe(true)
    const stay = fill.sections.find(s => s.id === "where-to-stay")!
    expect(stay.cards.map(card => card.title)).toEqual([
      "Hohenstein-Ernstthal",
      "Chemnitz",
      "Zwickau"
    ])
  })

  it("renders reviewed travel fact cards and does not promise notes on a stub hub", () => {
    const fill = fillFrom(
      race({
        circuit_hub_path: "/circuits/streets-of-markham",
        circuit: {
          ...race().circuit!,
          name: "Streets of Markham",
          location: "Markham",
          country: "Canada",
          locations: [],
          transport_info: []
        }
      })
    )
    const getting = fill.sections.find(s => s.id === "getting-there")!
    expect(getting.cards.find(card => card.kind === "city")).toEqual({
      kind: "city",
      label: "City",
      value: "Markham, Canada"
    })
    const airports = getting.cards.filter(card => card.kind === "airport")
    expect(airports.map(card => card.title)).toEqual([
      "Toronto Pearson International",
      "Billy Bishop Toronto City"
    ])
    const nearest = airports.find(card => card.label === "Nearest airport")
    if (airports.every(card => /km/.test(card.value ?? ""))) {
      expect(nearest?.title).toBe("Billy Bishop Toronto City")
      expect(airports[0].label).toBe("Main airport")
    } else {
      expect(airports[0].label).toBe("Main airport")
      expect(nearest).toBeUndefined()
    }
    expect(getting.cards.some(card => card.kind === "transit")).toBe(true)
    expect(getting.paragraphs).toEqual([])
    expect(getting.links.length).toBeGreaterThan(0)
    expect(
      getting.links
        .filter(link => link.external)
        .every(link => link.href.startsWith("https://"))
    ).toBe(true)
    const stay = fill.sections.find(s => s.id === "where-to-stay")!
    expect(stay.cards.map(card => card.title)).toEqual([
      "Markham Centre",
      "Downtown Toronto (Union Station)"
    ])
    expect(
      stay.cards.every(
        card => card.kind === "stay" && card.label === "Stay area"
      )
    ).toBe(true)
    expect(stay.paragraphs).toEqual([])
    expect(stay.links).toEqual([])
    expect(JSON.stringify(fill)).not.toMatch(
      /in our data|travel notes|venue notes/
    )
  })

  it("shows only city fact cards when a circuit has no reviewed travel copy", () => {
    const fill = fillFrom(
      race({
        circuit_hub_path: "/circuits/no-such-circuit",
        circuit: {
          ...race().circuit!,
          name: "No Such Circuit",
          location: "Testville",
          country: "Canada",
          locations: [],
          transport_info: []
        }
      })
    )
    const getting = fill.sections.find(s => s.id === "getting-there")!
    expect(getting.cards).toEqual([
      { kind: "city", label: "City", value: "Testville, Canada" }
    ])
    expect(getting.paragraphs).toEqual([])
    expect(getting.links).toEqual([])
    const stay = fill.sections.find(s => s.id === "where-to-stay")!
    expect(stay.cards).toEqual([
      { kind: "stay", label: "City", value: "Testville, Canada" }
    ])
    expect(stay.paragraphs).toEqual([])
    expect(JSON.stringify(fill)).not.toMatch(/in our data|travel notes/)
  })

  it("uses the airport name as the card title and puts the distance in the value only", () => {
    const fill = fillFrom(
      race({
        circuit_hub_path: "/circuits/sachsenring",
        circuit: {
          ...race().circuit!,
          name: "Sachsenring",
          location: "Hohenstein-Ernstthal",
          country: "Germany",
          locations: [],
          transport_info: []
        }
      })
    )
    const getting = fill.sections.find(s => s.id === "getting-there")!
    const airports = getting.cards.filter(card => card.kind === "airport")
    expect(airports.length).toBeGreaterThan(0)
    expect(airports.find(card => card.title === "Dresden")?.label).toBe(
      "Nearest airport"
    )
    expect(airports.find(card => card.title === "Leipzig/Halle")?.label).toBe(
      "Airport"
    )
    expect(airports.find(card => card.title === "Dresden")?.code).toBe("DRS")
    expect(airports.find(card => card.title === "Leipzig/Halle")?.code).toBe(
      "LEJ"
    )
    for (const card of airports) {
      expect(card.label).not.toMatch(/\d/)
      expect(card.title).toBeTruthy()
      expect(card.title).not.toMatch(/^\d/)
      if (card.value) {
        expect(card.value).toMatch(/km/)
        expect(card.value).not.toContain(card.title ?? "")
        expect(`${card.label} ${card.title}`).not.toContain(card.value)
      }
      const blob = [card.label, card.title, card.value, card.detail].join(" ")
      const bareKm = (card.value ?? "").replace(/^about\s+/, "")
      if (bareKm) {
        expect(blob.split(bareKm).length - 1).toBe(1)
      }
    }
    expect(getting.cards.some(card => card.kind === "city")).toBe(true)
  })

  it("uses stored session times when they exist, and otherwise only the weekend dates", () => {
    const datesOnly = buildRaceInfoFill(race())
    const weekend = datesOnly.sections.find(s => s.id === "weekend")!
    expect(weekend.paragraphs.join(" ")).toMatch(/race weekend is/)
    expect(weekend.paragraphs.join(" ")).toMatch(
      /Session times are not listed yet/
    )
    expect(weekend.paragraphs.join(" ")).not.toMatch(/in our data/)
    expect(weekend.sessions).toEqual([])

    const withTimes = buildRaceInfoFill(race(), {
      sessions: [
        {
          name: "Qualifying",
          startTime: "2026-07-11T14:00:00.000Z"
        }
      ]
    })
    const listed = withTimes.sections.find(s => s.id === "weekend")!
    expect(listed.sessions).toHaveLength(1)
    expect(listed.sessions[0].name).toBe("Qualifying")
    expect(listed.sessions[0].time).toMatch(/Jul/)
    expect(listed.paragraphs.join(" ")).toMatch(
      /Session times are listed below/
    )
  })

  it("ignores placeholder session labels that are not real times", () => {
    const fill = buildRaceInfoFill(race(), {
      sessions: [
        { name: "Thursday session", time: "check organizer" },
        { name: "Practice", time: "-" }
      ]
    })
    expect(fill.sections.find(s => s.id === "weekend")!.sessions).toEqual([])
  })

  it("adds a how-it-went section only when a result for this race is supplied", () => {
    const without = buildRaceInfoFill(race())
    expect(raceInfoFillSectionIds(without)).not.toContain("how-it-went")

    const withResult = buildRaceInfoFill(race(), {
      result: { winner: "Nick Cassidy", team: "Jaguar TCS Racing" }
    })
    const section = withResult.sections.find(s => s.id === "how-it-went")!
    expect(section.paragraphs[0]).toBe(
      "Nick Cassidy won this race for Jaguar TCS Racing."
    )
  })

  it("does not invent a result for a finished race when none is supplied", () => {
    const fill = buildRaceInfoFill(race({ status: "completed" }))
    expect(fill.sections.some(s => s.id === "how-it-went")).toBe(false)
    expect(JSON.stringify(fill)).not.toMatch(/won this race/)
  })

  it("links series and circuit guides from published guide data, not a per-race slug map", () => {
    const fe = buildRaceInfoFill(race())
    const hrefs = fe.sections
      .find(s => s.id === "guides")!
      .links.map(l => l.href)
    expect(hrefs).toContain("/circuits/tempelhof-airport-street-circuit")
    expect(hrefs).toContain(
      "/guides/2027-ticket-on-sale-dates-motogp-wec-formula-e"
    )
    expect(hrefs).toContain("/series/formula-e")

    const leMans = buildRaceInfoFill(
      race({
        name: "24 Hours of Le Mans 2026",
        slug: "24-hours-of-le-mans-2026-wec-2026",
        series: {
          id: "s-wec",
          name: "WEC",
          short_name: "WEC",
          slug: "wec",
          event_noun: "race",
          accent_color: null
        },
        circuit_hub_path: "/circuits/circuit-de-la-sarthe",
        circuit: {
          ...race().circuit!,
          name: "Circuit de la Sarthe",
          location: "Le Mans",
          country: "France"
        }
      })
    )
    const leMansHrefs = leMans.sections
      .find(s => s.id === "guides")!
      .links.map(l => l.href)
    expect(leMansHrefs).toContain(
      "/guides/24-hours-of-le-mans-2027-first-timer-guide"
    )
    expect(leMansHrefs).toContain("/guides/wec-2027-launch-week")

    const source = readFileSync(
      path.join(__dirname, "race-info-fill.ts"),
      "utf8"
    )
    expect(source).not.toMatch(/infoBySlug|RACE_INFO_MAP|berlin-e-prix-2026/)
    expect(source).not.toMatch(
      /in our data|have not been published in our data/
    )
    expect(source).not.toContain("110th-running-of-the-indianapolis-500")
  })

  it("lists the IndyCar guides on IndyCar race pages only", () => {
    const indyCar = buildRaceInfoFill(
      race({
        name: "111th Running of the Indianapolis 500",
        slug: "111th-running-of-the-indianapolis-500-2027-indycar-2027",
        date: "2027-05-30T16:30:00.000Z",
        weekend_start: "2027-05-28T00:00:00.000Z",
        weekend_end: "2027-05-30T00:00:00.000Z",
        season: 2027,
        status: "upcoming",
        circuit_hub_path: "/circuits/indianapolis-motor-speedway",
        series: {
          id: "s-indy",
          name: "IndyCar",
          short_name: "IndyCar",
          slug: "indycar",
          event_noun: "race",
          accent_color: null
        },
        circuit: {
          ...race().circuit!,
          name: "Indianapolis Motor Speedway",
          location: "Speedway",
          country: "United States"
        }
      })
    )
    const guides = indyCar.sections.find(s => s.id === "guides")!
    const labels = Object.fromEntries(
      guides.links.map(link => [link.href, link.label])
    )
    expect(Object.keys(labels)).toEqual(
      expect.arrayContaining([
        "/circuits/indianapolis-motor-speedway",
        "/guides/indianapolis-500-2027-first-timer-guide",
        "/guides/indycar-2027-ticket-on-sale-dates",
        "/guides/indycar-race-trip-cost-2027",
        "/guides/which-race-first-2027",
        "/series/indycar"
      ])
    )
    expect(labels["/guides/indianapolis-500-2027-first-timer-guide"]).toBe(
      "Indianapolis 500 2027 first-timer guide"
    )
    expect(labels["/guides/indycar-2027-ticket-on-sale-dates"]).toBe(
      "IndyCar 2027 tickets: on-sale dates and prices for every race"
    )
    expect(labels["/guides/indycar-race-trip-cost-2027"]).toBe(
      "How much does an IndyCar race trip cost in 2027?"
    )

    const formulaE = buildRaceInfoFill(race()).sections.find(
      s => s.id === "guides"
    )!
    expect(formulaE.links.map(link => link.href)).not.toContain(
      "/guides/indycar-2027-ticket-on-sale-dates"
    )
    expect(formulaE.links.map(link => link.href)).not.toContain(
      "/guides/indycar-race-trip-cost-2027"
    )
  })

  it("adds the three 2027 guides to Formula 1 2027 race pages only", () => {
    const f1Series = {
      id: "s-f1",
      name: "Formula 1",
      short_name: "F1",
      slug: "f1",
      event_noun: "Grand Prix",
      accent_color: null
    }
    const guidesFor = (season: number, slug: string, series = f1Series) => {
      const fill = buildRaceInfoFill(
        race({
          season,
          slug,
          series,
          circuit: {
            ...race().circuit!,
            name: "Test Circuit",
            location: "Test City",
            country: "Testland"
          }
        })
      )
      const guides = fill.sections.find(section => section.id === "guides")!
      return Object.fromEntries(
        guides.links.map(link => [link.href, link.label])
      )
    }

    const newGuides = {
      "/guides/f1-tickets-after-you-buy-refunds-transfers-resale":
        "F1 tickets after you buy: refunds, transfers and resale",
      "/guides/f1-race-trip-cost-2027":
        "F1 race trip cost 2027: what each part costs and where the numbers come from",
      "/guides/f1-hospitality-vs-grandstand-2027":
        "F1 hospitality vs grandstand 2027: what you actually pay for"
    }
    const existingGuides = [
      "/guides/where-to-stay-f1-race-weekend",
      "/guides/f1-which-day-to-go",
      "/guides/f1-2027-ticket-on-sale-dates"
    ]

    const f1_2027 = guidesFor(2027, "test-grand-prix-2027-f1-2027")
    for (const [href, label] of Object.entries(newGuides)) {
      expect(f1_2027[href], href).toBe(label)
    }
    for (const href of existingGuides) {
      expect(f1_2027[href], href).toBeTruthy()
    }

    const f1_2026 = guidesFor(2026, "test-grand-prix-2026-f1-2026")
    for (const href of Object.keys(newGuides)) {
      expect(f1_2026[href], href).toBeUndefined()
    }
    for (const href of existingGuides) {
      expect(f1_2026[href], href).toBeTruthy()
    }

    const f1_2025 = guidesFor(2025, "test-grand-prix-2025-f1-2025")
    for (const href of Object.keys(newGuides)) {
      expect(f1_2025[href], href).toBeUndefined()
    }
    for (const href of existingGuides) {
      expect(f1_2025[href], href).toBeTruthy()
    }

    const motogp_2027 = guidesFor(2027, "test-motogp-2027-motogp-2027", {
      ...f1Series,
      id: "s-motogp",
      name: "MotoGP",
      short_name: "MotoGP",
      slug: "motogp"
    })
    for (const href of Object.keys(newGuides)) {
      expect(motogp_2027[href], href).toBeUndefined()
    }
    for (const href of existingGuides) {
      expect(motogp_2027[href], href).toBeUndefined()
    }
  })

  it("links the trip-cost guide from every 2027 IndyCar circuit page", () => {
    const source = readFileSync(
      path.join(__dirname, "race-info-fill.ts"),
      "utf8"
    )
    // One circuit guide entry per 2027 IndyCar circuit, all to the same guide.
    const circuitNames = [
      "Streets of St. Petersburg",
      "Phoenix Raceway",
      "Streets of Arlington",
      "Barber Motorsports Park",
      "Streets of Long Beach",
      "Kansas Speedway",
      "Indianapolis Motor Speedway road course",
      "Indianapolis Motor Speedway",
      "Streets of Detroit",
      "World Wide Technology Raceway",
      "Road America",
      "Mid-Ohio Sports Car Course",
      "Circuit de Barcelona-Catalunya",
      "Portland International Raceway",
      "Streets of Markham",
      "Milwaukee Mile",
      "WeatherTech Raceway Laguna Seca"
    ]
    for (const name of circuitNames) {
      expect(source, name).toContain(`"${name}": [INDYCAR_TRIP_COST_GUIDE]`)
    }
  })

  it("returns no sections when the race has no location, dates, hub, guides or travel data", () => {
    const empty = {
      name: "Empty Race",
      slug: "empty-race",
      description: "   ",
      circuit: {
        name: "Empty Circuit",
        details: null,
        track_map_url: null
      }
    } as unknown as RaceWithDetails
    const fill = buildRaceInfoFill(empty)
    expect(fill.sections).toEqual([])
    expect(raceInfoFillHasData(fill)).toBe(false)
  })

  it("fills circuit, session and result cards from published race facts", () => {
    const berlin = race({
      slug: "berlin-e-prix-2026-race-1-formula-e-2026",
      circuit_hub_path: "/circuits/tempelhof-airport-street-circuit",
      circuit: {
        ...race().circuit!,
        name: "Tempelhof Airport Street Circuit",
        location: "Berlin",
        country: "Germany"
      }
    })
    const fill = fillFrom(berlin)
    const circuit = fill.sections.find(s => s.id === "circuit-summary")!
    const length = circuit.cards.find(card => card.kind === "length")
    expect(length?.value).toBe("1.5 miles (2.374 km)")
    expect(JSON.stringify(circuit.cards)).not.toMatch(/2\.345/)
    expect(circuit.links.some(link => link.href.startsWith("https://"))).toBe(
      true
    )
    const weekend = fill.sections.find(s => s.id === "weekend")!
    expect(weekend.sessions.length).toBeGreaterThan(0)
    expect(weekend.sessions.every(session => session.time)).toBe(true)
    const results = fill.sections.find(s => s.id === "how-it-went")!
    expect(results.cards.some(card => card.label === "Winner")).toBe(true)
    expect(results.cards.find(card => card.label === "Winner")?.title).toBe(
      "Nico Müller"
    )
    expect(
      results.links.some(
        link => link.external && link.href.startsWith("https://")
      )
    ).toBe(true)
  })

  it("omits a London ExCeL length and leaves a missing lap record blank", () => {
    const fill = fillFrom(
      race({
        slug: "london-e-prix-2026-race-1-formula-e-2026",
        circuit_hub_path: "/circuits/excel-london-circuit",
        circuit: {
          ...race().circuit!,
          name: "ExCeL London Circuit",
          location: "London",
          country: "United Kingdom"
        }
      })
    )
    const circuit = fill.sections.find(s => s.id === "circuit-summary")!
    expect(circuit.cards.some(card => card.kind === "length")).toBe(false)
    expect(circuit.cards.some(card => card.kind === "record")).toBe(false)
    expect(circuit.cards.some(card => card.kind === "laps")).toBe(true)
  })

  it("marks MotoGP Valencia results as provisional", () => {
    const fill = fillFrom(
      race({
        slug: "grand-prix-of-valencia-2026-motogp-2026",
        circuit_hub_path: "/circuits/circuit-ricardo-tormo",
        circuit: {
          ...race().circuit!,
          name: "Circuit Ricardo Tormo",
          location: "Valencia",
          country: "Spain"
        }
      })
    )
    const results = fill.sections.find(s => s.id === "how-it-went")!
    expect(
      results.cards.some(
        card => card.kind === "status" && card.value === "Provisional"
      )
    ).toBe(true)
    expect(results.cards.find(card => card.label === "Winner")?.title).toBe(
      "Raul Fernandez"
    )
  })

  it("shows the Australian MotoGP Grand Prix as cancelled and does not invent a podium", () => {
    const fill = fillFrom(
      race({
        slug: "grand-prix-of-australia-2026-motogp-2026",
        circuit_hub_path: "/circuits/phillip-island-grand-prix-circuit",
        circuit: {
          ...race().circuit!,
          name: "Phillip Island Grand Prix Circuit",
          location: "Phillip Island",
          country: "Australia"
        }
      })
    )
    const results = fill.sections.find(s => s.id === "how-it-went")!
    expect(
      results.cards.some(
        card => card.kind === "status" && card.value === "Cancelled"
      )
    ).toBe(true)
    expect(results.cards.some(card => card.label === "Winner")).toBe(false)
    expect(results.cards.some(card => card.kind === "result")).toBe(false)
    const weekend = fill.sections.find(s => s.id === "weekend")!
    const gp = weekend.sessions.find(session =>
      /grand prix/i.test(session.name)
    )
    expect(gp?.status).toBe("Cancelled")
    const sprint = weekend.sessions.find(session =>
      /sprint/i.test(session.name)
    )
    expect(sprint?.status ?? null).not.toBe("Cancelled")
  })

  it("does not invent results for an upcoming race with no published classification", () => {
    const fill = fillFrom(
      race({
        slug: "sanya-e-prix-2027-formula-e-2027",
        date: "2027-04-17T12:00:00.000Z",
        weekend_start: "2027-04-17T00:00:00.000Z",
        weekend_end: "2027-04-17T00:00:00.000Z",
        circuit_hub_path: "/circuits/sanya-street-circuit-haitang-bay-circuit",
        circuit: {
          ...race().circuit!,
          name: "Sanya Street Circuit Haitang Bay Circuit",
          location: "Sanya",
          country: "China"
        }
      })
    )
    expect(fill.sections.some(s => s.id === "how-it-went")).toBe(false)
    const weekend = fill.sections.find(s => s.id === "weekend")!
    expect(weekend.paragraphs.join(" ")).toMatch(/April 3, 2027/)
    expect(weekend.sessions).toEqual([])
    expect(weekend.paragraphs.join(" ")).toMatch(
      /Session times are not listed yet/
    )
  })

  it("keeps official notes when a race moves day or pole is not the fastest qualifier", () => {
    const nashville = fillFrom(
      race({
        slug: "borchetta-bourbon-music-city-grand-prix-2026-indycar-2026",
        circuit_hub_path: "/circuits/nashville-superspeedway"
      })
    )
    const nashvilleResults = nashville.sections.find(
      s => s.id === "how-it-went"
    )!
    expect(
      nashvilleResults.cards.some(card =>
        /Monday, July 20/.test(card.detail ?? "")
      )
    ).toBe(true)

    const milwaukee = fillFrom(
      race({
        slug: "snap-on-makers-and-fixers-250-2026-milwaukee-race-1-indycar-2026",
        circuit_hub_path: "/circuits/milwaukee-mile"
      })
    )
    const milwaukeeResults = milwaukee.sections.find(
      s => s.id === "how-it-went"
    )!
    expect(
      milwaukeeResults.cards.some(card =>
        /90 of 250 laps/.test(card.detail ?? "")
      )
    ).toBe(true)
    const pole = milwaukeeResults.cards.find(card => card.kind === "pole")
    expect(pole?.detail).toMatch(/fastest in Race 1 qualifying/)
  })
  it("uses the official Jerez Airport distance and cites its source", () => {
    const fill = fillFrom(
      race({
        name: "Grand Prix of Spain 2026",
        slug: "grand-prix-of-spain-2026-motogp-2026",
        circuit_hub_path: "/circuits/circuito-de-jerez-angel-nieto",
        circuit: {
          ...race().circuit!,
          name: "Circuito de Jerez - Ángel Nieto",
          location: "Jerez de la Frontera",
          country: "Spain",
          locations: [],
          transport_info: []
        }
      })
    )
    const getting = fill.sections.find(s => s.id === "getting-there")!
    const jerez = getting.cards.find(card => card.title === "Jerez Airport")
    const seville = getting.cards.find(card => card.title === "Seville Airport")
    expect(jerez?.label).toBe("Nearest airport")
    expect(jerez?.value).toBe("11 miles (18 km)")
    expect(JSON.stringify(jerez)).not.toMatch(/about 9 km|\b9 km\b/)
    expect(seville?.value).toBe("59 miles (95 km)")
    expect(
      getting.links.some(
        link => link.href === "https://secure.worldsbk.com/en/event/JER/2026"
      )
    ).toBe(true)
  })

  it("fills transit cards from the hub intro, items and body, including other sections", () => {
    const valencia = fillFrom(
      race({
        name: "Grand Prix of Valencia 2026",
        slug: "grand-prix-of-valencia-2026-motogp-2026",
        circuit_hub_path: "/circuits/circuit-ricardo-tormo",
        circuit: {
          ...race().circuit!,
          name: "Circuit Ricardo Tormo",
          location: "Cheste (Valencia)",
          country: "Spain",
          locations: [],
          transport_info: []
        }
      })
    )
    const valenciaTransit = valencia.sections
      .find(s => s.id === "getting-there")!
      .cards.filter(card => card.kind === "transit")
    const byRoad = valenciaTransit.find(card => card.title === "By road")
    const buses = valenciaTransit.find(card => card.title === "Direct buses")
    expect(byRoad?.detail).toMatch(/Route A: the main access, A-3 exit 334/)
    expect(byRoad?.detail).toMatch(/Motorcycles have their own parking/)
    expect(buses?.detail).toMatch(/BusForFun runs direct routes/)
    expect(
      valenciaTransit.every(card => (card.detail ?? "").trim().length > 0)
    ).toBe(true)
    expect(byRoad?.detail?.trim().endsWith(":")).toBe(false)

    const jerez = fillFrom(
      race({
        name: "Grand Prix of Spain 2026",
        slug: "grand-prix-of-spain-2026-motogp-2026",
        circuit_hub_path: "/circuits/circuito-de-jerez-angel-nieto",
        circuit: {
          ...race().circuit!,
          name: "Circuito de Jerez - Ángel Nieto",
          location: "Jerez de la Frontera",
          country: "Spain",
          locations: [],
          transport_info: []
        }
      })
    )
    const jerezTransit = jerez.sections
      .find(s => s.id === "getting-there")!
      .cards.filter(card => card.kind === "transit")
    const parking = jerezTransit.find(
      card => card.title === "By road and parking"
    )
    const shuttle = jerezTransit.find(
      card => card.title === "City shuttle buses"
    )
    const parkingC = jerezTransit.find(
      card => card.title === "Parking C shuttle"
    )
    expect(parking?.detail).toMatch(/The CA-3104 was a reserved road/)
    expect(parking?.detail).toMatch(/Parking A \(motorcycles, free\)/)
    expect(parking?.detail).toMatch(/Parque González Hontoria/)
    expect(parking?.detail?.trim().endsWith(":")).toBe(false)
    expect(shuttle?.detail).toMatch(/Rotonda del Minotauro/)
    expect(shuttle?.detail).toMatch(/Friday: 08:00 to 22:00/)
    expect(parkingC?.detail).toMatch(/every 7 minutes/)
    expect(
      jerezTransit.every(card => (card.detail ?? "").trim().length > 0)
    ).toBe(true)
  })
})
