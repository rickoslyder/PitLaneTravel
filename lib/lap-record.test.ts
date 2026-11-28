import { describe, expect, it } from "vitest"
import { lapRecordForRace, type RaceLapRecordInput } from "@/lib/lap-record"

type LapRecordDetails = NonNullable<
  NonNullable<RaceLapRecordInput["circuit"]>["details"]
>

function makeRace(
  slug: string,
  circuitName: string,
  details?: LapRecordDetails
): RaceLapRecordInput {
  return {
    series: { slug },
    circuit: { name: circuitName, details }
  }
}

describe("lapRecordForRace", () => {
  it("returns the official record for an F1 race at Silverstone", () => {
    expect(lapRecordForRace(makeRace("f1", "Silverstone Circuit"))).toEqual({
      time: "1:27.097",
      driver: "Max Verstappen",
      year: 2020,
      sourceUrl: "https://www.formula1.com/en/racing/2027/great-britain"
    })
  })

  it("returns the official record for an F1 race at Las Vegas", () => {
    expect(lapRecordForRace(makeRace("f1", "Las Vegas Strip Circuit"))).toEqual(
      {
        time: "1:33.365",
        driver: "Max Verstappen",
        year: 2025,
        sourceUrl: "https://www.formula1.com/en/racing/2027/las-vegas"
      }
    )
  })

  it("returns the official record for an F1 race at Yas Marina", () => {
    expect(lapRecordForRace(makeRace("f1", "Yas Marina Circuit"))).toEqual({
      time: "1:25.637",
      driver: "Kevin Magnussen",
      year: 2024,
      sourceUrl: "https://www.formula1.com/en/racing/2027/united-arab-emirates"
    })
  })

  it("returns null for a MotoGP race at an F1 circuit", () => {
    expect(lapRecordForRace(makeRace("motogp", "Silverstone Circuit"))).toBe(
      null
    )
  })

  it("returns null for a Formula E race at an F1 circuit", () => {
    expect(
      lapRecordForRace(makeRace("formula-e", "Shanghai International Circuit"))
    ).toBe(null)
  })

  it("falls back to full database values for an F1 circuit not in the map", () => {
    expect(
      lapRecordForRace(
        makeRace("f1", "Unknown Circuit", {
          lap_record_time: "1:00.000",
          lap_record_driver: "Test Driver",
          lap_record_year: 2010
        })
      )
    ).toEqual({
      time: "1:00.000",
      driver: "Test Driver",
      year: 2010,
      sourceUrl: null
    })
  })

  it("returns null for partial database values", () => {
    expect(
      lapRecordForRace(
        makeRace("f1", "Unknown Circuit", {
          lap_record_time: "1:00.000"
        })
      )
    ).toBe(null)
  })
})
