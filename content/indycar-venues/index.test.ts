import { existsSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { FORBIDDEN_PUBLIC_COPY } from "@/lib/public-content-hygiene"
import { FIXTURE_VENUE } from "@/components/indycar/indycar-venue.test-data"
import {
  INDYCAR_VENUES,
  circuitSlugFromHubPath,
  getBuiltIndyCarVenue,
  getBuiltIndyCarVenueForRace,
  getIndyCarVenue
} from "./index"
import type { IndyCarVenue } from "./types"

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/
const HTTPS = /^https:\/\//

const EXTRA_INTERNAL_WORDS: ReadonlyArray<RegExp> = [
  /\bStudio\b/i,
  /\bT3\b/,
  /\baudit/i,
  /\bagents?\b/i,
  /\bScout\b/,
  /\bGrawk\b/,
  /\bGrok\b/,
  /\bWriter\b/,
  /\/workspace/
]

const WIRED_2027_SLUGS = [
  "streets-of-st-petersburg",
  "phoenix-raceway",
  "streets-of-arlington",
  "barber-motorsports-park",
  "streets-of-long-beach",
  "kansas-speedway",
  "indianapolis-motor-speedway-road-course",
  "indianapolis-motor-speedway",
  "streets-of-detroit",
  "world-wide-technology-raceway-gateway",
  "road-america",
  "mid-ohio-sports-car-course",
  "circuit-de-barcelona-catalunya",
  "portland-international-raceway",
  "streets-of-markham",
  "milwaukee-mile",
  "weathertech-raceway-laguna-seca"
]

/** Problems with one built entry. An empty list means it is well formed. */
function builtProblems(venue: IndyCarVenue): string[] {
  const problems: string[] = []
  const fail = (message: string) => problems.push(`${venue.slug}: ${message}`)
  if (venue.status !== "built") return problems

  if (!venue.sources || venue.sources.length === 0) fail("no sources")
  for (const source of venue.sources ?? []) {
    if (!ISO_DAY.test(source.checkedOn)) fail(`source ${source.url} checkedOn`)
    if (!HTTPS.test(source.url)) fail(`source url ${source.url}`)
  }
  for (const [key, fact] of Object.entries(venue.atAGlance ?? {})) {
    if (fact == null) continue
    if (!HTTPS.test(fact.sourceUrl ?? "")) fail(`atAGlance.${key} sourceUrl`)
  }
  for (const card of venue.whereToWatch ?? []) {
    if (!HTTPS.test(card.sourceUrl ?? "")) fail(`whereToWatch ${card.name}`)
  }
  if (venue.whatToBring && !HTTPS.test(venue.whatToBring.sourceUrl ?? "")) {
    fail("whatToBring sourceUrl")
  }
  for (const tip of venue.fanTips ?? []) {
    if (!HTTPS.test(tip.sourceUrl ?? "")) fail(`fanTip ${tip.text}`)
  }
  for (const day of venue.weekendSchedule?.days ?? []) {
    if (!ISO_DAY.test(day.date)) fail(`schedule day ${day.date}`)
  }
  for (const day of venue.raceDays ?? []) {
    if (!ISO_DAY.test(day)) fail(`race day ${day}`)
  }
  if (venue.weekend) {
    if (!ISO_DAY.test(venue.weekend.start)) fail("weekend start")
    if (!ISO_DAY.test(venue.weekend.end)) fail("weekend end")
  }
  const text = JSON.stringify(venue)
  for (const { label, pattern } of FORBIDDEN_PUBLIC_COPY) {
    if (pattern.test(text)) fail(`forbidden copy: ${label}`)
  }
  for (const pattern of EXTRA_INTERNAL_WORDS) {
    if (pattern.test(text)) fail(`internal word ${pattern}`)
  }
  if (/\/go\/|\/api\/redirect\//.test(text)) fail("redirect link")
  if (/\b(?:TBD|TODO|lorem|placeholder)\b/i.test(text)) fail("placeholder")
  return problems
}

describe("IndyCar venue registry", () => {
  it("registers every 2027 IndyCar circuit once, using real circuit hub slugs", () => {
    const slugs = INDYCAR_VENUES.map(venue => venue.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect([...slugs].sort()).toEqual([...WIRED_2027_SLUGS].sort())
    for (const slug of slugs) {
      expect(
        existsSync(
          path.join(process.cwd(), "content/circuit-hubs", `${slug}.json`)
        ),
        slug
      ).toBe(true)
    }
  })

  it("starts every venue as pending with a name and no facts", () => {
    for (const venue of INDYCAR_VENUES) {
      expect(venue.name.length, venue.slug).toBeGreaterThan(0)
      expect(venue.status, venue.slug).toBe("pending")
      expect(Object.keys(venue).sort(), venue.slug).toEqual([
        "name",
        "slug",
        "status"
      ])
    }
  })

  it("holds every built entry to the sourcing rules", () => {
    for (const venue of INDYCAR_VENUES) {
      expect(builtProblems(venue), venue.slug).toEqual([])
    }
  })

  it("passes the built-entry rules on a complete fixture", () => {
    expect(builtProblems(FIXTURE_VENUE)).toEqual([])
  })

  it("flags a built entry with unsourced facts or internal wording", () => {
    const broken: IndyCarVenue = {
      ...FIXTURE_VENUE,
      sources: [
        { label: "x", url: "https://example.com", checkedOn: "May 2027" }
      ],
      atAGlance: {
        turns: { value: 3, sourceUrl: "" }
      },
      whereToWatch: [{ name: "Stand", sourceUrl: "" }],
      fanTips: [
        {
          text: "Written by the Scout team",
          sourceLabel: "x",
          sourceUrl: "https://example.com/go/abc"
        }
      ]
    }
    const problems = builtProblems(broken).join("\n")
    expect(problems).toContain("source https://example.com checkedOn")
    expect(problems).toContain("atAGlance.turns sourceUrl")
    expect(problems).toContain("whereToWatch Stand")
    expect(problems).toContain("forbidden copy: Scout")
    expect(problems).toContain("redirect link")
    expect(builtProblems({ ...FIXTURE_VENUE, sources: [] })).toContain(
      "fixture-speedway: no sources"
    )
  })
})

describe("IndyCar venue lookups", () => {
  const registry: IndyCarVenue[] = [
    FIXTURE_VENUE,
    { slug: "other-circuit", name: "Other Circuit", status: "pending" }
  ]

  it("finds a venue by slug, and only a built one when asked", () => {
    expect(getIndyCarVenue("other-circuit", registry)?.name).toBe(
      "Other Circuit"
    )
    expect(getBuiltIndyCarVenue("other-circuit", registry)).toBeNull()
    expect(getBuiltIndyCarVenue("fixture-speedway", registry)).toBe(
      FIXTURE_VENUE
    )
    expect(getBuiltIndyCarVenue("unknown", registry)).toBeNull()
    expect(getBuiltIndyCarVenue(null, registry)).toBeNull()
  })

  it("reads the circuit slug from a hub path", () => {
    expect(circuitSlugFromHubPath("/circuits/road-america")).toBe(
      "road-america"
    )
    expect(circuitSlugFromHubPath("/circuits/road-america#indycar")).toBe(
      "road-america"
    )
    expect(circuitSlugFromHubPath("/races/road-america")).toBeNull()
    expect(circuitSlugFromHubPath(null)).toBeNull()
  })

  it("matches only 2027 IndyCar races at a built venue", () => {
    const race = {
      seriesSlug: "indycar",
      season: 2027,
      circuitHubPath: "/circuits/fixture-speedway"
    }
    expect(getBuiltIndyCarVenueForRace(race, registry)).toBe(FIXTURE_VENUE)
    expect(
      getBuiltIndyCarVenueForRace({ ...race, seriesSlug: "f1" }, registry)
    ).toBeNull()
    expect(
      getBuiltIndyCarVenueForRace({ ...race, season: 2026 }, registry)
    ).toBeNull()
    expect(
      getBuiltIndyCarVenueForRace(
        { ...race, circuitHubPath: "/circuits/other-circuit" },
        registry
      )
    ).toBeNull()
    expect(
      getBuiltIndyCarVenueForRace({ ...race, circuitHubPath: null }, registry)
    ).toBeNull()
  })
})
