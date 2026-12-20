import { describe, expect, it } from "vitest"

import {
  NASCAR_VENUE_TRAVEL,
  type NascarTravelSource
} from "@/data/nascar/venue-travel"
import { NASCAR_VENUE_SEEDS } from "@/data/nascar/venues"

function allSources(): NascarTravelSource[] {
  const sources: NascarTravelSource[] = []
  for (const travel of Object.values(NASCAR_VENUE_TRAVEL)) {
    if (travel.address) sources.push(travel.address.source)
    for (const airport of travel.airports) sources.push(airport.source)
    for (const card of travel.cards) sources.push(card.source)
  }
  return sources
}

function allText(): string[] {
  const text: string[] = []
  for (const travel of Object.values(NASCAR_VENUE_TRAVEL)) {
    if (travel.address)
      text.push(travel.address.text, travel.address.source.label)
    for (const airport of travel.airports)
      text.push(airport.name, airport.source.label)
    for (const card of travel.cards) {
      text.push(card.title, card.body, ...card.facts, card.source.label)
      if (card.source.copyNote) text.push(card.source.copyNote)
    }
  }
  return text
}

describe("NASCAR_VENUE_TRAVEL", () => {
  it("has an entry for every venue", () => {
    for (const seed of NASCAR_VENUE_SEEDS) {
      expect(
        NASCAR_VENUE_TRAVEL[seed.circuitSlug],
        seed.circuitSlug
      ).toBeDefined()
    }
  })

  it("only holds entries for known venues", () => {
    const slugs = new Set(NASCAR_VENUE_SEEDS.map(seed => seed.circuitSlug))
    for (const key of Object.keys(NASCAR_VENUE_TRAVEL)) {
      expect(slugs.has(key), key).toBe(true)
    }
  })

  it("uses https sources with a read date", () => {
    for (const source of allSources()) {
      expect(source.url.startsWith("https://"), source.url).toBe(true)
      expect(source.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(source.label.length).toBeGreaterThan(0)
    }
  })

  it("keeps airport figures positive", () => {
    for (const travel of Object.values(NASCAR_VENUE_TRAVEL)) {
      for (const airport of travel.airports) {
        expect(airport.miles).toBeGreaterThan(0)
        expect(airport.minutes).toBeGreaterThan(0)
      }
    }
  })

  it("keeps cards short with at most four facts", () => {
    for (const travel of Object.values(NASCAR_VENUE_TRAVEL)) {
      for (const card of travel.cards) {
        expect(card.body.split(/\s+/).length, card.title).toBeLessThanOrEqual(
          60
        )
        expect(card.facts.length, card.title).toBeLessThanOrEqual(4)
      }
    }
  })

  it("avoids ampersands, placeholders and the mi abbreviation", () => {
    for (const text of allText()) {
      expect(text).not.toContain("&")
      expect(text).not.toMatch(/\bTBC\b/i)
      expect(text).not.toMatch(/coming soon/i)
      expect(text).not.toMatch(/\bmi\b/)
      expect(text).not.toContain(";")
    }
  })
})
