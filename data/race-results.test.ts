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

  it("lists completed 2026 races across all five series and leaves cancelled rounds empty", () => {
    const f1 = RACE_RESULTS.filter(result => result.slug.endsWith("-f1-2026"))
    const motogp = RACE_RESULTS.filter(result =>
      result.slug.endsWith("-motogp-2026")
    )
    const fe = RACE_RESULTS.filter(result =>
      result.slug.endsWith("-formula-e-2026")
    )
    const wec = RACE_RESULTS.filter(result => result.slug.endsWith("-wec-2026"))
    const indycar = RACE_RESULTS.filter(result =>
      result.slug.endsWith("-indycar-2026")
    )
    expect(f1).toHaveLength(23)
    expect(motogp).toHaveLength(21)
    expect(fe).toHaveLength(17)
    expect(wec).toHaveLength(6)
    expect(indycar).toHaveLength(18)
    expect(raceResultFor("saudi-arabian-grand-prix-2026-f1-2026")).toBeNull()
    expect(raceResultFor("bahrain-grand-prix-2026-f1-2026")).toBeNull()
    expect(raceResultFor("grand-prix-of-australia-2026-motogp-2026")).toBeNull()
    expect(raceResultFor("qatar-1812km-2026-wec-2026")).toBeNull()
    expect(
      raceResultFor("bapco-energies-8-hours-of-bahrain-2026-wec-2026")
    ).toBeNull()
  })

  it("gives each entry an ordered podium, a short recap and an official source", () => {
    const officialSource =
      /^https:\/\/www\.(formula1|motogp|fiaformulae|fiawec|indycar)\.com\//
    for (const result of RACE_RESULTS) {
      expect(result.podium.length).toBeGreaterThanOrEqual(3)
      const overall = result.podium.slice(0, 3)
      expect(overall.map(entry => entry.position)).toEqual([1, 2, 3])
      for (const extra of result.podium.slice(3)) {
        expect(extra.classLabel?.trim()).not.toBe("")
        expect(extra.position).toBe(1)
      }
      for (const entry of result.podium) {
        expect(entry.name.trim()).not.toBe("")
        expect(entry.team.trim()).not.toBe("")
      }
      const count = sentences(result.recap).length
      expect(count, result.slug).toBeGreaterThanOrEqual(2)
      expect(count, result.slug).toBeLessThanOrEqual(4)
      expect(result.sourceUrl, result.slug).toMatch(officialSource)
    }
  })

  it("includes overall Hypercar podium and LMGT3 class winner for 24 Hours of Le Mans 2026", () => {
    const leMans = raceResultFor("24-hours-of-le-mans-2026-wec-2026")
    expect(leMans).not.toBeNull()
    expect(leMans?.podium).toHaveLength(4)
    expect(leMans?.podium.map(entry => entry.classLabel)).toEqual([
      "Hypercar",
      "Hypercar",
      "Hypercar",
      "LMGT3"
    ])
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
    expect(raceResultFor("unknown-race-slug-2026")).toBeNull()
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
