import { describe, expect, it } from "vitest"
import {
  F1_2027_PUBLISHED_SLUGS,
  MOTOGP_2027_SERIES_SCHEDULE_NOTE,
  NO_SESSION_TIMES_NOTE,
  published2027SessionTimesNote,
  scheduleSessionTimesNote
} from "./published-2027-session-times"
import { buildRaceInfoFill } from "./race-info-fill"
import { raceInfoParts } from "@/components/races/tabs/RaceInfoTab"
import type { RaceWithDetails } from "@/types/race"

const MOTOGP_2027_SLUGS = [
  "grand-prix-of-qatar-2027-motogp-2027",
  "grand-prix-of-aragon-2027-motogp-2027",
  "grand-prix-of-czechia-2027-motogp-2027",
  "dutch-tt-2027-motogp-2027",
  "grand-prix-of-valencia-2027-motogp-2027"
]

function race(slug: string): RaceWithDetails {
  return {
    id: "race-2027",
    name: slug,
    slug,
    date: "2027-03-14T15:00:00.000Z",
    weekend_start: "2027-03-12T00:00:00.000Z",
    weekend_end: "2027-03-14T00:00:00.000Z",
    season: 2027,
    status: "scheduled",
    description: null,
    circuit_hub_path: null,
    series: {
      id: "s-f1",
      name: "Formula 1",
      short_name: "F1",
      slug: "f1",
      event_noun: "Grand Prix",
      accent_color: null
    },
    circuit: {
      id: "c-1",
      name: "Bahrain International Circuit",
      location: "Sakhir",
      country: "Bahrain",
      latitude: 0,
      longitude: 0,
      image_url: null,
      track_map_url: null,
      openf1_key: null,
      openf1_short_name: null,
      created_at: "",
      updated_at: "",
      timezone_id: "Asia/Bahrain",
      timezone_name: "Asia/Bahrain",
      website_url: null,
      details: undefined,
      locations: [],
      transport_info: []
    },
    supporting_series: []
  } as unknown as RaceWithDetails
}

function weekendParagraphs(input: RaceWithDetails): string[] {
  return (
    buildRaceInfoFill(input).sections.find(s => s.id === "weekend")
      ?.paragraphs ?? []
  )
}

describe("the published-times note prints once on a race page", () => {
  it("ends the race weekend paragraph with the note and leaves the schedule note empty", () => {
    const slugs = [...F1_2027_PUBLISHED_SLUGS, ...MOTOGP_2027_SLUGS]
    expect(F1_2027_PUBLISHED_SLUGS).toHaveLength(24)
    for (const slug of slugs) {
      const note = published2027SessionTimesNote(slug)!
      expect(note, slug).toBeTruthy()
      const paragraphs = weekendParagraphs(race(slug))
      expect(paragraphs.join(" "), slug).toContain(note)
      expect(paragraphs.join(" ").split(note).length - 1, slug).toBe(1)
      expect(scheduleSessionTimesNote(slug, paragraphs), slug).toBeNull()
    }
  })

  it("says what the published note says for every listed Formula 1 race", () => {
    expect(published2027SessionTimesNote(F1_2027_PUBLISHED_SLUGS[0])).toContain(
      "Formula 1 published the 2027 start times on December 9, 2026"
    )
    expect(
      published2027SessionTimesNote("grand-prix-of-qatar-2027-motogp-2027")
    ).toBe(MOTOGP_2027_SERIES_SCHEDULE_NOTE)
  })

  it("keeps the unpublished sentence on a race with no published times", () => {
    const slug = "grand-prix-of-st-petersburg-2027-indycar-2027"
    const paragraphs = weekendParagraphs(race(slug))
    expect(paragraphs.join(" ")).toContain("Session times are not listed yet")
    expect(scheduleSessionTimesNote(slug, paragraphs)).toBe(
      NO_SESSION_TIMES_NOTE
    )
  })

  it("prints the published note in the schedule note when no race weekend paragraph carries it", () => {
    const slug = "bahrain-grand-prix-2027-f1-2027"
    expect(scheduleSessionTimesNote(slug, [])).toBe(
      published2027SessionTimesNote(slug)
    )
    expect(
      scheduleSessionTimesNote(slug, [
        "The race weekend is March 12–14, 2027. Session times are listed below."
      ])
    ).toBe(published2027SessionTimesNote(slug))
    expect(scheduleSessionTimesNote("some-other-race", [])).toBe(
      NO_SESSION_TIMES_NOTE
    )
  })

  it("hands the race page an empty schedule note for a race whose weekend block says it", () => {
    const bahrain = raceInfoParts({
      race: race("bahrain-grand-prix-2027-f1-2027") as never
    })
    expect(bahrain.sessionTimesNote).toBeNull()
    const stPetersburg = raceInfoParts({
      race: race("grand-prix-of-st-petersburg-2027-indycar-2027") as never
    })
    expect(stPetersburg.sessionTimesNote).toBe(NO_SESSION_TIMES_NOTE)
  })
})
