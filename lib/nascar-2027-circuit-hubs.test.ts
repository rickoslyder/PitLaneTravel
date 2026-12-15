import { describe, expect, it } from "vitest"
import {
  EXISTING_NASCAR_CIRCUITS,
  loadNascar2027Calendar,
  type Nascar2027Race
} from "@/lib/nascar-2027-calendar"
import {
  getCircuitTravelContent,
  getCircuitTravelSection
} from "@/lib/circuit-travel-content"
import { slugify } from "@/lib/series"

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
  const venues = new Map<string, Nascar2027Race>(
    calendar.races.map(race => [race.circuit, race])
  )

  it("publishes a hub for every venue in the 2027 NASCAR calendar", () => {
    for (const venue of venues.keys()) {
      const slug = slugify(venue)
      const content = getCircuitTravelContent(slug)
      expect(content, venue).not.toBeNull()
      expect(content?.slug, venue).toBe(slug)
    }
  })

  it("gives every NASCAR hub a Getting there section with a sourced intro", () => {
    for (const venue of venues.keys()) {
      const section = getCircuitTravelSection(slugify(venue), "getting-there")
      expect(section?.cards.length ?? 0, venue).toBeGreaterThan(0)
      expect(section?.intro ?? "", venue).toMatch(
        /Checked [A-Z][a-z]+ \d{1,2}, 2026\.$/
      )
    }
  })

  it("names each 2027 NASCAR weekend on every hub that is new to the site", () => {
    for (const venue of venues.keys()) {
      if ((EXISTING_NASCAR_CIRCUITS as readonly string[]).includes(venue)) {
        continue
      }
      const content = getCircuitTravelContent(slugify(venue))!
      const text = JSON.stringify(content)
      for (const race of calendar.races.filter(
        entry => entry.circuit === venue
      )) {
        const title = race.officialName ?? race.name
        expect(text, `${venue}: ${title}`).toContain(title)
        expect(text, `${venue}: ${race.date}`).toContain(monthFirst(race.date))
      }
    }
  })
})
