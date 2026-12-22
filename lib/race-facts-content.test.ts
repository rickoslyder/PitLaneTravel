import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  getRaceFactsContent,
  listRaceFactsSlugs,
  parseRaceFactsContent,
  RACE_FACTS_CONTENT_DIR
} from "./race-facts-content"
import {
  poleDiffersFromFastestQualifier,
  raceFactsHasCancelledGrandPrix,
  raceFactsHasListedResults
} from "./race-facts"

describe("race facts content", () => {
  const files = readdirSync(RACE_FACTS_CONTENT_DIR).filter(name =>
    name.endsWith(".json")
  )

  it("publishes a facts file for each of the 62 races and no notes files", () => {
    expect(files).toHaveLength(62)
    expect(
      files.some(name => name.includes("notes") || name.includes("manifest"))
    ).toBe(false)
    expect(listRaceFactsSlugs()).toHaveLength(62)
  })

  it("parses every file and never includes unpublished research fields", () => {
    for (const filename of files) {
      const source = readFileSync(
        path.join(RACE_FACTS_CONTENT_DIR, filename),
        "utf8"
      )
      expect(source).not.toMatch(/unverified|depth_read|recheck_on|\bScout\b/)
      const facts = parseRaceFactsContent(source, filename)
      expect(facts.race_slug).toBe(filename.replace(/\.json$/, ""))
      expect(getRaceFactsContent(facts.race_slug)?.race_slug).toBe(
        facts.race_slug
      )
    }
  })

  it("gives every session a sourced time and a checked date", () => {
    for (const filename of files) {
      const source = readFileSync(
        path.join(RACE_FACTS_CONTENT_DIR, filename),
        "utf8"
      )
      const facts = parseRaceFactsContent(source, filename)
      for (const session of facts.sessions) {
        expect(session.source_url).toMatch(/^https:\/\//)
        expect(session.checked_on).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }
    }
  })

  it("keeps the Formula E Berlin length and has no ExCeL length", () => {
    const berlin = getRaceFactsContent(
      "berlin-e-prix-2026-race-1-formula-e-2026"
    )!
    expect(berlin.circuit.length_km).toBe(2.374)
    expect(berlin.circuit.source_url).toMatch(
      /^https:\/\/www\.fiaformulae\.com\//
    )
    const london = getRaceFactsContent(
      "london-e-prix-2026-race-1-formula-e-2026"
    )!
    expect(london.circuit.length_km).toBeNull()
    expect(london.circuit.lap_record).toBeNull()
  })

  it("treats Valencia as provisional and Australia as a cancelled Grand Prix", () => {
    const valencia = getRaceFactsContent(
      "grand-prix-of-valencia-2026-motogp-2026"
    )!
    expect(valencia.results.status).toBe("provisional")
    expect(raceFactsHasListedResults(valencia)).toBe(true)
    const australia = getRaceFactsContent(
      "grand-prix-of-australia-2026-motogp-2026"
    )!
    expect(raceFactsHasCancelledGrandPrix(australia)).toBe(true)
    expect(australia.results.podium).toEqual([])
    const sanya = getRaceFactsContent("sanya-e-prix-2027-formula-e-2027")!
    expect(sanya.results.status).toBe("n/a")
    expect(raceFactsHasListedResults(sanya)).toBe(false)
    expect(sanya.weekend_start).toBe("2027-04-03")
  })

  it("only treats a pole note as a qualifier difference when it actually differs", () => {
    expect(
      poleDiffersFromFastestQualifier(
        "Pole = Q2 fastest (as printed on the race classification)"
      )
    ).toBe(false)
    expect(
      poleDiffersFromFastestQualifier(
        "Pascal Wehrlein (Porsche) was fastest in qualifying (1:09.812) but took a three-place grid penalty, so Jake Dennis started from pole."
      )
    ).toBe(true)
  })
})
