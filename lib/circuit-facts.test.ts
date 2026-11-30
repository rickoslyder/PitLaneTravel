import { describe, expect, it } from "vitest"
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
    expect(wecRaceFormat("Qatar 1812km 2027")).toBeNull()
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
    expect(imola.map(fact => fact.label)).toEqual(["Lap length", "Race format"])
    expect(imola[0]).toMatchObject({ value: "5.412", unit: "km" })
    expect(imola[1]?.value).toBe("6 hours")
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
})
