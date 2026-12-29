import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { circuitTypeForSlug } from "@/data/indycar-circuit-types"
import { FORBIDDEN_PUBLIC_COPY } from "@/lib/public-content-hygiene"
import {
  FIXTURE_SLUG,
  FIXTURE_VENUE
} from "@/components/indycar/indycar-venue.test-data"
import {
  INDYCAR_VENUES,
  circuitSlugFromHubPath,
  getBuiltIndyCarVenue,
  getBuiltIndyCarVenueForRace,
  getIndyCarVenue
} from "./index"
import { priceRange } from "./template-data"
import * as BARCELONA from "./circuit-de-barcelona-catalunya"
import * as IMS from "./indianapolis-motor-speedway"
import * as KANSAS from "./kansas-speedway"
import * as MILWAUKEE from "./milwaukee-mile"
import * as PORTLAND from "./portland-international-raceway"
import * as LAGUNA_SECA from "./weathertech-raceway-laguna-seca"
import * as GATEWAY from "./world-wide-technology-raceway-gateway"
import type { IndyCarBlock, IndyCarContentSection, IndyCarVenue } from "./types"

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/
const HTTPS = /^https:\/\//
const CHECKED_ON = "2026-12-07"
/** IndyCar's schedule page, read for the 2027 race starts. */
const INDYCAR_SCHEDULE = "https://www.indycar.com/Schedule"
const SCHEDULE_CHECKED_ON = "2026-12-21"
const IMS_SLUG = "indianapolis-motor-speedway"
const BARCELONA_SLUG = "circuit-de-barcelona-catalunya"
/** Batch A: St. Petersburg, Phoenix, Arlington, Barber and Long Beach. */
const BATCH_A_SLUGS = [
  "streets-of-st-petersburg",
  "phoenix-raceway",
  "streets-of-arlington",
  "barber-motorsports-park",
  "streets-of-long-beach"
]
const KANSAS_SLUG = "kansas-speedway"
const GATEWAY_SLUG = "world-wide-technology-raceway-gateway"
const PORTLAND_SLUG = "portland-international-raceway"
const MILWAUKEE_SLUG = "milwaukee-mile"
const LAGUNA_SECA_SLUG = "weathertech-raceway-laguna-seca"
/** Batch C: Kansas, Gateway, Portland, Milwaukee and Laguna Seca. */
const BATCH_C_SLUGS = [
  KANSAS_SLUG,
  GATEWAY_SLUG,
  PORTLAND_SLUG,
  MILWAUKEE_SLUG,
  LAGUNA_SECA_SLUG
]
const BATCH_C_FILES = [
  "kansas-speedway.ts",
  "world-wide-technology-raceway-gateway.ts",
  "portland-international-raceway.ts",
  "milwaukee-mile.ts",
  "weathertech-raceway-laguna-seca.ts"
]
/** Every built venue, in the registry's calendar order. */
const BUILT_SLUGS = [
  ...BATCH_A_SLUGS,
  KANSAS_SLUG,
  "indianapolis-motor-speedway-road-course",
  IMS_SLUG,
  "streets-of-detroit",
  GATEWAY_SLUG,
  "road-america",
  "mid-ohio-sports-car-course",
  BARCELONA_SLUG,
  PORTLAND_SLUG,
  "streets-of-markham",
  MILWAUKEE_SLUG,
  LAGUNA_SECA_SLUG
]
const RACE_PAGE_SECTIONS = [
  "summary",
  "schedule",
  "tickets",
  "where-to-sit",
  "what-to-bring",
  "race-day-tips",
  "last-race"
]
const CIRCUIT_SECTIONS = [
  "track-facts",
  "getting-there",
  "getting-around",
  "where-to-stay",
  "where-to-sit"
]

const EXTRA_INTERNAL_WORDS: ReadonlyArray<RegExp> = [
  /\bStudio\b/i,
  /\bT3\b/,
  /\baudit/i,
  /\bagents?\b/i,
  /\bScout\b/,
  /\bGrawk\b/,
  /\bGrok\b/,
  /\bWriter\b/,
  /\/workspace/,
  /\bearmarked\b/i
]

const WIRED_2027_SLUGS = [
  "streets-of-st-petersburg",
  "phoenix-raceway",
  "streets-of-arlington",
  "barber-motorsports-park",
  "streets-of-long-beach",
  "kansas-speedway",
  "indianapolis-motor-speedway-road-course",
  IMS_SLUG,
  "streets-of-detroit",
  "world-wide-technology-raceway-gateway",
  "road-america",
  "mid-ohio-sports-car-course",
  BARCELONA_SLUG,
  "portland-international-raceway",
  "streets-of-markham",
  "milwaukee-mile",
  "weathertech-raceway-laguna-seca"
]

function blocksOf(venue: IndyCarVenue): IndyCarBlock[] {
  const sections = venue.racePage
    ? [
        venue.racePage.summary,
        venue.racePage.schedule,
        venue.racePage.tickets,
        venue.racePage.whereToSit,
        venue.racePage.whatToBring,
        venue.racePage.raceDayTips,
        venue.racePage.lastRace,
        ...(venue.circuitGuide
          ? [
              venue.circuitGuide.trackFacts,
              venue.circuitGuide.gettingThere,
              venue.circuitGuide.gettingAround,
              venue.circuitGuide.whereToStay,
              venue.circuitGuide.whereToSit
            ]
          : [])
      ]
    : []
  return sections.flatMap(section => section.blocks)
}

function textRuns(value: unknown): string {
  if (typeof value === "string") return value
  if (Array.isArray(value)) return value.map(textRuns).join("")
  if (value && typeof value === "object" && "text" in value) {
    return textRuns((value as { text: unknown }).text)
  }
  return ""
}

/** A section's prose lines, with each led item's lead kept with its text. */
function sectionLines(section: IndyCarContentSection): string[] {
  const lines: string[] = []
  for (const block of section.blocks) {
    if ("paragraphs" in block) {
      for (const paragraph of block.paragraphs) {
        if (typeof paragraph === "string" || Array.isArray(paragraph)) {
          lines.push(textRuns(paragraph))
        } else {
          lines.push(`${paragraph.lead} ${textRuns(paragraph.text)}`)
        }
      }
    } else if ("list" in block) {
      for (const item of block.list.items) {
        if (typeof item === "string" || Array.isArray(item)) {
          lines.push(textRuns(item))
        } else {
          lines.push(`${item.lead} ${textRuns(item.text)}`)
        }
      }
    } else if ("table" in block) {
      for (const row of block.table.rows) lines.push(row.join(" | "))
    }
  }
  return lines
}

function airportCodesIn(text: string): string[] {
  return [...text.matchAll(/\(([A-Z]{3})\)/g)].map(match => match[1])
}

function saysAirportRoadDistancePending(line: string): boolean {
  if (!/\bnot listed yet\b/i.test(line)) return false
  if (
    /\b(?:road\s+distance|distance\s+by\s+road|distance\s+from\s+the\s+airport|airport\s+distance)\b/i.test(
      line
    )
  ) {
    return true
  }
  return /\bairport\b/i.test(line) && /\bdistance\b/i.test(line)
}

interface AirportIdentity {
  name: string
  code?: string | null
}

function airportKeys(airport: AirportIdentity): string[] {
  const keys = [airport.name.trim().toLowerCase()]
  if (airport.code) keys.push(airport.code.toUpperCase())
  for (const code of airportCodesIn(airport.name)) keys.push(code)
  return keys
}

function airportKeysInLine(
  line: string,
  airports: readonly AirportIdentity[]
): Set<string> {
  const keys = new Set(airportCodesIn(line))
  const lower = line.toLowerCase()
  for (const airport of airports) {
    const name = airport.name.trim().toLowerCase()
    if (lower.includes(name)) keys.add(name)
    if (airport.code && new RegExp(`\\b${airport.code}\\b`).test(line)) {
      keys.add(airport.code.toUpperCase())
    }
  }
  return keys
}

function airportKeysWithDistance(venue: IndyCarVenue): Set<string> {
  const keys = new Set<string>()
  const airports = venue.template?.airports ?? []
  for (const airport of airports) {
    if (airport.distanceKm != null) {
      for (const key of airportKeys(airport)) keys.add(key)
    }
  }
  const addFigure = (text: string) => {
    if (!/\d+(?:\.\d+)?\s?km\b/i.test(text)) return
    for (const code of airportCodesIn(text)) keys.add(code)
    const lower = text.toLowerCase()
    for (const airport of airports) {
      if (lower.includes(airport.name.trim().toLowerCase())) {
        for (const key of airportKeys(airport)) keys.add(key)
      }
    }
  }
  for (const guide of [venue.racePage, venue.circuitGuide]) {
    if (!guide) continue
    for (const row of guide.atAGlance.rows) {
      if (/airport/i.test(row.label)) addFigure(textRuns(row.text))
    }
    for (const item of guide.faq) {
      if (/airport|far/i.test(item.question)) addFigure(textRuns(item.answer))
    }
  }
  return keys
}

/** Problems with one built entry. An empty list means it is well formed. */
function builtProblems(venue: IndyCarVenue): string[] {
  const problems: string[] = []
  const fail = (message: string) => problems.push(`${venue.slug}: ${message}`)
  if (venue.status !== "built") return problems

  if (!venue.racePage && !venue.circuitGuide) fail("no guide")
  for (const guide of [venue.racePage, venue.circuitGuide]) {
    if (!guide) continue
    if (guide.sources.items.length === 0) fail("no sources")
    for (const item of guide.sources.items) {
      for (const segment of item.text) {
        if (typeof segment === "string") continue
        if (!ISO_DAY.test(segment.checkedOn)) {
          fail(`source ${segment.url} checkedOn`)
        }
        if (!HTTPS.test(segment.url)) fail(`source url ${segment.url}`)
      }
    }
    for (const row of guide.atAGlance.rows) {
      if (row.sourceUrl != null && !HTTPS.test(row.sourceUrl)) {
        fail(`atAGlance.${row.label} sourceUrl`)
      }
    }
    if (guide.faq.length === 0) fail("no FAQ")
  }
  const race = venue.racePage
  if (race) {
    const keys = [
      race.summary,
      race.schedule,
      race.tickets,
      race.whereToSit,
      race.whatToBring,
      race.raceDayTips,
      race.lastRace
    ].map(section => section.key)
    if (keys.join() !== RACE_PAGE_SECTIONS.join()) fail(`race sections ${keys}`)
    for (const tip of blocksOf(venue).flatMap(block =>
      "tips" in block ? block.tips : []
    )) {
      if (!HTTPS.test(tip.sourceUrl ?? "")) fail(`fanTip ${tip.text}`)
    }
  }
  const circuit = venue.circuitGuide
  if (circuit) {
    const keys = [
      circuit.trackFacts,
      circuit.gettingThere,
      circuit.gettingAround,
      circuit.whereToStay,
      circuit.whereToSit
    ].map(section => section.key)
    if (keys.join() !== CIRCUIT_SECTIONS.join()) {
      fail(`circuit sections ${keys}`)
    }
  }
  for (const day of blocksOf(venue).flatMap(block =>
    "days" in block ? block.days : []
  )) {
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

  it("keeps every venue but the built guides pending, with no facts", () => {
    const built = INDYCAR_VENUES.filter(venue => venue.status === "built")
    expect(built.map(v => v.slug)).toEqual(BUILT_SLUGS)
    for (const venue of INDYCAR_VENUES) {
      expect(venue.name.length, venue.slug).toBeGreaterThan(0)
      if (venue.status === "built") continue
      expect(Object.keys(venue).sort(), venue.slug).toEqual([
        "name",
        "slug",
        "status"
      ])
    }
  })

  it("gives each built venue a race page and a circuit guide with every section", () => {
    for (const slug of BUILT_SLUGS) {
      const venue = getBuiltIndyCarVenue(slug)!
      const { racePage, circuitGuide } = venue
      expect(venue.eventName, slug).toBeTruthy()
      expect(venue.photos, slug).toEqual([])
      expect(racePage?.faq.length, slug).toBeGreaterThanOrEqual(5)
      expect(racePage?.fansSay.intro, slug).toBeTruthy()
      for (const key of [
        "summary",
        "schedule",
        "tickets",
        "whereToSit",
        "whatToBring",
        "raceDayTips",
        "lastRace"
      ] as const) {
        expect(racePage![key].title, `${slug} ${key}`).toBeTruthy()
        expect(racePage![key].blocks.length, `${slug} ${key}`).toBeGreaterThan(
          0
        )
      }
      for (const key of [
        "trackFacts",
        "gettingThere",
        "gettingAround",
        "whereToStay",
        "whereToSit"
      ] as const) {
        expect(circuitGuide![key].title, `${slug} ${key}`).toBeTruthy()
        expect(
          circuitGuide![key].blocks.length,
          `${slug} ${key}`
        ).toBeGreaterThan(0)
      }
      expect(circuitGuide!.faq.length, slug).toBeGreaterThanOrEqual(4)
    }
  })

  it("holds every built entry to the sourcing rules", () => {
    for (const venue of INDYCAR_VENUES) {
      expect(builtProblems(venue), venue.slug).toEqual([])
    }
  })

  it("checks every source page and tip on December 7, 2026, and the race-start schedule on December 21", () => {
    for (const slug of BUILT_SLUGS) {
      const venue = getBuiltIndyCarVenue(slug)!
      for (const guide of [venue.racePage!, venue.circuitGuide!]) {
        expect(guide.sources.intro).toMatch(
          /^Official pages, checked December 7, 2026\./
        )
        for (const item of guide.sources.items) {
          for (const segment of item.text) {
            if (typeof segment !== "string") {
              expect(segment.checkedOn, segment.url).toBe(
                segment.url === INDYCAR_SCHEDULE
                  ? SCHEDULE_CHECKED_ON
                  : CHECKED_ON
              )
            }
          }
        }
      }
    }
  })
})

describe("Indianapolis 500 guide", () => {
  const venue = getBuiltIndyCarVenue(IMS_SLUG)!
  const race = venue.racePage!
  const circuit = venue.circuitGuide!
  const text = JSON.stringify(venue)
  const find = (kind: string) => blocksOf(venue).filter(block => kind in block)

  it("names the open lines once, in exported constants that the guide uses", () => {
    expect(race.title).toBe(IMS.INDY500_2027_DISPLAY_TITLE)
    expect(venue.eventName).toBe(IMS.INDY500_2027_DISPLAY_TITLE)
    const ticketRows = find("table")
      .flatMap(block => ("table" in block ? block.table.rows : []))
      .map(row => row.join(" | "))
    expect(ticketRows).toContain(IMS.IMS_SILVER_BADGE_TEXT)
    expect(IMS.IMS_SILVER_BADGE_TEXT.split(" | ")).toHaveLength(3)
    const listItems = find("list").flatMap(block =>
      "list" in block ? block.list.items : []
    )
    expect(listItems).toContain(IMS.IMS_SHUTTLE_PASS_TEXT)
    expect(text).toContain(IMS.IMS_COOLER_SIZE_TEXT)
    expect(
      race.faq.find(item => item.question === "Can I bring a cooler?")?.answer
    ).toBe(
      `Yes, up to ${IMS.IMS_COOLER_SIZE_TEXT}. No glass. Coolers aren't allowed in the Carb Day concert pit.`
    )
    expect(race.fansSay).toMatchObject(IMS.IMS_FAN_BLOCK_TEXT)
    expect(race.fansSay.cards).toHaveLength(7)
    expect(circuit.fansSay).toMatchObject(IMS.IMS_ROAD_COURSE_FAN_BLOCK_TEXT)
  })

  it("shows the Open Test line only while the flag is on", () => {
    const days = find("days").flatMap(block =>
      "days" in block ? block.days : []
    )
    const openTest = days.find(day =>
      day.items.some(item => item.text === IMS.IMS_OPEN_TEST_TEXT)
    )
    expect(Boolean(openTest)).toBe(IMS.SHOW_IMS_OPEN_TEST_ON_RACE_PAGE)
    expect(days.map(day => day.date)).toEqual(
      [...days.map(day => day.date)].sort()
    )
  })

  it("describes the grandstands by price window and seat facts, never by view", () => {
    const stands = find("stands").flatMap(block =>
      "stands" in block ? block.stands : []
    )
    expect(stands).toHaveLength(13)
    expect(stands.map(stand => stand.prices.map(price => price.label))).toEqual(
      stands.map(() => ["Oct 28–Jan 3", "Jan 4–Feb 28", "Mar 1–May 30"])
    )
    expect(stands.map(stand => stand.name)).toContain("South Vista")
    expect(text).not.toMatch(/View: |Sun: |best view|great view/i)
    const labels = race.atAGlance.rows.map(row => row.label)
    expect(labels).toContain("Official name")
    expect(circuit.atAGlance.rows.map(row => row.label)).toContain(
      "Official names"
    )
  })

  it("points race-day tips only at the speedway's own pages, dated", () => {
    const tips = find("tips").flatMap(block =>
      "tips" in block ? block.tips : []
    )
    expect(tips).toHaveLength(7)
    for (const tip of tips) {
      expect(tip.sourceUrl).toMatch(
        /^https:\/\/www\.indianapolismotorspeedway\.com\//
      )
      expect(tip.dated).toBe(CHECKED_ON)
    }
  })
})

describe("Barcelona guide", () => {
  const venue = getBuiltIndyCarVenue(BARCELONA_SLUG)!
  const race = venue.racePage!
  const circuit = venue.circuitGuide!
  const text = JSON.stringify(venue)

  it("sells the three official zones and no stand-level prices", () => {
    expect(race.title).toBe(BARCELONA.BARCELONA_2027_DISPLAY_TITLE)
    const tables = blocksOf(venue).flatMap(block =>
      "table" in block ? [block.table] : []
    )
    expect(tables).toHaveLength(1)
    expect(tables[0].rows.map(row => `${row[0]}: ${row[1]}`)).toEqual([
      "El Mirador: €95",
      "La Recta Principal: €115",
      "L'Estadi: €145"
    ])
    expect(blocksOf(venue).some(block => "stands" in block)).toBe(false)
    expect(text).not.toMatch(
      /€125|€165|Tribuna Principal|Pelouse|Motorsport\.com/
    )
    expect(text).not.toMatch(/\b\d:\d{2}\.\d{3}\b/)
    const paddock = blocksOf(venue)
      .flatMap(block => ("list" in block ? block.list.items : []))
      .find(item => item === BARCELONA.BARCELONA_PADDOCK_PASS_TEXT)
    expect(paddock).toBe(
      "From €95. Launch offer of up to 25% off, with limited availability."
    )
  })

  it("uses the one distance line wherever it says how far the circuit is", () => {
    const distance = BARCELONA.BARCELONA_CITY_DISTANCE_TEXT
    expect(distance).toMatch(/^About \d+–\d+ miles \(\d+–\d+ km\)$/)
    const raceRows = race.atAGlance.rows.filter(
      row => row.label === "Distance from Barcelona"
    )
    const circuitRows = circuit.atAGlance.rows.filter(
      row => row.label === "Distance from Barcelona"
    )
    expect(raceRows).toEqual([
      { label: "Distance from Barcelona", text: distance, wide: true }
    ])
    expect(circuitRows[0].text).toBe(distance)
    expect(
      race.faq.find(
        item => item.question === "How far is the circuit from Barcelona?"
      )?.answer
    ).toBe(`${distance}. See Getting there below.`)
    expect(
      circuit.faq.find(
        item => item.question === "How far is the circuit from Barcelona?"
      )?.answer
    ).toBe(`${distance}.`)
    const intro = circuit.gettingThere.blocks[0]
    expect("paragraphs" in intro && intro.paragraphs[0]).toBe(
      `The circuit is ${distance.charAt(0).toLowerCase()}${distance.slice(1)} from Barcelona. IndyCar's site says 25 km. The circuit's official access page says 32 km. A map route from the city centre is 27.7 km, about 28 minutes by car in free-flowing traffic.`
    )
  })

  it("shows its fan reports as cards, from F1 and MotoGP weekends", () => {
    expect(race.fansSay.cards).toHaveLength(5)
    expect(race.fansSay.footer).toContain("from F1 and MotoGP weekends")
    expect(circuit.fansSay ?? null).toBeNull()
  })
})

describe("Batch C venue guides", () => {
  const batchC = BATCH_C_SLUGS.map(slug => getBuiltIndyCarVenue(slug)!)
  const tilesOf = (venue: IndyCarVenue) => venue.template?.tiles ?? []
  /** Every source link of a venue, with the words it is shown under. */
  const linksOf = (venue: IndyCarVenue) =>
    [venue.racePage!, venue.circuitGuide!].flatMap(guide =>
      guide.sources.items.flatMap(item =>
        item.text.flatMap(segment =>
          typeof segment === "string" ? [] : [segment]
        )
      )
    )
  const tablesOf = (venue: IndyCarVenue) =>
    blocksOf(venue).flatMap(block => ("table" in block ? [block.table] : []))

  it("builds the five venues on the IndyCar templates, in US dollars, with no photos or zone map yet", () => {
    for (const venue of batchC) {
      const slug = venue.slug
      const template = venue.template!
      expect(venue.status, slug).toBe("built")
      expect(template.race.currency, slug).toBe("USD")
      expect(template.race.laps, slug).toBeNull()
      expect(template.race.distanceKm, slug).toBeNull()
      expect(template.race.startTime, slug).toMatchObject({ provisional: true })
      expect(template.race.scheduleProvisional, slug).toBe(true)
      expect(template.race.lowestPrice.currency, slug).toBe("USD")
      expect(template.seating, slug).toBeNull()
      expect(venue.photos, slug).toEqual([])
      expect(venue.racePage!.title, slug).toBe(venue.eventName)
      expect(template.tiles.length, slug).toBe(8)
      expect(
        template.tiles.map(tile => tile.label),
        slug
      ).not.toContain("Not listed yet")
      // Fan reports are shown as cards, with a footer naming their sources.
      expect(venue.racePage!.fansSay.cards.length, slug).toBeGreaterThan(0)
      expect(venue.racePage!.fansSay.footer, slug).toContain(
        "Based on reports from"
      )
      expect(venue.circuitGuide!.fansSay ?? null, slug).toBeNull()
      expect(venue.racePage!.sources.items.length, slug).toBeGreaterThan(0)
      expect(venue.circuitGuide!.sources.items.length, slug).toBeGreaterThan(0)
    }
  })

  it("gives the ovals and the road courses their circuit type", () => {
    expect(BATCH_C_SLUGS.map(slug => circuitTypeForSlug(slug))).toEqual([
      "oval",
      "oval",
      "road",
      "oval",
      "road"
    ])
  })

  it("titles each race once, in one display title per venue and without a series prefix", () => {
    const titles: Array<[IndyCarVenue, string]> = [
      [batchC[0], KANSAS.KANSAS_2027_DISPLAY_TITLE],
      [batchC[1], GATEWAY.GATEWAY_2027_DISPLAY_TITLE],
      [batchC[2], PORTLAND.PORTLAND_2027_DISPLAY_TITLE],
      [batchC[3], MILWAUKEE.MILWAUKEE_2027_DISPLAY_TITLE],
      [batchC[4], LAGUNA_SECA.LAGUNA_SECA_2027_DISPLAY_TITLE]
    ]
    expect(titles.map(([, title]) => title)).toEqual([
      "IndyCar at Kansas 2027",
      "IndyCar at Gateway 2027",
      "IndyCar at Portland 2027",
      "IndyCar at Milwaukee 2027",
      "IndyCar Grand Prix of Monterey 2027"
    ])
    for (const [venue, title] of titles) {
      expect(venue.racePage!.title, venue.slug).toBe(title)
      expect(venue.eventName, venue.slug).toBe(title)
      expect(title).not.toMatch(/NTT|IndyCar Series|INDYCAR Series/)
    }
  })

  it("leaves Gateway without an official name: one race on June 13, 2027, events from June 12", () => {
    const venue = batchC[1]
    const race = venue.racePage!
    expect(race.atAGlance.rows.some(row => row.label === "Official name")).toBe(
      false
    )
    expect(GATEWAY.GATEWAY_OFFICIAL_NAME_TEXT).toBe("Title to be announced")
    expect(tilesOf(venue).find(tile => tile.label === "Official name")).toEqual(
      {
        icon: "flag",
        label: "Official name",
        value: "Title to be announced",
        state: "pending"
      }
    )
    const shown = JSON.stringify([
      race.title,
      race.statusText,
      race.summary,
      race.atAGlance,
      race.schedule,
      race.tickets,
      race.whereToSit,
      race.faq,
      venue.template!.heroDateText,
      venue.template!.tiles,
      venue.template!.priceCards
    ])
    expect(shown).not.toMatch(/Bommarito/)
    expect(shown).not.toMatch(/Title to be announced.*Bommarito/)
    expect(venue.raceDays).toEqual(["2027-06-13"])
    expect(venue.weekend).toEqual({ start: "2027-06-12", end: "2027-06-13" })
    expect(race.atAGlance.rows.find(row => row.label === "Race")?.text).toBe(
      "IndyCar at Gateway. A single race."
    )
    expect(
      race.atAGlance.rows.find(row => row.label === "Race weekend")?.text
    ).toBe("Events from June 12, 2027")
    const text = JSON.stringify(venue)
    expect(text).toContain("Tickets from US$45 (current listing).")
    expect(text).toContain("Parking or camping from US$79 (current listing).")
    expect(text).toContain("from US$45 (current listing)")
    expect(text).toMatch(/parking or camping from US\$79 \(current listing\)/i)
    expect(venue.template!.race.lowestPrice).toEqual({
      amount: 45,
      currency: "USD",
      blankReason: null
    })
  })

  it("sends Kansas parking and rideshare to the directions page and keeps its gaps pending", () => {
    const venue = batchC[0]
    const race = venue.racePage!
    const text = JSON.stringify(venue)
    const parking =
      "https://www.kansasspeedway.com/accordions/parking-directions-rideshare/"
    expect(text).toContain(parking)
    expect(text).not.toContain("/fanguide/")
    expect(text).not.toContain("kansasspeedway.com/parking/")
    expect(race.atAGlance.rows.some(row => row.label === "Official name")).toBe(
      false
    )
    expect(venue.raceDays).toEqual(["2027-05-08"])
    expect(venue.weekend).toEqual({ start: "2027-05-07", end: "2027-05-09" })
    expect(venue.template!.race.lowestPrice).toEqual({
      amount: null,
      currency: "USD",
      blankReason: "checkout_only"
    })
    const pending = tilesOf(venue)
      .filter(tile => (tile.value ? tile.state : "pending") === "pending")
      .map(tile => tile.label)
    expect(pending).toEqual(["Distance", "Tickets"])
    expect(
      tilesOf(venue)
        .filter(tile => tile.icon === "ticket")
        .map(tile => `${tile.label}: ${tile.value} ${tile.meta ?? ""}`)
    ).toEqual(["Tickets: Grandstand prices: Not listed yet "])
    expect(race.fansSay.intro).toContain(
      "these tips are from fans at NASCAR weekends at Kansas"
    )
    expect(priceRange(KANSAS.KANSAS_FANWALK_TEXT).low).toBe(15)
    expect(priceRange(KANSAS.KANSAS_PREMIUM_PARKING_TEXT).low).toBe(35)
  })

  it("quotes one airport road distance across Kansas key facts, getting there, FAQ and airport card", () => {
    const venue = getBuiltIndyCarVenue(KANSAS_SLUG)!
    const circuit = venue.circuitGuide!
    const distance = "about 23 miles (37.4 km)"
    expect(
      circuit.atAGlance.rows.find(row => row.label === "Nearest airport")?.text
    ).toBe(`Kansas City International Airport (MCI), ${distance}`)
    const airportLine = sectionLines(circuit.gettingThere).find(line =>
      line.includes("road distance from the airport to the speedway")
    )
    expect(airportLine).toContain(distance)
    expect(airportLine).not.toContain("Not listed yet")
    expect(
      circuit.faq.find(
        item => item.question === "How far is the circuit from the airport?"
      )?.answer
    ).toBe("About 23 miles (37.4 km), about 32 minutes by road.")
    expect(
      venue.template!.airports.find(airport => airport.code === "MCI")
        ?.distanceKm
    ).toBe(37.4)
  })

  it("names Portland's race in one constant and keeps its 2026 prices labelled 2026", () => {
    const venue = batchC[2]
    const race = venue.racePage!
    expect(PORTLAND.PORTLAND_OFFICIAL_NAME).toBe(
      "OnlyBulls Grand Prix of Portland"
    )
    expect(
      race.atAGlance.rows.find(row => row.label === "Official name")?.text
    ).toBe(
      "OnlyBulls Grand Prix of Portland (the title on the organiser's site; IndyCar's 2027 page shows the venue name)"
    )
    expect(venue.raceDays).toEqual(["2027-08-01"])
    expect(venue.weekend).toEqual({ start: "2027-07-30", end: "2027-08-01" })
    expect(venue.template!.race.lowestPrice).toEqual({
      amount: null,
      currency: "USD",
      blankReason: "not_on_sale"
    })
    expect(venue.template!.priceCards.map(card => card.price)).toEqual([null])
    const tickets = race.tickets.blocks
    expect(JSON.stringify(tickets[0])).toContain("2027 tickets aren't on sale")
    expect(JSON.stringify(tickets[1])).toContain(
      "2026 prices, for reference only."
    )
    const prices = tablesOf(venue).find(
      table => table.columns?.[0] === "Ticket (2026)"
    )!
    expect(prices.columns).toEqual(["Ticket (2026)", "Price"])
    expect(prices.rows.map(row => row.join(" | "))).toEqual([
      "3-day Gold: Grandstand K, Paddock Pass included | US$165",
      "3-day Silver: Grandstands C2, C3 and C4 | US$130",
      "3-day Bronze: Grandstands G, H and J | US$90",
      "3-day general admission | US$85",
      "Single-day general admission | From US$25",
      "Single-day grandstand | From US$70",
      "Pit Pass | US$150",
      "Paddock Pass | US$75",
      "RV Club | US$1,300 or US$1,100"
    ])
    expect(
      tilesOf(venue)
        .filter(tile => tile.state === "pending")
        .map(tile => tile.label)
    ).toEqual(["Distance", "Tickets"])
  })

  it("covers both Milwaukee races on one page, with the 2026 price lines in one constant", () => {
    const venue = batchC[3]
    const race = venue.racePage!
    const text = JSON.stringify(venue)
    expect(race.title).toBe("IndyCar at Milwaukee 2027")
    expect(venue.raceDays).toEqual(["2027-08-28", "2027-08-29"])
    expect(venue.weekend).toEqual({ start: "2027-08-27", end: "2027-08-29" })
    expect(MILWAUKEE.MILWAUKEE_OFFICIAL_NAME).toBe("Snap-on INDYCAR Weekend")
    expect(
      race.atAGlance.rows.find(row => row.label === "Official name")?.text
    ).toBe("Snap-on INDYCAR Weekend (the organiser's name for the weekend)")
    expect(Object.values(MILWAUKEE.MILWAUKEE_2026_PRICE_LINES)).toEqual([
      "Friday | From US$10",
      "Saturday general admission | Not listed yet",
      "Sunday general admission | Not listed yet",
      "Weekend pass | Not listed yet",
      "Order fee | US$5 (current listing on the organiser's ticket store)",
      "Garage pass, Friday (2026) | US$25",
      "Garage pass, Saturday or Sunday (2026) | US$40",
      "Garage pass, weekend (2026) | US$75"
    ])
    const table = tablesOf(venue).find(
      item => item.columns?.[0] === "Ticket (2026)"
    )!
    expect(table.rows).toEqual(
      Object.values(MILWAUKEE.MILWAUKEE_2026_PRICE_LINES).map(line =>
        line.split(" | ")
      )
    )
    const tiles = Object.fromEntries(
      tilesOf(venue).map(tile => [tile.label, tile])
    )
    for (const label of [
      "Saturday general admission",
      "Sunday general admission",
      "Weekend pass"
    ]) {
      expect(tiles[label], label).toMatchObject({
        value: "Not listed yet",
        state: "pending"
      })
    }
    expect(tiles["Friday (2026 price)"]).toMatchObject({ value: "From US$10" })
    expect(tiles["Friday (2026 price)"].meta).toContain("Visit Milwaukee")
    expect(tiles["Garage pass (2026 prices)"].value).toBe(
      "US$25 Friday, US$40 Saturday or Sunday, US$75 weekend"
    )
    // Every price tile and card says which year the price is from.
    for (const tile of tilesOf(venue).filter(tile =>
      /US\$/.test(tile.value ?? "")
    )) {
      expect(`${tile.label} ${tile.meta ?? ""}`, tile.label).toMatch(/2026/)
    }
    for (const card of venue.template!.priceCards) {
      expect(card.title, card.title).toMatch(/2026|2027/)
      if (card.price !== null)
        expect(`${card.title} ${card.unit ?? ""}`).toMatch(/2026/)
    }
    expect(tiles["Race days"].value).toBe(
      "Saturday, August 28 and Sunday, August 29, 2027"
    )
    expect(venue.template!.race.lowestPrice).toEqual({
      amount: null,
      currency: "USD",
      blankReason: "not_on_sale"
    })
    // The official park link never carries a trailing slash.
    const landing = [
      ...new Set(
        [
          ...text.matchAll(
            /https:\/\/wistatefair\.com\/wsfp\/indycar-landing-page[^"]*/g
          )
        ].map(match => match[0])
      )
    ]
    expect(landing).toEqual([
      "https://wistatefair.com/wsfp/indycar-landing-page"
    ])
  })

  it("maps the Laguna Seca adult prices as the ticket shop lists them", () => {
    const venue = batchC[4]
    expect(venue.raceDays).toEqual(["2027-09-05"])
    expect(venue.weekend).toEqual({ start: "2027-09-03", end: "2027-09-05" })
    const price = (line: string) => priceRange(line.split(" | ")[1]).low
    expect(
      Object.fromEntries(
        Object.entries(LAGUNA_SECA.LAGUNA_SECA_PASS_PRICES).map(
          ([key, line]) => [key, price(line)]
        )
      )
    ).toEqual({ threeDay: 180, friday: 40, saturday: 95, sunday: 110 })
    expect(
      Object.fromEntries(
        venue.template!.priceCards.map(card => [card.title, card.price])
      )
    ).toEqual({
      "3-day Grounds and Paddock Pass": 180,
      Friday: 40,
      Saturday: 95,
      Sunday: 110,
      "Preferred Parking": 110
    })
    expect(venue.template!.race.lowestPrice).toEqual({
      amount: 40,
      currency: "USD",
      blankReason: null
    })
    const text = JSON.stringify(venue)
    expect(text).toContain(
      "Colton Herta in 2019 and 2021, Alex Palou in 2022, 2024 and 2025, Scott Dixon in 2023 and Scott McLaughlin in 2026. The list shows no 2020 race."
    )
    expect(tablesOf(venue)[0].rows.map(row => row.join(" | "))).toEqual(
      Object.values(LAGUNA_SECA.LAGUNA_SECA_PASS_PRICES)
    )
  })

  it("carries no Truck series sponsor name, no redirect link and no 2026 page shown as 2027", () => {
    for (const venue of batchC) {
      const slug = venue.slug
      const text = JSON.stringify(venue)
      expect(text, slug).not.toMatch(/Craftsman/i)
      expect(text, slug).not.toMatch(/\/go\/|\/api\/redirect\//)
      for (const { text: label, url } of linksOf(venue)) {
        if (/2026/.test(url)) expect(label, `${slug}: ${url}`).toMatch(/2026/)
      }
      const rows = [
        ...venue.racePage!.atAGlance.rows,
        ...venue.circuitGuide!.atAGlance.rows
      ]
      for (const row of rows) {
        if (
          row.sourceUrl &&
          /^(IndyCar race day|Race day|Race weekend|Race 1|Race 2|Race in 2027)$/.test(
            row.label
          )
        ) {
          expect(row.sourceUrl, `${slug}: ${row.label}`).not.toMatch(
            /Schedule\/2026|-2026-/
          )
        }
      }
    }
  })

  it("writes clock times and dates the US way", () => {
    // A 24-hour clock time such as "09:00" or "17:30"; lap times are not one.
    const CLOCK_24H =
      /(?<![\d:.\/])\b(?:[01]\d|2[0-3]):[0-5]\d(?!\d|[.:]\d)(?!\s?(?:AM|PM|a\.m\.|p\.m\.))/
    // A clock time without AM or PM, such as "at 9:15"; lap times are not one.
    const CLOCK_BARE = /(?<![\d:])\b\d{1,2}:\d{2}\b(?!\s?(?::\d|AM|PM))/
    const MONTH =
      "January|February|March|April|May|June|July|August|September|October|November|December"
    // Day first, such as "Sunday 4 April" or "29 November 2026".
    const DAY_FIRST = new RegExp(
      `\\b(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day(?: the)? \\d{1,2} (?:${MONTH})\\b|\\b\\d{1,2} (?:${MONTH}) \\d{4}\\b`
    )
    const shown: Record<string, string[]> = {
      [KANSAS_SLUG]: [],
      [GATEWAY_SLUG]: [
        "From 5:00 PM: Free Friday.",
        "garage preview 5:00 PM–7:00 PM",
        "IndyCar green flag 8:00 PM CT.",
        "the green flag was at 8:00 PM Central Time"
      ],
      [PORTLAND_SLUG]: [
        "Gates 8:30 AM–6:00 PM.",
        "IndyCar practice 1, 2:35 PM–3:55 PM.",
        "IndyCar race 1:27 PM, 110 laps."
      ],
      [MILWAUKEE_SLUG]: [
        "Gates 12:00 PM. IndyCar practice 5:00 PM.",
        "Gates 7:30 AM. Grandstands 8:00 AM.",
        "Race 1 was at 1:30 PM and Race 2 at 12:00 PM, Central Time."
      ],
      [LAGUNA_SECA_SLUG]: [
        "opens at 7:00 AM",
        "close at 10:00 PM or midnight",
        "at 9:00 AM PST"
      ]
    }
    for (const venue of batchC) {
      const text = JSON.stringify(venue)
      expect(text, venue.slug).not.toMatch(CLOCK_24H)
      expect(text, venue.slug).not.toMatch(CLOCK_BARE)
      expect(text, venue.slug).not.toMatch(DAY_FIRST)
      expect(text, venue.slug).not.toMatch(/\d\s?mi\b/)
      for (const line of shown[venue.slug]) {
        expect(text, `${venue.slug}: ${line}`).toContain(line)
      }
    }
  })

  it("carries no internal wording in the five new files", () => {
    for (const file of BATCH_C_FILES) {
      const text = readFileSync(
        path.join(process.cwd(), "content/indycar-venues", file),
        "utf8"
      )
      for (const word of ["Scout", "Grawk", "Writer", "Studio", "Grok"]) {
        expect(text, `${file}: ${word}`).not.toContain(word)
      }
      expect(text, file).not.toMatch(
        /\bT3\b|\baudit\b|\/workspace|\bearmarked\b|\bagents?\b/i
      )
    }
  })
})

describe("IndyCar guide source files", () => {
  const sourceFiles = ["content/indycar-venues", "components/indycar"].flatMap(
    dir =>
      readdirSync(path.join(process.cwd(), dir))
        .filter(file => /\.tsx?$/.test(file) && !/\.(test|spec)\./.test(file))
        .map(file => path.join(process.cwd(), dir, file))
  )

  it("are all found for the wording guard", () => {
    const names = sourceFiles.map(file => path.basename(file))
    expect(names).toContain("indianapolis-motor-speedway.ts")
    expect(names).toContain("circuit-de-barcelona-catalunya.ts")
    for (const slug of BUILT_SLUGS) {
      expect(names).toContain(`${slug}.ts`)
    }
    expect(names).toContain("track-length.ts")
    expect(names).toContain("types.ts")
    expect(names).toContain("index.ts")
    expect(names.some(name => name.endsWith(".test.ts"))).toBe(false)
  })

  it("carry no internal wording or research notes", () => {
    for (const file of sourceFiles) {
      const text = readFileSync(file, "utf8")
      for (const pattern of EXTRA_INTERNAL_WORDS) {
        expect(text, `${path.basename(file)}: ${pattern}`).not.toMatch(pattern)
      }
      for (const { label, pattern } of FORBIDDEN_PUBLIC_COPY) {
        expect(text, `${path.basename(file)}: ${label}`).not.toMatch(pattern)
      }
      expect(text, path.basename(file)).not.toMatch(/\/go\/|\/api\/redirect\//)
    }
  })

  it("wire no photograph: no image file or photo host in the venue data", () => {
    for (const slug of BUILT_SLUGS) {
      const text = JSON.stringify(getBuiltIndyCarVenue(slug))
      expect(text).not.toMatch(
        /commons\.wikimedia|upload\.wikimedia|\.webp|"src"/
      )
    }
  })
})

describe("IndyCar venue lookups", () => {
  const registry: IndyCarVenue[] = [
    FIXTURE_VENUE,
    { slug: "other-circuit", name: "Other Circuit", status: "pending" }
  ]

  it("passes the built-entry rules on a complete fixture", () => {
    expect(builtProblems(FIXTURE_VENUE)).toEqual([])
  })

  it("finds a venue by slug, and only a built one when asked", () => {
    expect(getIndyCarVenue("other-circuit", registry)?.name).toBe(
      "Other Circuit"
    )
    expect(getBuiltIndyCarVenue("other-circuit", registry)).toBeNull()
    expect(getBuiltIndyCarVenue(FIXTURE_VENUE.slug, registry)).toBe(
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
      circuitHubPath: `/circuits/${FIXTURE_SLUG}`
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

  it("finds every real 2027 IndyCar race at a built batch C venue", () => {
    const title = (slug: string) =>
      getBuiltIndyCarVenueForRace({
        seriesSlug: "indycar",
        season: 2027,
        circuitHubPath: `/circuits/${slug}`
      })?.eventName
    expect([
      title(KANSAS_SLUG),
      title(GATEWAY_SLUG),
      title(PORTLAND_SLUG),
      title(MILWAUKEE_SLUG),
      title(LAGUNA_SECA_SLUG)
    ]).toEqual([
      KANSAS.KANSAS_2027_DISPLAY_TITLE,
      GATEWAY.GATEWAY_2027_DISPLAY_TITLE,
      PORTLAND.PORTLAND_2027_DISPLAY_TITLE,
      MILWAUKEE.MILWAUKEE_2027_DISPLAY_TITLE,
      LAGUNA_SECA.LAGUNA_SECA_2027_DISPLAY_TITLE
    ])
    expect(title("no-such-circuit")).toBeUndefined()
  })

  it("never says an airport road distance is unlisted when that hub has the distance", () => {
    for (const slug of BUILT_SLUGS) {
      const venue = getBuiltIndyCarVenue(slug)!
      const circuit = venue.circuitGuide!
      const airports = venue.template?.airports ?? []
      const withDistance = airportKeysWithDistance(venue)
      for (const line of sectionLines(circuit.gettingThere)) {
        if (!saysAirportRoadDistancePending(line)) continue
        const referenced = [...airportKeysInLine(line, airports)].filter(key =>
          withDistance.has(key)
        )
        expect(referenced, `${slug}: ${line}`).toEqual([])
      }
    }

    const hubDir = path.join(process.cwd(), "content/circuit-hubs")
    const files = readdirSync(hubDir).filter(
      name => name.endsWith(".json") && !name.endsWith(".notes.json")
    )
    for (const file of files) {
      const slug = file.replace(/\.json$/, "")
      type HubAirport = {
        name: string
        code?: string | null
        distance?: string | null
      }
      const raw = JSON.parse(readFileSync(path.join(hubDir, file), "utf8")) as {
        keyFacts?: { nearestAirports?: HubAirport[] }
        sections?: Array<{
          id: string
          cards?: Array<{
            intro?: string | null
            body?: string | null
            items?: Array<{ label?: string; text: string }> | null
            table?: { rows: string[][] }
          }>
        }>
      }
      const airports = raw.keyFacts?.nearestAirports ?? []
      const withDistance = new Set<string>()
      for (const airport of airports) {
        if (
          airport.distance &&
          /\d+(?:\.\d+)?\s?km\b/i.test(airport.distance)
        ) {
          for (const key of airportKeys(airport)) withDistance.add(key)
        }
      }
      const section = raw.sections?.find(item => item.id === "getting-there")
      const lines: string[] = []
      for (const card of section?.cards ?? []) {
        if (card.intro) lines.push(card.intro)
        if (card.body) lines.push(card.body)
        for (const item of card.items ?? []) {
          lines.push(`${item.label ?? ""} ${item.text}`.trim())
        }
        for (const row of card.table?.rows ?? []) lines.push(row.join(" | "))
      }
      for (const line of lines) {
        if (!saysAirportRoadDistancePending(line)) continue
        const referenced = [...airportKeysInLine(line, airports)].filter(key =>
          withDistance.has(key)
        )
        expect(referenced, `${slug}: ${line}`).toEqual([])
      }
    }
  })

  it("finds the 2027 IndyCar races for the flagships and batch A", () => {
    expect(
      getBuiltIndyCarVenueForRace({
        seriesSlug: "indycar",
        season: 2027,
        circuitHubPath: `/circuits/${IMS_SLUG}`
      })?.eventName
    ).toBe(IMS.INDY500_2027_DISPLAY_TITLE)
    expect(
      getBuiltIndyCarVenueForRace({
        seriesSlug: "indycar",
        season: 2027,
        circuitHubPath: `/circuits/${BARCELONA_SLUG}`
      })?.eventName
    ).toBe(BARCELONA.BARCELONA_2027_DISPLAY_TITLE)
    for (const slug of BATCH_A_SLUGS) {
      expect(
        getBuiltIndyCarVenueForRace({
          seriesSlug: "indycar",
          season: 2027,
          circuitHubPath: `/circuits/${slug}`
        }),
        slug
      ).toBe(getBuiltIndyCarVenue(slug))
    }
  })

  it("flags a built entry with unsourced facts or internal wording", () => {
    const broken: IndyCarVenue = {
      ...FIXTURE_VENUE,
      racePage: {
        ...FIXTURE_VENUE.racePage!,
        sources: {
          intro: "x",
          items: [
            {
              publisher: "x",
              text: [
                { text: "x", url: "https://example.com", checkedOn: "May 2027" }
              ]
            }
          ]
        }
      },
      circuitGuide: {
        ...FIXTURE_VENUE.circuitGuide!,
        atAGlance: { rows: [{ label: "T", text: "3", sourceUrl: "" }] }
      }
    }
    const problems = builtProblems(broken).join("\n")
    expect(problems).toContain("source https://example.com checkedOn")
    expect(problems).toContain("atAGlance.T sourceUrl")
    expect(
      builtProblems({ ...FIXTURE_VENUE, racePage: null, circuitGuide: null })
    ).toContain(`${FIXTURE_SLUG}: no guide`)
  })
})
