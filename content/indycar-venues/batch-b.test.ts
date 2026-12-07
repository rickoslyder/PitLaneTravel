import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { indyCarSectionHref } from "@/components/indycar/indycar-format"
import { KM_PER_MILE, formatDistanceKm } from "@/lib/format-distance"
import { FORBIDDEN_PUBLIC_COPY } from "@/lib/public-content-hygiene"
import { getBuiltIndyCarVenue, getBuiltIndyCarVenueForRace } from "./index"
import {
  IMS_CIRCUIT_FAN_REPORTS_PATH,
  IMS_CIRCUIT_GUIDE_PATH,
  IMS_ROAD_COURSE_2027_DISPLAY_TITLE,
  INDIANAPOLIS_MOTOR_SPEEDWAY_ROAD_COURSE
} from "./indianapolis-motor-speedway-road-course"
import {
  MARKHAM_2027_DISPLAY_TITLE,
  STREETS_OF_MARKHAM
} from "./streets-of-markham"
import {
  DETROIT_TRACK_LENGTH_MILES,
  DETROIT_TRACK_LENGTH_TEXT,
  DETROIT_2027_DISPLAY_TITLE,
  STREETS_OF_DETROIT
} from "./streets-of-detroit"
import {
  MID_OHIO_2027_DISPLAY_TITLE,
  MID_OHIO_SPORTS_CAR_COURSE
} from "./mid-ohio-sports-car-course"
import {
  ROAD_AMERICA,
  ROAD_AMERICA_2027_DISPLAY_TITLE,
  ROAD_AMERICA_TRACK_LENGTH_MILES,
  ROAD_AMERICA_TRACK_LENGTH_TEXT
} from "./road-america"
import { publishedTrackLength } from "./track-length"
import type {
  IndyCarBlock,
  IndyCarContentSection,
  IndyCarLedText,
  IndyCarVenue
} from "./types"

/**
 * The second batch of IndyCar venue guides. Each entry is checked on its
 * own, against the rules the first two guides set.
 */

const CHECKED_ON = "2026-12-07"
const IMS_SLUG = "indianapolis-motor-speedway"
const HTTPS = /^https:\/\//
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/
const SOURCES_INTRO = "Official pages, checked December 7, 2026."
const CIRCUIT_WHERE_TO_SIT = "Where to sit and ticket prices are on the race page."
const MARKHAM_FAN_GUIDE = "https://hondaindy.com/festival/info/fanguide"

const INTERNAL_WORDS: ReadonlyArray<[string, RegExp]> = [
  ["Scout", /\bScout\b/],
  ["Grawk", /\bGrawk\b/],
  ["Writer", /\bWriter\b/],
  ["Studio", /\bStudio\b/],
  ["Grok", /\bGrok\b/],
  ["T3", /\bT3\b/],
  ["audit", /\baudit/i],
  ["/workspace", /\/workspace/],
  ["earmarked", /\bearmarked\b/i],
  ["agent", /\bagents?\b/i]
]

const BATCH_B = [
  {
    slug: "indianapolis-motor-speedway-road-course",
    file: "indianapolis-motor-speedway-road-course.ts",
    venue: INDIANAPOLIS_MOTOR_SPEEDWAY_ROAD_COURSE,
    title: IMS_ROAD_COURSE_2027_DISPLAY_TITLE,
    currency: "US$",
    fanCards: 5
  },
  {
    slug: "streets-of-detroit",
    file: "streets-of-detroit.ts",
    venue: STREETS_OF_DETROIT,
    title: DETROIT_2027_DISPLAY_TITLE,
    currency: "US$",
    fanCards: 5
  },
  {
    slug: "road-america",
    file: "road-america.ts",
    venue: ROAD_AMERICA,
    title: ROAD_AMERICA_2027_DISPLAY_TITLE,
    currency: "US$",
    fanCards: 4
  },
  {
    slug: "mid-ohio-sports-car-course",
    file: "mid-ohio-sports-car-course.ts",
    venue: MID_OHIO_SPORTS_CAR_COURSE,
    title: MID_OHIO_2027_DISPLAY_TITLE,
    currency: "US$",
    fanCards: 2
  },
  {
    slug: "streets-of-markham",
    file: "streets-of-markham.ts",
    venue: STREETS_OF_MARKHAM,
    title: MARKHAM_2027_DISPLAY_TITLE,
    currency: "C$",
    fanCards: 0
  }
] as const

type LinkLike = { text: string; url: string }

function blocksOf(venue: IndyCarVenue): IndyCarBlock[] {
  const sections: IndyCarContentSection[] = []
  if (venue.racePage) {
    sections.push(
      venue.racePage.summary,
      venue.racePage.schedule,
      venue.racePage.tickets,
      venue.racePage.whereToSit,
      venue.racePage.whatToBring,
      venue.racePage.raceDayTips,
      venue.racePage.lastRace
    )
  }
  if (venue.circuitGuide) {
    sections.push(
      venue.circuitGuide.trackFacts,
      venue.circuitGuide.gettingThere,
      venue.circuitGuide.gettingAround,
      venue.circuitGuide.whereToStay,
      venue.circuitGuide.whereToSit
    )
  }
  return sections.flatMap(section => section.blocks)
}

/** Every link in a venue, in reading order. */
function linksOf(value: unknown, out: LinkLike[] = []): LinkLike[] {
  if (Array.isArray(value)) {
    value.forEach(item => linksOf(item, out))
  } else if (value && typeof value === "object") {
    const record = value as Record<string, unknown>
    if (typeof record.text === "string" && typeof record.url === "string") {
      out.push({ text: record.text, url: record.url })
      return out
    }
    Object.values(record).forEach(item => linksOf(item, out))
  }
  return out
}

function rowsOf(venue: IndyCarVenue, label: string) {
  return [
    ...(venue.racePage?.atAGlance.rows ?? []),
    ...(venue.circuitGuide?.atAGlance.rows ?? [])
  ].filter(row => row.label === label)
}

function sourceOf(file: string): string {
  return readFileSync(
    path.join(process.cwd(), "content/indycar-venues", file),
    "utf8"
  )
}

describe.each([...BATCH_B])(
  "$slug",
  ({ slug, file, venue, title, currency, fanCards }) => {
    const text = JSON.stringify(venue)

    it("is built in the registry, under one display title, for its 2027 race", () => {
      expect(getBuiltIndyCarVenue(slug)).toBe(venue)
      expect(venue.status).toBe("built")
      expect(venue.racePage?.title).toBe(title)
      expect(venue.eventName).toBe(title)
      const race = {
        seriesSlug: "indycar",
        season: 2027,
        circuitHubPath: `/circuits/${slug}`
      }
      expect(getBuiltIndyCarVenueForRace(race)?.eventName).toBe(title)
      expect(getBuiltIndyCarVenueForRace({ ...race, season: 2026 })).toBeNull()
      const { start, end } = venue.weekend!
      for (const day of [start, end, ...(venue.raceDays ?? [])]) {
        expect(day).toMatch(ISO_DAY)
        expect(day.startsWith("2027-"), day).toBe(true)
        expect(start <= day && day <= end, day).toBe(true)
      }
    })

    it("gives its race no series prefix", () => {
      const prefix = /^\s*(?:NTT\s+)?INDYCAR\s+SERIES\b|^\s*NTT\s+/i
      expect(title).not.toMatch(prefix)
      for (const row of [
        ...rowsOf(venue, "Race"),
        ...rowsOf(venue, "Official name")
      ]) {
        expect(row.text.toString()).not.toMatch(prefix)
      }
    })

    it("prices everything in one currency", () => {
      expect(text).toContain(currency)
      expect(text).not.toMatch(/(?<![A-Za-z])[$€£]\d/)
      expect(text).not.toContain(currency === "US$" ? "C$" : "US$")
    })

    it("sources both guides to official pages checked on December 7, 2026", () => {
      for (const guide of [venue.racePage!, venue.circuitGuide!]) {
        expect(guide.sources.intro).toBe(SOURCES_INTRO)
        expect(guide.sources.items.length).toBeGreaterThan(0)
        for (const item of guide.sources.items) {
          for (const segment of item.text) {
            if (typeof segment === "string") continue
            expect(segment.checkedOn, segment.url).toBe(CHECKED_ON)
          }
        }
        expect(guide.faq.length).toBeGreaterThanOrEqual(4)
      }
      for (const link of linksOf(venue)) {
        if (/^https?:/.test(link.url)) expect(link.url, link.url).toMatch(HTTPS)
      }
    })

    it("never shows a 2026 race page or timetable as a 2027 one", () => {
      for (const link of linksOf(venue)) {
        const year = /indycar\.com\/Schedule\/(\d{4})\//i.exec(link.url)?.[1]
        // A 2026 page is always named as one, and a 2027 page never is.
        if (year === "2026") expect(link.text, link.url).toContain("2026")
        if (year === "2027") expect(link.text, link.url).not.toMatch(/\b2026\b/)
      }
      for (const block of blocksOf(venue)) {
        if ("days" in block) {
          for (const day of block.days) {
            expect(day.date).toMatch(ISO_DAY)
            expect(day.date.startsWith("2027-"), day.date).toBe(true)
          }
        }
        if ("table" in block) {
          const labels = block.table.rows.map(row => row[0]).join(" ")
          if (/\b2026\b/.test(labels)) {
            expect(block.table.columns?.join(" ")).toContain("2026")
          }
        }
      }
    })

    it("renders the fan block it has, and no photograph", () => {
      expect(venue.racePage?.fansSay.cards).toHaveLength(fanCards)
      expect(venue.photos).toEqual([])
      expect(text).not.toMatch(
        /commons\.wikimedia|upload\.wikimedia|\.webp|"src"/
      )
      expect(text).not.toMatch(/\/go\/|\/api\/redirect\//)
    })

    it("carries no internal wording", () => {
      const source = sourceOf(file)
      for (const [label, pattern] of INTERNAL_WORDS) {
        expect(source, `${file}: ${label}`).not.toMatch(pattern)
        expect(text, `${slug}: ${label}`).not.toMatch(pattern)
      }
      for (const { label, pattern } of FORBIDDEN_PUBLIC_COPY) {
        expect(source, `${file}: ${label}`).not.toMatch(pattern)
      }
      expect(text).not.toMatch(/\b(?:TBD|TODO|lorem|placeholder)\b/i)
    })
  }
)

describe("batch B source files", () => {
  const files = [...BATCH_B.map(entry => entry.file), "track-length.ts"]

  it("all exist and carry no internal wording", () => {
    for (const file of files) {
      const fullPath = path.join(process.cwd(), "content/indycar-venues", file)
      expect(existsSync(fullPath), file).toBe(true)
      const source = sourceOf(file)
      for (const [label, pattern] of INTERNAL_WORDS) {
        expect(source, `${file}: ${label}`).not.toMatch(pattern)
      }
      expect(source, file).not.toMatch(/\/go\/|\/api\/redirect\//)
    }
  })
})

describe("Indianapolis road course pointers", () => {
  const venue = INDIANAPOLIS_MOTOR_SPEEDWAY_ROAD_COURSE
  const guide = indyCarSectionHref(IMS_SLUG)
  const fanReports = indyCarSectionHref(IMS_SLUG, "fans-say")
  const links = linksOf(venue).filter(link =>
    link.url.startsWith(`/circuits/${IMS_SLUG}`)
  )

  it("use the speedway's circuit page and its IndyCar anchor", () => {
    expect(IMS_CIRCUIT_GUIDE_PATH).toBe(guide)
    expect(IMS_CIRCUIT_FAN_REPORTS_PATH).toBe(fanReports)
    expect(guide).toBe(`/circuits/${IMS_SLUG}#indycar`)
    expect(fanReports).toBe(`/circuits/${IMS_SLUG}#indycar-fans-say`)
  })

  it("turn every plain-text pointer into one of those links", () => {
    expect(links).toHaveLength(4)
    for (const link of links) {
      expect(link.text).toBe("Indianapolis Motor Speedway guide")
      expect([guide, fanReports], link.url).toContain(link.url)
    }
    expect(JSON.stringify(venue).match(/Indianapolis Motor Speedway guide/g)).toHaveLength(
      links.length
    )
  })

  it("reach the guide from a tile, Getting there, Where to stay and the fan footer", () => {
    const tile = venue.circuitGuide!.atAGlance.rows.find(
      row => row.label === "Airport, downtown and Speedway town distances"
    )
    expect(tile?.text).toEqual([
      "See the ",
      { text: "Indianapolis Motor Speedway guide", url: guide }
    ])
    const footer = venue.racePage!.fansSay.footer
    expect(
      Array.isArray(footer) && footer.some(segment => typeof segment !== "string" && segment.url === fanReports)
    ).toBe(true)
    const targets = links.map(link => link.url)
    expect(targets).toEqual([fanReports, guide, guide, guide])
  })
})

const LENGTH_SHAPE = /^(\d+\.\d{3}) km \((\d+\.\d{3}) miles\)$/

describe("published track lengths", () => {
  it.each([
    ["Detroit", DETROIT_TRACK_LENGTH_MILES, DETROIT_TRACK_LENGTH_TEXT, "2.647 km (1.645 miles)"],
    [
      "Road America",
      ROAD_AMERICA_TRACK_LENGTH_MILES,
      ROAD_AMERICA_TRACK_LENGTH_TEXT,
      "6.460 km (4.014 miles)"
    ]
  ] as const)(
    "%s shows IndyCar's exact figure, kilometres first",
    (_name, miles, shown, exact) => {
      expect(shown).toBe(exact)
      expect(publishedTrackLength(miles)).toBe(exact)
      const match = LENGTH_SHAPE.exec(shown)!
      expect(Number(match[2])).toBe(miles)
      expect(Math.abs(Number(match[1]) - miles * KM_PER_MILE)).toBeLessThan(0.001)
    }
  )

  it("keeps the site's distance format, miles spelled out", () => {
    for (const shown of [DETROIT_TRACK_LENGTH_TEXT, ROAD_AMERICA_TRACK_LENGTH_TEXT]) {
      const km = Number(LENGTH_SHAPE.exec(shown)![1])
      // The formatter's rounded form of the same length, for comparison.
      expect(formatDistanceKm(km, { style: "long" })).toMatch(
        /^\d+(?:\.\d+)? km \((?:about )?\d+(?:\.\d+)? miles\)$/
      )
    }
  })

  it.each([
    ["Detroit", STREETS_OF_DETROIT, DETROIT_TRACK_LENGTH_TEXT, 9],
    ["Road America", ROAD_AMERICA, ROAD_AMERICA_TRACK_LENGTH_TEXT, 14]
  ] as const)("%s uses the one length everywhere", (_name, venue, shown, turns) => {
    const lengthRows = rowsOf(venue, "Length")
    expect(lengthRows).toHaveLength(1)
    expect(lengthRows[0].text).toBe(`${shown}, ${turns} turns`)
    expect(lengthRows[0].sourceUrl).toMatch(/indycar\.com\/Schedule\/2027\//)
    const lengthFacts = blocksOf(venue)
      .flatMap(block => ("list" in block ? block.list.items : []))
      .filter(
        (item): item is IndyCarLedText =>
          typeof item !== "string" && !Array.isArray(item) && item.lead === "Length:"
      )
    expect(lengthFacts).toHaveLength(1)
    expect(JSON.stringify(lengthFacts[0].text)).toContain(shown)
    expect(
      venue.circuitGuide!.faq.find(item => item.question === "How long is the track?")
        ?.answer
    ).toBe(`${shown}, with ${turns} turns.`)
  })
})

describe("Markham", () => {
  const venue = STREETS_OF_MARKHAM
  const days = blocksOf(venue).flatMap(block => ("days" in block ? block.days : []))
  const tips = blocksOf(venue).flatMap(block => ("tips" in block ? block.tips : []))

  it("never promises Friday running", () => {
    expect(days.find(day => day.date === "2027-08-13")?.items).toEqual([
      { text: "Not listed yet. In 2026 the Friday on-track sessions did not take place." }
    ])
    for (const day of days) {
      for (const item of day.items) {
        if (day.date === "2027-08-15") continue
        expect(item.text, day.date).not.toMatch(/practice|qualifying|\brace\b/i)
      }
    }
    expect(tips.map(tip => tip.lead)).toContain("Don't plan a Friday-only visit")
    expect(venue.racePage?.summary.blocks[0]).toMatchObject({
      paragraphs: [expect.any(String), expect.any(String), expect.any(String), expect.stringContaining("Don't plan a Friday-only trip")]
    })
  })

  it("takes its tips from the organiser's fan guide, dated", () => {
    expect(tips).toHaveLength(4)
    for (const tip of tips) {
      expect(tip.sourceUrl).toBe(MARKHAM_FAN_GUIDE)
      expect(tip.sourceLabel).toBe(
        "Ontario Honda Dealers Indy at Markham fan guide"
      )
      expect(tip.dated).toBe(CHECKED_ON)
    }
  })

  it("labels its prices as 2026 and leaves 2027 as not on sale", () => {
    const priceTable = blocksOf(venue).find(
      block => "table" in block && block.table.columns?.includes("Price")
    )
    expect(priceTable && "table" in priceTable ? priceTable.table.columns : null).toEqual([
      "Ticket, 2026",
      "Price"
    ])
    expect(JSON.stringify(venue.racePage!.atAGlance)).toContain("2027: coming soon")
    expect(venue.racePage!.statusText).toContain("2027 tickets not on sale yet")
    expect(venue.racePage?.fansSay.footer).toBeUndefined()
  })
})

describe("race-day tips with no page named for them", () => {
  it.each(
    BATCH_B.filter(entry => entry.slug !== "streets-of-markham").map(entry => [
      entry.slug,
      entry.venue
    ] as const)
  )("%s lists them as the copy does, with no guessed source link", (_slug, venue) => {
    const section = venue.racePage!.raceDayTips
    expect(section.sourceUrl).toBeUndefined()
    expect(blocksOf(venue).some(block => "tips" in block)).toBe(false)
    expect(section.blocks[0]).toMatchObject({
      paragraphs: [expect.stringMatching(/^From the .*'s own pages:$/)]
    })
    expect(section.blocks[1]).toMatchObject({ list: { items: expect.any(Array) } })
  })

  it("points each circuit guide's Where to sit at its race page", () => {
    for (const { venue } of BATCH_B) {
      expect(venue.circuitGuide!.whereToSit.blocks).toEqual([
        { paragraphs: [CIRCUIT_WHERE_TO_SIT] }
      ])
    }
  })
})
