import { describe, expect, it } from "vitest"
import {
  EXISTING_NASCAR_CIRCUITS,
  loadNascar2027Calendar
} from "@/lib/nascar-2027-calendar"
import {
  getCircuitTravelContent,
  getCircuitTravelSection
} from "@/lib/circuit-travel-content"

/**
 * Every 2027 NASCAR Cup Series venue must have a published circuit hub, so a
 * race page links to a real circuit page and the circuit page carries the
 * structured travel content (never a stub with no Getting there section).
 */

const calendar = loadNascar2027Calendar()

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
]

function monthFirst(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number)
  return `${MONTHS[month - 1]} ${day}, ${year}`
}

describe("2027 NASCAR circuit hub coverage", () => {
  it("publishes a hub for every venue of the 2027 NASCAR calendar", () => {
    for (const [slug, venue] of Object.entries(calendar.venues)) {
      const content = getCircuitTravelContent(slug)
      expect(content, `${venue.name} (${slug})`).not.toBeNull()
      expect(content?.slug, slug).toBe(slug)
    }
  })

  it("gives every NASCAR hub a Getting there section with a sourced intro", () => {
    for (const slug of Object.keys(calendar.venues)) {
      const section = getCircuitTravelSection(slug, "getting-there")
      expect(section?.cards.length ?? 0, slug).toBeGreaterThan(0)
      expect(section?.intro ?? "", slug).toMatch(
        /Checked [A-Z][a-z]+ \d{1,2}, 2026\.$/
      )
    }
  })

  it("names each 2027 race day on the hub of a venue that is new to the site", () => {
    for (const [slug, venue] of Object.entries(calendar.venues)) {
      if ((EXISTING_NASCAR_CIRCUITS as readonly string[]).includes(slug)) {
        continue
      }
      const content = getCircuitTravelContent(slug)!
      const text = JSON.stringify(content)
      for (const race of calendar.races.filter(
        entry => entry.venueSlug === slug
      )) {
        expect(text, `${venue.name}: ${race.date}`).toContain(
          monthFirst(race.date)
        )
      }
    }
  })
})
