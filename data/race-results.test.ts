import { describe, expect, it } from "vitest"
import { findPublicCopyLeaks, leaksInText } from "@/lib/public-content-hygiene"
import {
  PROVISIONAL_RESULT_NOTE,
  RACE_RESULTS,
  raceResultFor
} from "@/data/race-results"
import { ABU_DHABI_2026_RACE_SLUG } from "@/data/races/abu-dhabi-grand-prix-2026-result"

function sentences(text: string): string[] {
  return text.split(/(?<=[.!?])\s+(?=[A-Z])/).filter(Boolean)
}

describe("race results data", () => {
  it("has one entry per slug", () => {
    const slugs = RACE_RESULTS.map(result => result.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it("lists the 23 Formula 1 races of 2026 that ran", () => {
    const f1 = RACE_RESULTS.filter(result => result.slug.endsWith("-f1-2026"))
    expect(f1).toHaveLength(23)
    expect(raceResultFor("saudi-arabian-grand-prix-2026-f1-2026")).toBeNull()
    expect(raceResultFor("bahrain-grand-prix-2026-f1-2026")).toBeNull()
  })

  it("gives each entry an ordered podium, a short recap and an official source", () => {
    for (const result of RACE_RESULTS) {
      expect(result.podium.length).toBeGreaterThanOrEqual(3)
      expect(result.podium.map(entry => entry.position)).toEqual(
        result.podium.map((_, index) => index + 1)
      )
      for (const entry of result.podium) {
        expect(entry.name.trim()).not.toBe("")
        expect(entry.team.trim()).not.toBe("")
      }
      const count = sentences(result.recap).length
      expect(count, result.slug).toBeGreaterThanOrEqual(2)
      expect(count, result.slug).toBeLessThanOrEqual(4)
      expect(result.sourceUrl).toMatch(/^https:\/\/www\.formula1\.com\//)
    }
  })

  it("names the winner first in each recap", () => {
    for (const result of RACE_RESULTS) {
      if (result.slug === ABU_DHABI_2026_RACE_SLUG) continue
      expect(result.recap.startsWith(result.podium[0].name), result.slug).toBe(
        true
      )
    }
  })

  it("keeps Abu Dhabi provisional and says it is subject to appeal", () => {
    const abuDhabi = raceResultFor(ABU_DHABI_2026_RACE_SLUG)
    expect(abuDhabi?.provisional).toBe(true)
    expect(abuDhabi?.recap).toMatch(/subject to appeal/)
    expect(PROVISIONAL_RESULT_NOTE).toMatch(/subject to appeal/)
    expect(abuDhabi?.podium.map(entry => entry.name)).toEqual([
      "Max Verstappen",
      "Oscar Piastri",
      "Kimi Antonelli"
    ])
  })

  it("marks no other race provisional", () => {
    const others = RACE_RESULTS.filter(
      result => result.slug !== ABU_DHABI_2026_RACE_SLUG
    )
    expect(others.every(result => !result.provisional)).toBe(true)
  })

  it("returns null for an unknown or empty slug", () => {
    expect(raceResultFor("24-hours-of-le-mans-2026-wec-2026")).toBeNull()
    expect(raceResultFor(null)).toBeNull()
    expect(raceResultFor(undefined)).toBeNull()
    expect(raceResultFor("")).toBeNull()
  })

  it("carries no internal wording or unfinished text", () => {
    const text = JSON.stringify(RACE_RESULTS)
    expect(leaksInText("data/race-results.ts", text)).toEqual([])
    expect(text).not.toMatch(/placeholder|coming soon|\bTBC\b/i)
    expect(
      findPublicCopyLeaks().filter(leak => leak.file.includes("race-results"))
    ).toEqual([])
  })
})
