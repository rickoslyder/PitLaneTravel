import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  indyCarPrice,
  indyCarSectionHref
} from "@/components/indycar/indycar-format"
import {
  CIRCUIT_TYPE_LABELS,
  circuitTypeForSlug
} from "@/data/indycar-circuit-types"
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
import { factText } from "./template-data"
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
    expect(links).toHaveLength(5)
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
    expect(targets).toEqual([fanReports, guide, guide, guide, guide])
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

/**
 * The race page layout data. Every figure and sentence in a template is read
 * from the venue's own guide, and a gap is a pending tile.
 */

const CURRENCY_MARK = { USD: "US$", CAD: "C$" } as const

const TEMPLATE_EXPECTATIONS: Record<
  string,
  {
    currency: "USD" | "CAD"
    lowestPrice: number | null
    blankReason: "not_on_sale" | null
    scheduleProvisional: boolean
    /** Tiles with no value yet. */
    pendingTiles: string[]
    /** Values that can still change. */
    warnTiles: string[]
    /** Places to watch that the copy names. Null where it names none. */
    views: number | null
    priceCards: number
    /** Lead-ins the airports card or a pointer already covers. */
    coveredElsewhere: string[]
  }
> = {
  "indianapolis-motor-speedway-road-course": {
    currency: "USD",
    lowestPrice: 25,
    blankReason: null,
    scheduleProvisional: false,
    pendingTiles: ["Race start", "Laps and distance"],
    warnTiles: [],
    views: null,
    priceCards: 4,
    coveredElsewhere: ["Parking:"]
  },
  "streets-of-detroit": {
    currency: "USD",
    lowestPrice: 0,
    blankReason: null,
    scheduleProvisional: false,
    pendingTiles: ["Race start", "Laps and distance"],
    warnTiles: [],
    views: 4,
    priceCards: 4,
    coveredElsewhere: ["Airport:"]
  },
  "road-america": {
    currency: "USD",
    lowestPrice: 35,
    blankReason: null,
    scheduleProvisional: true,
    pendingTiles: ["Laps and distance"],
    warnTiles: [],
    views: 6,
    priceCards: 4,
    coveredElsewhere: []
  },
  "mid-ohio-sports-car-course": {
    currency: "USD",
    lowestPrice: 55,
    blankReason: null,
    scheduleProvisional: false,
    pendingTiles: ["Race start", "Laps and distance"],
    warnTiles: [],
    views: 2,
    priceCards: 4,
    coveredElsewhere: ["Airports named by the circuit:"]
  },
  "streets-of-markham": {
    currency: "CAD",
    lowestPrice: null,
    blankReason: "not_on_sale",
    scheduleProvisional: true,
    pendingTiles: ["Laps and distance", "Tickets from", "Children"],
    warnTiles: ["Race day", "Race weekend", "Track"],
    views: null,
    priceCards: 1,
    coveredElsewhere: []
  }
}

/** Every word of a guide, as written, for checks against the copy. */
function stringsOf(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value)
  else if (Array.isArray(value)) value.forEach(item => stringsOf(item, out))
  else if (value && typeof value === "object")
    Object.values(value).forEach(item => stringsOf(item, out))
  return out
}

/** A guide as it reads: a bold lead-in stays on its text, links keep their words. */
function proseOf(value: unknown): string {
  if (typeof value === "string") return value
  if (Array.isArray(value)) {
    return value
      .map(proseOf)
      .join(
        value.some(
          item =>
            typeof item === "object" &&
            item !== null &&
            !Array.isArray(item) &&
            "url" in item
        )
          ? ""
          : "\n"
      )
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>
    if (typeof record.text === "string" && typeof record.url === "string") {
      return record.text
    }
    if (typeof record.lead === "string") {
      return `${record.lead} ${proseOf(record.text)}`
    }
    return Object.values(record).map(proseOf).join("\n")
  }
  return ""
}

const raceSectionText = (
  venue: IndyCarVenue,
  key: "whereToSit" | "tickets" | "schedule"
) => stringsOf(venue.racePage![key]).join("\n")

function listItemsOf(venue: IndyCarVenue, key: "gettingThere" | "gettingAround") {
  return venue.circuitGuide![key].blocks.flatMap(block =>
    "list" in block ? block.list.items : []
  )
}

describe.each([...BATCH_B])("$slug template", ({ slug, venue }) => {
  const template = venue.template!
  const race = venue.racePage!
  const circuit = venue.circuitGuide!
  const expected = TEMPLATE_EXPECTATIONS[slug]
  const guide = proseOf([race, circuit])
  const mark = CURRENCY_MARK[expected.currency]

  it("holds the race data the guide states, and leaves the rest unfilled", () => {
    expect(template.race).toEqual({
      currency: expected.currency,
      laps: null,
      distanceKm: null,
      startTime: null,
      scheduleProvisional: expected.scheduleProvisional,
      lowestPrice: {
        amount: expected.lowestPrice,
        currency: expected.currency,
        blankReason: expected.blankReason
      }
    })
    const { amount, blankReason } = template.race.lowestPrice
    if (amount === null) {
      expect(blankReason).toBe("not_on_sale")
      expect(race.statusText).toMatch(/not on sale yet/i)
      expect(template.priceCards.map(card => [card.price, card.blankReason])).toEqual(
        template.priceCards.map(() => [null, "not_on_sale"])
      )
    } else if (amount === 0) {
      expect(guide).toMatch(/free on friday/i)
    } else {
      expect(guide).toContain(`${mark}${amount}`)
    }
    expect(indyCarPrice(90, expected.currency)).toBe(`${mark}90`)
  })

  it("titles the hero and the track drawing from the guide", () => {
    expect(template.heroDateText).toBe(factText(race.atAGlance, "Race day"))
    expect(template.placeText.length).toBeGreaterThan(0)
    expect(guide).toContain(template.placeText)
    expect(template.trackCaption).toBe(factText(circuit.atAGlance, "Length"))
    expect(template.sellerCta.length).toBeGreaterThan(0)
  })

  it("shows eight tiles, with every gap a pending tile that says what is missing", () => {
    const tiles = template.tiles
    expect(tiles).toHaveLength(8)
    expect(new Set(tiles.map(tile => tile.label)).size).toBe(8)
    expect(tiles.filter(tile => !tile.value).map(tile => tile.label)).toEqual(
      expected.pendingTiles
    )
    expect(
      tiles.filter(tile => tile.value && tile.state === "warn").map(tile => tile.label)
    ).toEqual(expected.warnTiles)
    for (const tile of tiles) {
      if (!tile.value || tile.state === "warn") {
        expect(tile.meta, tile.label).toBeTruthy()
      }
      if (tile.label === "Track" || !tile.value) continue
      expect(guide, `${tile.label}: ${tile.value}`).toContain(tile.value)
    }
    const track = tiles.find(tile => tile.label === "Track")!
    expect(track.value).toBe(
      `${CIRCUIT_TYPE_LABELS[circuitTypeForSlug(slug)!]}, ${factText(circuit.atAGlance, "Length")}`
    )
    const tickets = tiles.find(tile => tile.label === "Tickets from")!
    if (expected.lowestPrice === null) {
      expect(tickets.value).toBeNull()
    } else if (expected.lowestPrice === 0) {
      expect(tickets.value).not.toMatch(/^US\$\d/)
    } else {
      expect(tickets.value).toBe(`${mark}${expected.lowestPrice}`)
    }
  })

  it("hides only the at-a-glance rows its tiles already say", () => {
    const labels = race.atAGlance.rows.map(row => row.label)
    expect(new Set(template.tileRowLabels).size).toBe(template.tileRowLabels.length)
    for (const label of template.tileRowLabels) {
      expect(labels, label).toContain(label)
    }
    const hidden = new Set(template.tileRowLabels)
    expect(labels.filter(label => !hidden.has(label))).toContain("Race")
    expect(labels.filter(label => !hidden.has(label))).toContain("Official seller")
  })

  it("prices its cards only with figures the guide prints", () => {
    expect(template.priceCards).toHaveLength(expected.priceCards)
    for (const card of template.priceCards) {
      if (card.price === null) {
        expect(card.blankReason).toBe("not_on_sale")
        continue
      }
      expect(card.blankReason ?? null).toBeNull()
      expect(guide, card.title).toContain(`${mark}${card.price}`)
      expect(card.price).toBeGreaterThan(0)
    }
  })

  it("says on its price cards only what the guide says", () => {
    const haystack = proseOf([race, circuit]).toLowerCase()
    for (const card of template.priceCards) {
      const lines = [
        card.summary ?? "",
        ...card.includes.map(item => item.text),
        card.foot ?? ""
      ]
      for (const line of lines) {
        for (const sentence of line.split(/(?<=[.!?])\s+/)) {
          const words = sentence.trim().replace(/[.!?]+$/, "").trim()
          if (words.length < 20) continue
          expect(haystack, `${card.title}: ${sentence}`).toContain(words.toLowerCase())
        }
      }
    }
  })

  it("lists the views the copy names and places no stand it cannot vouch for", () => {
    if (expected.views === null) {
      expect(template.seating).toBeNull()
      return
    }
    const seating = template.seating!
    expect(seating.pick).toBe("view")
    expect(seating.stands).toEqual([])
    expect(seating.zones).toHaveLength(expected.views)
    expect(new Set(seating.zones.map(zone => zone.id)).size).toBe(expected.views)
    const whereToSit = raceSectionText(venue, "whereToSit").toLowerCase()
    for (const zone of seating.zones) {
      expect(whereToSit, zone.label).toContain(zone.label.toLowerCase())
      expect(whereToSit, zone.note ?? "").toContain((zone.note ?? "").toLowerCase())
    }
  })

  it("carries every airport and place to stay from the guide", () => {
    expect(template.mapKey).toEqual([])
    const gettingThere = stringsOf(circuit.gettingThere).join("\n")
    for (const airport of template.airports) {
      expect(gettingThere, airport.code).toContain(`(${airport.code})`)
      if (airport.distanceKm === null) continue
      const figures = [`${airport.distanceKm} km`, `${airport.distanceKm.toFixed(1)} km`]
      expect(
        figures.some(figure => gettingThere.includes(figure)),
        airport.code
      ).toBe(true)
    }
    const whereToStay = stringsOf(circuit.whereToStay).join("\n")
    for (const area of template.stayAreas) {
      expect(whereToStay.toLowerCase(), area.name).toContain(area.name.toLowerCase())
      if (area.distanceKm === null) continue
      const figures = [`${area.distanceKm} km`, `${area.distanceKm.toFixed(1)} km`]
      expect(figures.some(figure => whereToStay.includes(figure)), area.name).toBe(true)
    }
  })

  it("loses no travel fact between the guide and the race page cards", () => {
    const cardItems = template.travelModes.flatMap(mode => mode.items)
    const items = [
      ...listItemsOf(venue, "gettingThere"),
      ...listItemsOf(venue, "gettingAround")
    ]
    for (const item of items) {
      const lead = typeof item === "string" || Array.isArray(item) ? null : item.lead
      if (lead && expected.coveredElsewhere.includes(lead)) continue
      expect(cardItems, String(lead ?? item)).toContain(item)
    }
    for (const mode of template.travelModes) {
      expect(mode.id).toMatch(/^[a-z0-9-]+$/)
      expect(mode.items.length, mode.title).toBeGreaterThan(0)
    }
    for (const note of template.travelNotes) {
      expect(
        typeof note !== "string" && !Array.isArray(note) ? note.text : note
      ).not.toBe("")
    }
  })

  it("wires no photograph or map, so the page holds their places", () => {
    expect(venue.photos).toEqual([])
    expect(JSON.stringify(template)).not.toMatch(
      /commons\.wikimedia|upload\.wikimedia|\.webp|\.svg|"src"/
    )
  })
})
