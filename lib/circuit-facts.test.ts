import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { INDYCAR_VENUES } from "@/content/indycar-venues"
import {
  INDYCAR_TRACK_FACTS,
  MOTOGP_TRACK_FACTS
} from "@/data/series-track-facts"
import { withMiles } from "@/lib/format-distance"
import { circuitFacts, wecRaceFormat } from "./circuit-facts"

const shared = {
  length: 5.412,
  corners: 16,
  drs_zones: 3,
  lap_record_time: "1:30.000",
  lap_record_driver: "Example Driver",
  lap_record_year: 2024
}

describe("circuit facts by series", () => {
  it("keeps DRS zones for Formula 1 only", () => {
    const labels = circuitFacts({
      seriesSlug: "f1",
      details: shared
    }).map(fact => fact.label)

    expect(labels).toEqual(["Length", "Corners", "DRS Zones"])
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

  it("shows Formula E length and turns, and attack mode only when that field is set", () => {
    expect(
      circuitFacts({ seriesSlug: "formula-e", details: shared }).map(
        fact => fact.label
      )
    ).toEqual(["Length", "Turns"])
    expect(
      circuitFacts({
        seriesSlug: "formula-e",
        details: { ...shared, attack_mode: 2 }
      }).find(fact => fact.label === "Attack mode")?.value
    ).toBe("2")
    expect(
      circuitFacts({
        seriesSlug: "formula-e",
        details: { ...shared, attack_mode: 0 }
      }).some(fact => fact.label === "Attack mode")
    ).toBe(false)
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
        seriesSlug: "formula-e",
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
      const guide = JSON.stringify(venue).replace(/-mile\)/g, " miles)")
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

  it("matches each MotoGP length to the published 2026 race facts", () => {
    const folder = path.join(process.cwd(), "content/race-facts")
    const published = readdirSync(folder)
      .filter(name => name.endsWith("-motogp-2026.json"))
      .map(
        name =>
          JSON.parse(readFileSync(path.join(folder, name), "utf8")).circuit
            ?.length_km
      )
    for (const [slug, fact] of Object.entries(MOTOGP_TRACK_FACTS)) {
      expect(published, slug).toContain(fact.km)
    }
  })

  it("fills a 2027 MotoGP round, and nothing for 2026", () => {
    const input = { seriesSlug: "motogp", circuitName: "TT Circuit Assen" }
    expect(
      circuitFacts({ ...input, season: 2027 }).map(fact => fact.value)
    ).toEqual(["4.542", "18"])
    expect(circuitFacts({ ...input, season: 2026 })).toEqual([])
  })
})
