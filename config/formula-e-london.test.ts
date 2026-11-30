import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { SERIES_BY_SLUG } from "./series"
import {
  FORMULA_E_LONDON_VENUE_NOTE,
  isEvergreenFormulaELondonVenue,
  isFormulaELondonVenueMove,
  withFormulaELondonVenueNote
} from "./formula-e-london"

describe("Formula E London venue note", () => {
  it("states the Season 13 move to Brands Hatch", () => {
    expect(FORMULA_E_LONDON_VENUE_NOTE).toBe(
      "Formula E London moves to Brands Hatch for Season 13 (May 29–30, 2027, provisional)."
    )
    expect(SERIES_BY_SLUG["formula-e"].description).toContain("Brands Hatch")
    expect(SERIES_BY_SLUG["formula-e"].description).toContain("May 29–30, 2027")
  })

  it("adds the note to evergreen Formula E copy and not to other series", () => {
    expect(
      withFormulaELondonVenueNote(
        "formula-e",
        "All-electric single-seaters racing on street circuits in the heart of major cities."
      )
    ).toContain(FORMULA_E_LONDON_VENUE_NOTE)

    expect(
      withFormulaELondonVenueNote(
        "formula-e",
        `Street circuits. ${FORMULA_E_LONDON_VENUE_NOTE}`
      )
    ).toBe(`Street circuits. ${FORMULA_E_LONDON_VENUE_NOTE}`)

    expect(withFormulaELondonVenueNote("f1", "Grand prix weekends.")).toBe(
      "Grand prix weekends."
    )
  })

  it("matches ExCeL and Brands Hatch venue names only", () => {
    expect(isEvergreenFormulaELondonVenue("ExCeL London Circuit")).toBe(true)
    expect(isEvergreenFormulaELondonVenue("Brands Hatch")).toBe(true)
    expect(isEvergreenFormulaELondonVenue("Silverstone Circuit")).toBe(false)
    expect(isEvergreenFormulaELondonVenue("London")).toBe(false)
  })

  it("leaves the 2026 London E-Prix seed at ExCeL", () => {
    const seed = JSON.parse(
      readFileSync(
        path.join(process.cwd(), "data/seeds/multi-series-2026-calendars.json"),
        "utf8"
      )
    ) as {
      series: {
        "formula-e": {
          rounds: Array<{ name: string; circuit: string }>
        }
      }
    }

    const london = seed.series["formula-e"].rounds.filter(round =>
      round.name.startsWith("London E-Prix 2026")
    )

    expect(london.map(round => round.name).sort()).toEqual([
      "London E-Prix 2026 (Race 1)",
      "London E-Prix 2026 (Race 2)"
    ])
    for (const round of london) {
      expect(round.circuit).toBe("ExCeL London Circuit")
    }
    expect(JSON.stringify(london)).not.toContain("Brands Hatch")
  })
})

describe("withGreatBritainEPrixAlias", () => {
  const slug1 = "london-e-prix-2027-race-1-formula-e-2027"
  const slug2 = "london-e-prix-2027-race-2-formula-e-2027"

  it("adds the London name once for both 2027 races", async () => {
    const { withGreatBritainEPrixAlias } = await import("./formula-e-london")
    for (const slug of [slug1, slug2]) {
      const out = withGreatBritainEPrixAlias(slug, null)
      expect(out.match(/London E-Prix/g)).toHaveLength(1)
      expect(out).toContain("Great Britain E-Prix")
    }
  })

  it("does not repeat it when the copy already has it", async () => {
    const { withGreatBritainEPrixAlias } = await import("./formula-e-london")
    const text = "Also known as the London E-Prix."
    expect(withGreatBritainEPrixAlias(slug1, text)).toBe(text)
  })

  it("leaves other races alone", async () => {
    const { withGreatBritainEPrixAlias } = await import("./formula-e-london")
    expect(
      withGreatBritainEPrixAlias(
        "london-e-prix-2026-race-1-formula-e-2026",
        null
      )
    ).toBe("")
    expect(withGreatBritainEPrixAlias(null, " x ")).toBe("x")
  })
})

describe("isFormulaELondonVenueMove", () => {
  it("treats ExCeL and Brands Hatch as the same Formula E event after the venue move", () => {
    expect(
      isFormulaELondonVenueMove("ExCeL London Circuit", "Brands Hatch")
    ).toBe(true)
    expect(
      isFormulaELondonVenueMove("Brands Hatch", "ExCeL London Circuit")
    ).toBe(true)
  })

  it("does not treat the same venue, or a different circuit, as a move", () => {
    expect(
      isFormulaELondonVenueMove("ExCeL London Circuit", "ExCeL London Circuit")
    ).toBe(false)
    expect(
      isFormulaELondonVenueMove(
        "ExCeL London Circuit",
        "Tempelhof Airport Street Circuit"
      )
    ).toBe(false)
    expect(
      isFormulaELondonVenueMove("Silverstone Circuit", "Brands Hatch")
    ).toBe(false)
  })
})
