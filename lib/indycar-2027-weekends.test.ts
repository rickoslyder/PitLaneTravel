import { describe, expect, it } from "vitest"
import { INDYCAR_2027_WEEKENDS } from "@/data/indycar-2027-weekends"
import { INDYCAR_2027_TRACKER } from "@/data/guides/indycar-2027-ticket-tracker"
import { applyIndycar2027Overlay } from "@/lib/indycar-2027-weekends"
import { formatRaceWeekendLabel } from "@/lib/race-datetime"

const RACE = {
  slug: null as string | null,
  name: "Stored Name",
  date: "2027-04-04T00:00:00.000Z",
  weekend_start: null as string | null,
  weekend_end: null as string | null
}

describe("2027 IndyCar weekend overlay", () => {
  it("overrides the official name and weekend dates by slug", () => {
    const out = applyIndycar2027Overlay({
      ...RACE,
      slug: "grand-prix-of-long-beach-2027-indycar-2027"
    })
    expect(out.name).toBe("Acura Grand Prix of Long Beach")
    expect(out.weekend_start).toBe("2027-04-16")
    expect(out.weekend_end).toBe("2027-04-18")
  })

  it("leaves the race day and slug unchanged", () => {
    const slug = "grand-prix-of-st-petersburg-2027-indycar-2027"
    const out = applyIndycar2027Overlay({
      ...RACE,
      slug,
      date: "2027-03-07T00:00:00.000Z"
    })
    expect(out.slug).toBe(slug)
    expect(out.date).toBe("2027-03-07T00:00:00.000Z")
  })

  it("keeps the stored name when no official title is given", () => {
    const out = applyIndycar2027Overlay({
      ...RACE,
      slug: "indycar-at-kansas-speedway-2027-indycar-2027",
      name: "IndyCar at Kansas Speedway"
    })
    expect(out.name).toBe("IndyCar at Kansas Speedway")
    expect(out.weekend_start).toBe("2027-05-07")
    expect(out.weekend_end).toBe("2027-05-09")
  })

  it("applies only to 2027 IndyCar slugs", () => {
    const f1 = applyIndycar2027Overlay({
      ...RACE,
      slug: "bahrain-grand-prix-2027-f1-2027",
      name: "Bahrain Grand Prix"
    })
    expect(f1.name).toBe("Bahrain Grand Prix")
    expect(f1.weekend_start).toBeNull()

    const indy2026 = applyIndycar2027Overlay({
      ...RACE,
      slug: "acura-grand-prix-of-long-beach-2026-indycar-2026"
    })
    expect(indy2026.name).toBe("Stored Name")
    expect(indy2026.weekend_start).toBeNull()

    const noSlug = applyIndycar2027Overlay({ ...RACE })
    expect(noSlug.name).toBe("Stored Name")
  })

  it("formats the weekend range with an en dash", () => {
    const barber = applyIndycar2027Overlay({
      ...RACE,
      slug: "indy-grand-prix-at-barber-2027-indycar-2027"
    })
    expect(formatRaceWeekendLabel(barber)).toBe("April 2\u20134, 2027")

    const milwaukee = applyIndycar2027Overlay({
      ...RACE,
      slug: "milwaukee-mile-race-1-2027-indycar-2027"
    })
    expect(formatRaceWeekendLabel(milwaukee)).toBe("August 27\u201329, 2027")
  })

  it("is keyed only by 2027 IndyCar slugs", () => {
    for (const slug of Object.keys(INDYCAR_2027_WEEKENDS)) {
      expect(slug).toMatch(/-2027-indycar-2027$/)
    }
  })

  it("gives every one of the 18 rounds a full weekend", () => {
    expect(INDYCAR_2027_TRACKER).toHaveLength(18)
    const rounds = INDYCAR_2027_TRACKER.map(row => row.raceSlug)
    for (const slug of Object.keys(INDYCAR_2027_WEEKENDS)) {
      expect(rounds, slug).toContain(slug)
    }
    for (const { raceSlug, raceDay } of INDYCAR_2027_TRACKER) {
      const { weekendStart, weekendEnd } = INDYCAR_2027_WEEKENDS[raceSlug] ?? {}
      expect(weekendStart, raceSlug).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(weekendEnd, raceSlug).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(
        weekendStart! <= raceDay && raceDay <= weekendEnd!,
        `${raceSlug}: ${weekendStart} to ${weekendEnd}, race day ${raceDay}`
      ).toBe(true)
    }
  })

  it("shows Portland and Markham as a weekend range, not a single date", () => {
    const portland = applyIndycar2027Overlay({
      ...RACE,
      slug: "grand-prix-of-portland-2027-indycar-2027",
      name: "Grand Prix of Portland",
      date: "2027-08-01T00:00:00.000Z"
    })
    expect(portland.name).toBe("OnlyBulls Grand Prix of Portland")
    expect(portland.date).toBe("2027-08-01T00:00:00.000Z")
    expect(formatRaceWeekendLabel(portland)).toBe("July 30–August 1, 2027")

    const markham = applyIndycar2027Overlay({
      ...RACE,
      slug: "indy-at-markham-2027-indycar-2027",
      date: "2027-08-15T00:00:00.000Z"
    })
    expect(formatRaceWeekendLabel(markham)).toBe("August 13–15, 2027")
  })
})
