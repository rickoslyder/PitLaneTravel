import { describe, expect, it } from "vitest"
import {
  FALLBACK_OUTLINE,
  raceShareTitle,
  shareCardCopy,
  shortRaceName,
  titleLineCount,
  trackOutlinePaths
} from "./race-share-card"

describe("share card copy", () => {
  it("builds the social title, meta line and alt text", () => {
    const copy = shareCardCopy({
      raceName: "Indianapolis 500",
      seriesName: "IndyCar",
      dateLabel: "May 30, 2027",
      circuitName: "Indianapolis Motor Speedway"
    })
    expect(copy.socialTitle).toBe("Indianapolis 500")
    expect(copy.eyebrow).toBe("INDYCAR · RACE GUIDE")
    expect(copy.meta).toBe("May 30, 2027 · Indianapolis Motor Speedway")
    expect(copy.alt).toContain("May 30, 2027")
    expect(copy.alt).toContain("Indianapolis Motor Speedway")
    expect(copy.titleSizePx).toBe(112)
  })

  it("shrinks long names and trims very long ones", () => {
    const long = shareCardCopy({
      raceName: "Grand Prix of the Netherlands 2027"
    })
    expect(long.titleSizePx).toBeLessThan(112)
    expect(titleLineCount(long.title, long.titleSizePx)).toBeLessThanOrEqual(2)
    const huge = shareCardCopy({ raceName: "A".repeat(90) })
    expect(huge.title.length).toBeLessThanOrEqual(64)
    expect(huge.title.endsWith("…")).toBe(true)
  })

  it("shortens sponsor tails and ordinal prefixes and adds the season", () => {
    expect(
      shortRaceName(
        "111th Running of the Indianapolis 500 presented by Gainbridge",
        2027
      )
    ).toBe("Indianapolis 500 2027")
    expect(shortRaceName("Australian Grand Prix 2027", 2027)).toBe(
      "Australian Grand Prix 2027"
    )
    expect(shortRaceName("Road America 500 powered by Acme", 2027)).toBe(
      "Road America 500 2027"
    )
    const card = shareCardCopy({
      raceName: "111th Running of the Indianapolis 500 presented by Gainbridge",
      season: 2027,
      dateLabel: "May 30, 2027",
      circuitName: "Indianapolis Motor Speedway"
    })
    expect(card.title).toBe("Indianapolis 500 2027")
    expect(card.socialTitle).toBe("Indianapolis 500 2027")
    expect(card.metaLines).toEqual([
      "May 30, 2027",
      "Indianapolis Motor Speedway"
    ])
    expect(titleLineCount(card.title, card.titleSizePx)).toBeLessThanOrEqual(2)
  })

  it("leaves out missing meta parts and never mentions tickets status", () => {
    const copy = shareCardCopy({ raceName: "Test Race" })
    expect(copy.meta).toBe("")
    expect(copy.eyebrow).toBe("RACE GUIDE")
    expect(raceShareTitle("X")).not.toMatch(/\b(on sale|sold out)\b/i)
  })
})

describe("track outline paths", () => {
  it("reads the view box and paths from a stored drawing", () => {
    const svg =
      '<svg viewBox="0 0 1920 1080"><path class="trace" d="M1 1L2 2Z"/></svg>'
    expect(trackOutlinePaths(svg)).toEqual({
      viewBox: [1920, 1080],
      paths: ["M1 1L2 2Z"]
    })
    expect(trackOutlinePaths("<svg/>")).toBeNull()
    expect(FALLBACK_OUTLINE.paths).toHaveLength(1)
  })
})
