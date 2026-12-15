import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { INDYCAR_VENUES } from "@/content/indycar-venues"
import {
  F1_TRACK_FACTS,
  FORMULA_E_TRACK_FACTS,
  INDYCAR_TRACK_FACTS,
  MOTOGP_TRACK_FACTS
} from "@/data/series-track-facts"
import { withMiles } from "@/lib/format-distance"
import snapshot from "@/lib/race-venue-photo.races.json"
import {
  circuitFacts,
  FORMULA_E_LAYOUT_NOTE,
  NOT_LISTED_YET,
  wecRaceFormat
} from "./circuit-facts"

const shared = {
  length: 5.412,
  corners: 16,
  drs_zones: 3,
  lap_record_time: "1:30.000",
  lap_record_driver: "Example Driver",
  lap_record_year: 2024
}

describe("circuit facts by series", () => {
  it("keeps DRS zones for pre-2026 Formula 1 only", () => {
    const labels = circuitFacts({
      seriesSlug: "f1",
      season: 2025,
      details: shared
    }).map(fact => fact.label)

    expect(labels).toEqual(["Length", "Corners", "DRS Zones"])
    for (const season of [2026, 2027]) {
      expect(
        circuitFacts({ seriesSlug: "f1", season, details: shared }).map(
          fact => fact.label
        )
      ).not.toContain("DRS Zones")
    }
    expect(
      circuitFacts({ seriesSlug: "formula-e", details: shared }).some(fact =>
        fact.label.includes("DRS")
      )
    ).toBe(false)
    expect(
      circuitFacts({ seriesSlug: "motogp", details: shared }).some(fact =>
        /DRS/i.test(fact.label)
      )
    ).toBe(false)
    expect(
      circuitFacts({ seriesSlug: "wec", details: shared }).some(fact =>
        /DRS/i.test(fact.value + fact.label)
      )
    ).toBe(false)
    expect(
      circuitFacts({ seriesSlug: "indycar", details: shared }).some(fact =>
        /DRS/i.test(fact.label)
      )
    ).toBe(false)
  })

  it("lists Formula E length, turns and Attack Mode, with Not listed yet for any gap", () => {
    expect(
      circuitFacts({ seriesSlug: "formula-e", details: shared }).map(fact => [
        fact.label,
        fact.value
      ])
    ).toEqual([
      ["Length", "5.412"],
      ["Turns", "16"],
      ["Attack Mode", "Not listed yet"]
    ])
    expect(
      circuitFacts({
        seriesSlug: "formula-e",
        details: { ...shared, attack_mode: 2 }
      }).find(fact => fact.label === "Attack Mode")?.value
    ).toBe("2")
    expect(
      circuitFacts({
        seriesSlug: "formula-e",
        details: { ...shared, attack_mode: 0 }
      }).find(fact => fact.label === "Attack Mode")
    ).toMatchObject({ value: "Not listed yet", missing: true })
    expect(
      circuitFacts({ seriesSlug: "formula-e", details: null }).map(
        fact => fact.value
      )
    ).toEqual(["Not listed yet", "Not listed yet", "Not listed yet"])
  })

  it("fills Formula E circuits from the series pages and never shows DRS", () => {
    const berlin = circuitFacts({
      seriesSlug: "formula-e",
      circuitName: "Tempelhof Airport Street Circuit",
      season: 2027,
      details: { drs_zones: 3 }
    })
    expect(berlin.map(fact => [fact.label, fact.value])).toEqual([
      ["Length", "2.374"],
      ["Turns", "15"],
      ["Attack Mode", "Turn 2"]
    ])
    expect(berlin[0]?.note).toBe(FORMULA_E_LAYOUT_NOTE)
    expect(JSON.stringify(berlin)).not.toMatch(/DRS/i)

    // São Paulo has no official Attack Mode location.
    const saoPaulo = circuitFacts({
      seriesSlug: "formula-e",
      circuitName: "São Paulo Street Circuit",
      season: 2027
    })
    expect(saoPaulo.map(fact => fact.value)).toEqual([
      "2.933",
      "11",
      "Not listed yet"
    ])
    // A 2026 round is not given a 2027 caveat.
    expect(
      circuitFacts({
        seriesSlug: "formula-e",
        circuitName: "Circuito del Jarama",
        season: 2026
      }).some(fact => fact.note)
    ).toBe(false)
    // ExCeL London has no entry: the official pages disagree.
    expect(
      circuitFacts({
        seriesSlug: "formula-e",
        circuitName: "ExCeL London Circuit",
        season: 2027
      }).every(fact => fact.missing)
    ).toBe(true)
  })

  it("leaves a published length to the length card on Formula E", () => {
    expect(
      circuitFacts({
        seriesSlug: "formula-e",
        circuitName: "Tokyo Street Circuit",
        season: 2027,
        hasPublishedLength: true
      }).map(fact => fact.label)
    ).toEqual(["Turns", "Attack Mode"])
  })

  it("copies each Formula E figure from the published race facts", () => {
    const folder = path.join(process.cwd(), "content/race-facts")
    const published = new Map<string, number>()
    for (const name of readdirSync(folder)) {
      if (!name.includes("-formula-e-")) continue
      const facts = JSON.parse(readFileSync(path.join(folder, name), "utf8"))
      if (facts.circuit?.length_km)
        published.set(facts.circuit_slug, facts.circuit.length_km)
    }
    for (const [slug, fact] of Object.entries(FORMULA_E_TRACK_FACTS)) {
      expect(published.get(slug), slug).toBe(fact.km)
      expect(fact.sourceUrl, slug).toMatch(
        /^https:\/\/www\.(fiaformulae|fia)\.com\//
      )
    }
  })

  it("shows MotoGP length and turns, and a lap record only from a MotoGP field", () => {
    expect(
      circuitFacts({ seriesSlug: "motogp", details: shared }).map(
        fact => fact.label
      )
    ).toEqual(["Length", "Turns"])
    expect(
      circuitFacts({
        seriesSlug: "motogp",
        details: {
          ...shared,
          motogp_lap_record_time: "1:31.123",
          motogp_lap_record_driver: "Example Rider",
          motogp_lap_record_year: 2025
        }
      }).find(fact => fact.label === "MotoGP lap record")?.value
    ).toBe("1:31.123, Example Rider (2025)")
    expect(
      circuitFacts({
        seriesSlug: "motogp",
        details: { ...shared, motogp_lap_record_time: "1:31.123" }
      }).some(fact => fact.label === "MotoGP lap record")
    ).toBe(false)
  })

  it("reads WEC lap length and the 6, 8 or 24 hour format from the race name", () => {
    expect(wecRaceFormat("24 Hours of Le Mans 2027")).toBe("24 hours")
    expect(
      wecRaceFormat("TotalEnergies 6 Hours of Spa-Francorchamps 2027")
    ).toBe("6 hours")
    expect(wecRaceFormat("Bapco Energies 8 Hours of Bahrain 2027")).toBe(
      "8 hours"
    )
    expect(wecRaceFormat("Qatar 1812km 2027")).toBe("1812 km")
    expect(wecRaceFormat("Qatar 1812 km 2026")).toBe("1812 km")
    expect(wecRaceFormat("Lone Star Le Mans 2027")).toBeNull()

    const leMans = circuitFacts({
      seriesSlug: "wec",
      raceName: "24 Hours of Le Mans 2027",
      details: null
    })
    expect(leMans).toEqual([{ label: "Race format", value: "24 hours" }])

    const imola = circuitFacts({
      seriesSlug: "wec",
      raceName: "6 Hours of Imola 2027",
      details: shared
    })
    expect(imola.map(fact => fact.label)).toEqual([
      "Lap length",
      "Turns",
      "Race format"
    ])
    expect(imola[0]).toMatchObject({ value: "5.412", unit: "km" })
    expect(imola[2]?.value).toBe("6 hours")
  })

  it("shows IndyCar length, turns and track type, and drops an empty type", () => {
    expect(
      circuitFacts({
        seriesSlug: "indycar",
        details: { ...shared, track_type: "oval" }
      }).map(fact => [fact.label, fact.value])
    ).toEqual([
      ["Length", "5.412"],
      ["Turns", "16"],
      ["Track type", "Oval"]
    ])
    expect(
      circuitFacts({
        seriesSlug: "indycar",
        details: { ...shared, track_type: "N/A" }
      }).some(fact => fact.label === "Track type")
    ).toBe(false)
    expect(
      circuitFacts({
        seriesSlug: "indycar",
        details: { length: 0, corners: 0, drs_zones: 4 }
      })
    ).toEqual([])
  })

  it("omits a field with no value and still returns the fields that exist", () => {
    expect(
      circuitFacts({
        seriesSlug: "f1",
        details: { length: 4.3, corners: 0, drs_zones: 0 }
      })
    ).toEqual([{ label: "Length", value: "4.3", unit: "km", km: 4.3 }])
    expect(
      circuitFacts({
        seriesSlug: "motogp",
        details: { length: null, corners: null, drs_zones: 3 }
      })
    ).toEqual([])
  })

  it("fills Le Mans and Fuji lap lengths from the published race facts", () => {
    for (const [circuitName, slug] of [
      ["Circuit de la Sarthe", "24-hours-of-le-mans-2026-wec-2026"],
      ["Fuji Speedway", "6-hours-of-fuji-2026-wec-2026"]
    ]) {
      const published = JSON.parse(
        readFileSync(
          path.join(process.cwd(), `content/race-facts/${slug}.json`),
          "utf8"
        )
      ).circuit.length_km
      const [lap] = circuitFacts({ seriesSlug: "wec", circuitName })
      expect(lap).toMatchObject({ label: "Lap length", km: published })
      expect(
        circuitFacts({
          seriesSlug: "wec",
          circuitName,
          hasPublishedLength: true
        })
      ).toEqual([])
    }
  })

  it("gives every 2027 IndyCar venue its length and track type", () => {
    expect(Object.keys(INDYCAR_TRACK_FACTS).sort()).toEqual(
      INDYCAR_VENUES.map(venue => venue.slug).sort()
    )
    for (const venue of INDYCAR_VENUES) {
      const facts = circuitFacts({
        seriesSlug: "indycar",
        // A stored circuit name slugifies to the venue slug.
        circuitName: venue.slug,
        season: 2027,
        details: { drs_zones: 2 }
      })
      const labels = facts.map(fact => fact.label)
      expect(labels, venue.slug).toContain("Length")
      expect(labels, venue.slug).toContain("Track type")
      expect(labels.join()).not.toMatch(/DRS/i)
    }
  })

  it("shows no unrounded mile figure in any IndyCar venue guide", () => {
    for (const venue of INDYCAR_VENUES) {
      // Official oval lengths and the Portland organiser's own figure are
      // quoted as published, beside the rounded conversion.
      const converted = JSON.stringify(venue)
        .replace(/officially (1\.015|1\.25) miles/g, "")
        .replace("The organiser gives 1.964 miles.", "")
      expect(converted, venue.slug).not.toMatch(/\d\.\d{2,}[ -]miles?\b/)
    }
  })

  it("copies IndyCar figures from the venue guides, miles as the site rounds them", () => {
    for (const venue of INDYCAR_VENUES) {
      const fact = INDYCAR_TRACK_FACTS[venue.slug]
      const guide = JSON.stringify(venue).replace(/-mile \(/g, " miles (")
      expect(guide, venue.slug).toContain(withMiles(`${fact.km} km`))
      if (!fact.turns) continue
      expect(guide, venue.slug).toMatch(
        new RegExp(
          `\\b${fact.turns} turns|"Turns","text":"${fact.turns}\\b|Turns:","text":"${fact.turns}\\.${fact.turns === 4 ? "|four corners" : ""}`
        )
      )
    }
  })
})

describe("official oval lengths and MotoGP circuit sheets", () => {
  it.each([
    ["Milwaukee Mile", "1.015"],
    ["World Wide Technology Raceway (Gateway)", "1.25"]
  ])("keeps the official %s figure beside the conversion", (name, miles) => {
    const [length] = circuitFacts({
      seriesSlug: "indycar",
      circuitName: name,
      season: 2027
    })
    expect(length.officialMiles).toBe(miles)
  })

  it("matches each MotoGP figure to the published 2026 race facts", () => {
    const folder = path.join(process.cwd(), "content/race-facts")
    const published = new Map<string, any>()
    for (const name of readdirSync(folder)) {
      if (!name.endsWith("-motogp-2026.json")) continue
      const facts = JSON.parse(readFileSync(path.join(folder, name), "utf8"))
      published.set(facts.circuit_slug, facts.circuit)
    }
    for (const [slug, fact] of Object.entries(MOTOGP_TRACK_FACTS)) {
      if (fact.sourceUrl) {
        // A new layout has its own source and no 2026 sheet.
        expect(fact.sourceUrl, slug).toMatch(/^https:\/\//)
        expect(fact.checkedOn ?? "2026-12-15", slug).toMatch(
          /^\d{4}-\d{2}-\d{2}$/
        )
        expect(fact.lapRecord, slug).toBeUndefined()
        continue
      }
      const sheet = published.get(slug)
      expect(sheet?.length_km, slug).toBe(fact.km)
      const record = sheet?.lap_record
      if (record) {
        expect(fact.lapRecord, slug).toEqual({
          time: record.time.replace("'", ":"),
          rider: record.holder,
          year: record.year
        })
      } else {
        expect(fact.lapRecord, slug).toBeUndefined()
      }
    }
  })

  it("shows an official MotoGP lap record only where the circuit sheet gives one", () => {
    const assen = circuitFacts({
      seriesSlug: "motogp",
      circuitName: "Phillip Island Grand Prix Circuit",
      season: 2027
    })
    expect(assen.map(fact => [fact.label, fact.value])).toEqual([
      ["Length", "4.448"],
      ["Turns", "12"],
      ["MotoGP lap record", "1:27.765, Marc Marquez (2024)"]
    ])
    // The rebuilt Buenos Aires circuit has no record yet, so none is listed.
    const buenosAires = circuitFacts({
      seriesSlug: "motogp",
      circuitName: "Autódromo Oscar y Juan Gálvez",
      season: 2027
    })
    expect(buenosAires.map(fact => [fact.label, fact.value])).toEqual([
      ["Length", "4.259"],
      ["Turns", "14"]
    ])
  })

  it("fills 2026 and 2027 MotoGP rounds from the circuit sheet", () => {
    const input = { seriesSlug: "motogp", circuitName: "TT Circuit Assen" }
    const expected = ["4.542", "18", "1:31.866, Francesco Bagnaia (2024)"]
    for (const season of [2026, 2027]) {
      expect(
        circuitFacts({ ...input, season }).map(fact => fact.value)
      ).toEqual(expected)
    }
  })

  it("gives every 2026 and 2027 MotoGP circuit a facts box", () => {
    const folder = path.join(process.cwd(), "content/race-facts")
    const slugs = new Set<string>()
    for (const name of readdirSync(folder)) {
      if (!name.endsWith("-motogp-2026.json")) continue
      const facts = JSON.parse(readFileSync(path.join(folder, name), "utf8"))
      slugs.add(facts.circuit_slug)
    }
    for (const slug of slugs) {
      expect(MOTOGP_TRACK_FACTS[slug], slug).toBeDefined()
    }
  })

  it("fills the circuits Formula 1 pages had no figures for", () => {
    const labels = (circuitName: string) =>
      circuitFacts({ seriesSlug: "f1", circuitName, season: 2027 }).map(
        fact => [fact.label, fact.value]
      )
    expect(labels("Madring")).toEqual([
      ["Length", "5.414"],
      ["Corners", "22"],
      ["F1 lap record", "1:35.587, George Russell (2026)"]
    ])
    expect(labels("Petronas Sepang International Circuit")).toEqual([
      ["Length", "5.543"],
      ["Corners", "15"]
    ])
    // No official page gives a corner count, so the box says so.
    expect(labels("Istanbul Park")).toEqual([
      ["Length", "5.338"],
      ["Corners", NOT_LISTED_YET],
      ["F1 lap record", "1:24.770, Juan Pablo Montoya (2005)"]
    ])
  })

  it("keeps a stored Formula 1 lap record ahead of the table", () => {
    const facts = circuitFacts({
      seriesSlug: "f1",
      circuitName: "Madring",
      details: { length: 5.4, corners: 22, lap_record_time: "1:30.000" }
    })
    expect(facts.map(fact => fact.label)).toEqual(["Length", "Corners"])
  })

  it("sources every table figure", () => {
    for (const [slug, fact] of Object.entries(F1_TRACK_FACTS)) {
      expect(fact.sourceUrl, slug).toMatch(/^https:\/\//)
      expect(fact.checkedOn, slug).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })

  it("fills every race page that had no circuit facts box on 2026-12-15", () => {
    const pages = [
      "bahrain-grand-prix-in-malaysia-2026-f1-2026",
      "grand-prix-of-aragon-2026-motogp-2026",
      "grand-prix-of-australia-2026-motogp-2026",
      "grand-prix-of-australia-2027-motogp-2027",
      "grand-prix-of-brazil-2026-motogp-2026",
      "grand-prix-of-czechia-2026-motogp-2026",
      "grand-prix-of-france-2026-motogp-2026",
      "grand-prix-of-germany-2026-motogp-2026",
      "grand-prix-of-hungary-2026-motogp-2026",
      "grand-prix-of-indonesia-2026-motogp-2026",
      "grand-prix-of-italy-2026-motogp-2026",
      "grand-prix-of-japan-2026-motogp-2026",
      "grand-prix-of-malaysia-2026-motogp-2026",
      "grand-prix-of-portugal-2026-motogp-2026",
      "grand-prix-of-san-marino-and-the-rimini-riviera-2026-motogp-2026",
      "grand-prix-of-spain-2026-motogp-2026",
      "grand-prix-of-thailand-2026-motogp-2026",
      "grand-prix-of-the-netherlands-2026-dutch-tt-motogp-2026",
      "grand-prix-of-valencia-2026-motogp-2026",
      "portuguese-grand-prix-2027-f1-2027",
      "spanish-grand-prix-2026-f1-2026",
      "spanish-grand-prix-2027-f1-2027",
      "turkish-grand-prix-2027-f1-2027"
    ]
    const byslug = new Map(snapshot.races.map(race => [race.slug, race]))
    for (const slug of pages) {
      const race = byslug.get(slug)
      expect(race, slug).toBeDefined()
      const facts = circuitFacts({
        seriesSlug: race!.series,
        raceName: slug,
        circuitName: race!.circuit,
        season: Number(slug.match(/(20\d\d)$/)?.[1]),
        details: null
      })
      expect(facts.length, slug).toBeGreaterThan(0)
    }
  })
})
