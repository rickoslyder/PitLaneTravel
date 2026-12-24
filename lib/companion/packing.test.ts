import { describe, expect, it } from "vitest"
import { isRealIsoDate } from "@/lib/companion/dates"
import { CompanionFailure } from "@/lib/companion/errors"
import { getCompanionDataset } from "@/lib/companion/loader"
import {
  PACKING_WINDOW_END,
  PACKING_WINDOW_START,
  composePackingList,
  isInReviewWindow,
  monthName,
  raceMonth
} from "@/lib/companion/packing-compose"
import {
  CLIMATE_DISCLAIMER,
  getCircuitClimateProfile,
  getCircuitNotes,
  getRacePackingList,
  getUniversalPackingList,
  listPackingCoverageGaps
} from "@/lib/companion/packing"
import {
  circuitClimateSchema,
  circuitNoteSchema,
  raceCalendarEntrySchema,
  universalPackingListSchema
} from "@/lib/companion/schemas"
import { circuitClimates } from "@/data/companion/circuit-climate"

const dataset = getCompanionDataset()
const SPA = "circuit-de-spa-francorchamps"

function failureOf(run: () => unknown): CompanionFailure {
  try {
    run()
  } catch (error) {
    if (error instanceof CompanionFailure) return error
    throw error
  }
  throw new Error("expected a CompanionFailure")
}

describe("universal packing list", () => {
  const universal = getUniversalPackingList()

  it("is one validated list with a concrete reason on every item", () => {
    expect(universal.items.length).toBeGreaterThanOrEqual(6)
    for (const item of universal.items) {
      expect(item.reason.length).toBeGreaterThan(15)
    }
  })

  it("marks items without a source as general advice", () => {
    const sourced = universal.items.filter(i => i.basis === "sourced")
    const advice = universal.items.filter(i => i.basis === "general_advice")
    expect(sourced.length).toBeGreaterThan(0)
    expect(advice.length).toBeGreaterThan(0)
    expect(sourced.length + advice.length).toBe(universal.items.length)
  })
})

describe("circuit climate profiles", () => {
  it("covers every circuit that hosts a calendar race, with 12 months", () => {
    const hosting = new Set(dataset.race_calendar.map(r => r.circuit_slug))
    for (const slug of hosting) {
      const record = dataset.circuit_climates.find(c => c.circuit_slug === slug)
      expect(record, slug).toBeDefined()
      expect(record?.months).toHaveLength(12)
    }
  })

  it("labels every profile as historical normals, never a forecast", () => {
    const profile = getCircuitClimateProfile(SPA, 8)
    expect(profile.kind).toBe("historical_normals")
    expect(profile.disclaimer).toBe(CLIMATE_DISCLAIMER)
    expect(profile.disclaimer).toMatch(/not a forecast/i)
    expect(profile.month_name).toBe("August")
    expect(profile.reference_period).toBe("1991-2020")
  })

  it("requires a caveat for modelled data", () => {
    const modelled = circuitClimates.filter(
      c => c.basis === "modelled_reanalysis"
    )
    expect(modelled.length).toBeGreaterThan(0)
    for (const record of modelled) expect(record.caveat).toBeTruthy()
    const slug = modelled[0].circuit_slug
    expect(getCircuitClimateProfile(slug, 1).caveat).toBeTruthy()
  })

  it("uses an open NOAA station for Spa and no longer cites KMI", () => {
    const spa = dataset.circuit_climates.find(c => c.circuit_slug === SPA)
    expect(spa?.basis).toBe("station_normals")
    expect(spa?.sources.some(s => /noaa|ncei/i.test(s.publisher))).toBe(true)
    expect(JSON.stringify(dataset)).not.toMatch(/\bKMI\b|\bIRM\b|meteobelgique/)
  })

  it("rejects an unknown circuit and a bad month", () => {
    expect(
      failureOf(() => getCircuitClimateProfile("nowhere", 5)).companion._tag
    ).toBe("CompanionNotFoundError")
    for (const month of [0, 13, 1.5, Number.NaN]) {
      expect(
        failureOf(() => getCircuitClimateProfile(SPA, month)).companion._tag
      ).toBe("CompanionValidationError")
    }
  })

  it("names months in English", () => {
    expect(monthName(1)).toBe("January")
    expect(monthName(12)).toBe("December")
  })
})

describe("circuit notes and bag policies", () => {
  it("returns the notes for a circuit and null where none were verified", () => {
    expect(getCircuitNotes(SPA)?.bag_policy).toBeDefined()
    expect(getCircuitNotes("nowhere")).toBeNull()
  })

  it("dates every bag policy and ties it to an official https page", () => {
    const policies = dataset.circuit_notes.flatMap(n =>
      n.bag_policy ? [n.bag_policy] : []
    )
    expect(policies.length).toBeGreaterThan(20)
    for (const policy of policies) {
      expect(isRealIsoDate(policy.verified_at)).toBe(true)
      expect(isRealIsoDate(policy.review_by)).toBe(true)
      expect(policy.review_by >= policy.verified_at).toBe(true)
      expect(policy.source.url.startsWith("https://")).toBe(true)
      expect(policy.source.publisher).not.toBe("")
    }
  })

  it("flags circuits without an official policy instead of guessing one", () => {
    const gaps = listPackingCoverageGaps(dataset)
    expect(gaps.length).toBeGreaterThan(0)
    for (const gap of gaps) {
      expect(gap).toMatch(
        /^circuit [a-z0-9-]+: no verified official bag policy$/
      )
      const slug = gap.split(" ")[1].replace(":", "")
      expect(getCircuitNotes(slug)?.bag_policy).toBeUndefined()
    }
    expect(gaps).not.toContain(
      `circuit ${SPA}: no verified official bag policy`
    )
  })
})

describe("race packing lists", () => {
  it("has exactly one list per calendar race", () => {
    const slugs = dataset.race_calendar.map(r => r.race_slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) {
      const { list, race, climate } = getRacePackingList(slug)
      expect(list.id).toBe(`${slug}-packing`)
      expect(race.race_slug).toBe(slug)
      expect(climate.month).toBe(raceMonth(race))
    }
  })

  it("reviews every race in the next six months and drafts the rest", () => {
    let reviewed = 0
    let draft = 0
    for (const race of dataset.race_calendar) {
      const { list } = getRacePackingList(race.race_slug)
      const expected = isInReviewWindow(race) ? "reviewed" : "draft"
      expect(list.review_status, race.race_slug).toBe(expected)
      if (expected === "reviewed") reviewed += 1
      else draft += 1
    }
    expect(reviewed).toBeGreaterThan(20)
    expect(draft).toBeGreaterThan(20)
  })

  it("covers the window edges", () => {
    expect(PACKING_WINDOW_START < PACKING_WINDOW_END).toBe(true)
    expect(isInReviewWindow({ start: "2026-12-20", end: "2026-12-24" })).toBe(
      true
    )
    expect(isInReviewWindow({ start: "2026-12-20", end: "2026-12-23" })).toBe(
      false
    )
    expect(isInReviewWindow({ start: "2027-06-24", end: "2027-06-26" })).toBe(
      true
    )
    expect(isInReviewWindow({ start: "2027-06-25", end: "2027-06-27" })).toBe(
      false
    )
  })

  it("gives every item a concrete reason and no duplicate names", () => {
    for (const list of dataset.packing_lists) {
      const names = list.items.map(i => i.name.toLowerCase())
      expect(new Set(names).size, list.id).toBe(names.length)
      for (const item of list.items) {
        expect(item.reason.length, `${list.id}: ${item.name}`).toBeGreaterThan(
          15
        )
      }
    }
  })

  it("starts from the universal list on every race", () => {
    const base = getUniversalPackingList().items.map(i => i.name.toLowerCase())
    for (const list of dataset.packing_lists) {
      const names = new Set(list.items.map(i => i.name.toLowerCase()))
      for (const name of base) expect(names.has(name), list.id).toBe(true)
    }
  })

  it("composes the same list the data file stores", () => {
    const race = dataset.race_calendar.find(r => r.circuit_slug === SPA)
    expect(race).toBeDefined()
    if (!race) return
    const stored = getRacePackingList(race.race_slug).list
    const fresh = composePackingList({
      race,
      universal: getUniversalPackingList(),
      climate: dataset.circuit_climates.find(c => c.circuit_slug === SPA)!,
      note: getCircuitNotes(SPA) ?? undefined,
      country: dataset.countries.find(c => c.code === race.country_code),
      verifiedAt: stored.verified_at,
      draftReviewBy: stored.review_by
    })
    expect(fresh.items).toEqual(stored.items)
  })

  it("adds the bag policy for Spa and a check-the-rules item where none exists", () => {
    const withPolicy = dataset.race_calendar.find(r => r.circuit_slug === SPA)!
    const spaItems = getRacePackingList(withPolicy.race_slug).list.items
    expect(spaItems.some(i => i.origin === "bag_policy")).toBe(true)

    const gap = listPackingCoverageGaps(dataset)[0]
      .split(" ")[1]
      .replace(":", "")
    const race = dataset.race_calendar.find(r => r.circuit_slug === gap)!
    const items = getRacePackingList(race.race_slug).list.items
    expect(items.some(i => /organiser's bag rules/i.test(i.name))).toBe(true)
  })

  it("never lets a list go stale before it was verified", () => {
    for (const list of dataset.packing_lists) {
      expect(list.review_by >= list.verified_at, list.id).toBe(true)
    }
  })

  it("rejects an unknown race", () => {
    expect(
      failureOf(() => getRacePackingList("nowhere-2027")).companion._tag
    ).toBe("CompanionNotFoundError")
  })
})

describe("strict schemas for the packing layer", () => {
  it("accepts the stored records and rejects unknown fields", () => {
    const climate = structuredClone(dataset.circuit_climates[0])
    const note = structuredClone(dataset.circuit_notes[0])
    const race = structuredClone(dataset.race_calendar[0])
    const universal = structuredClone(dataset.universal_packing_lists[0])
    expect(circuitClimateSchema.safeParse(climate).success).toBe(true)
    expect(circuitNoteSchema.safeParse(note).success).toBe(true)
    expect(raceCalendarEntrySchema.safeParse(race).success).toBe(true)
    expect(universalPackingListSchema.safeParse(universal).success).toBe(true)
    expect(
      circuitClimateSchema.safeParse({ ...climate, forecast: true }).success
    ).toBe(false)
  })

  it("refuses modelled climate without a caveat and short month tables", () => {
    const modelled = structuredClone(
      circuitClimates.find(c => c.basis === "modelled_reanalysis")!
    )
    delete modelled.caveat
    expect(circuitClimateSchema.safeParse(modelled).success).toBe(false)
    const short = structuredClone(dataset.circuit_climates[0])
    short.months = short.months.slice(0, 11)
    expect(circuitClimateSchema.safeParse(short).success).toBe(false)
  })
})
