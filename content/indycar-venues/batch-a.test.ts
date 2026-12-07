import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { FORBIDDEN_PUBLIC_COPY } from "@/lib/public-content-hygiene"
import { circuitTypeForSlug } from "@/data/indycar-circuit-types"
import { INDYCAR_2027_TRACKER } from "@/data/guides/indycar-2027-ticket-tracker"
import {
  getBuiltIndyCarVenue,
  type IndyCarBlock,
  type IndyCarContentSection,
  type IndyCarFanTip,
  type IndyCarPriceCard,
  type IndyCarSourceLink,
  type IndyCarVenue
} from "./index"
import * as ARLINGTON from "./streets-of-arlington"
import * as BARBER from "./barber-motorsports-park"
import * as LONG_BEACH from "./streets-of-long-beach"
import * as PHOENIX from "./phoenix-raceway"
import * as ST_PETERSBURG from "./streets-of-st-petersburg"

/**
 * Batch A: St. Petersburg, Phoenix, Arlington, Barber and Long Beach. Each
 * guide is built from approved copy, so these tests pin what the copy says
 * where a later edit could quietly change it.
 */

const CHECKED_ON = "2026-12-07"
const ST_PETERSBURG_SLUG = "streets-of-st-petersburg"
const PHOENIX_SLUG = "phoenix-raceway"
const ARLINGTON_SLUG = "streets-of-arlington"
const BARBER_SLUG = "barber-motorsports-park"
const LONG_BEACH_SLUG = "streets-of-long-beach"
const BATCH_A_SLUGS = [
  ST_PETERSBURG_SLUG,
  PHOENIX_SLUG,
  ARLINGTON_SLUG,
  BARBER_SLUG,
  LONG_BEACH_SLUG
]
const BATCH_A_FILES = [
  "streets-of-st-petersburg.ts",
  "phoenix-raceway.ts",
  "streets-of-arlington.ts",
  "barber-motorsports-park.ts",
  "streets-of-long-beach.ts"
]

/**
 * Pages about last year's event: a 2026 event, results or race-report page,
 * or a 2026 edition of a guide. A link to one must say which year it is from.
 * News published in 2026 about the 2027 race is not a last year's page.
 */
const LAST_YEAR_PAGE =
  /\/Schedule\/2026\/|\/results\/.*\/2026\/|nics-race|knowbeforeyougo|know-before-you-go|\/fan-guide/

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

function sections(venue: IndyCarVenue) {
  const race = venue.racePage
  const circuit = venue.circuitGuide
  return [
    ...(race
      ? [
          race.summary,
          race.schedule,
          race.tickets,
          race.whereToSit,
          race.whatToBring,
          race.raceDayTips,
          race.lastRace
        ]
      : []),
    ...(circuit
      ? [
          circuit.trackFacts,
          circuit.gettingThere,
          circuit.gettingAround,
          circuit.whereToStay,
          circuit.whereToSit
        ]
      : [])
  ]
}

function blocks(venue: IndyCarVenue): IndyCarBlock[] {
  return sections(venue).flatMap(section => section.blocks)
}

function tips(venue: IndyCarVenue): IndyCarFanTip[] {
  return blocks(venue).flatMap(block => ("tips" in block ? block.tips : []))
}

function sourceLinks(venue: IndyCarVenue): IndyCarSourceLink[] {
  return [venue.racePage?.sources, venue.circuitGuide?.sources]
    .flatMap(sources => sources?.items ?? [])
    .flatMap(item => item.text)
    .flatMap(segment => (typeof segment === "string" ? [] : [segment]))
}

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value]
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === "object") {
    return Object.values(value).flatMap(strings)
  }
  return []
}

/** Every string of a venue outside its fan blocks, as one text. */
function officialText(venue: IndyCarVenue): string {
  return strings({
    ...venue,
    racePage: venue.racePage ? { ...venue.racePage, fansSay: null } : null,
    circuitGuide: venue.circuitGuide
      ? { ...venue.circuitGuide, fansSay: null }
      : null
  }).join("\n")
}

function fanText(venue: IndyCarVenue): string {
  return strings([venue.racePage?.fansSay, venue.circuitGuide?.fansSay]).join(
    "\n"
  )
}

function textOf(venue: IndyCarVenue): string {
  return JSON.stringify(venue)
}

describe("batch A venue guides", () => {
  const venues = BATCH_A_SLUGS.map(slug => getBuiltIndyCarVenue(slug)!)

  it("build the five venues and nothing else in batch A", () => {
    expect(venues.map(venue => venue.slug)).toEqual(BATCH_A_SLUGS)
    for (const venue of venues) {
      expect(venue.status, venue.slug).toBe("built")
      expect(venue.photos, venue.slug).toEqual([])
      expect(venue.racePage?.title, venue.slug).toBe(venue.eventName)
      expect(venue.racePage?.raceDayTips.title, venue.slug).toBe(
        "Race-day tips"
      )
    }
  })

  it("name each race day in the copy's words, on the right weekday", () => {
    const expected: Record<string, [string, number, string]> = {
      [ST_PETERSBURG_SLUG]: ["2027-03-07", 0, "Sunday, March 7, 2027"],
      [PHOENIX_SLUG]: ["2027-03-13", 6, "Saturday, March 13, 2027"],
      [ARLINGTON_SLUG]: ["2027-03-21", 0, "Sunday, March 21, 2027"],
      [BARBER_SLUG]: ["2027-04-04", 0, "Sunday, April 4, 2027"],
      [LONG_BEACH_SLUG]: ["2027-04-18", 0, "Sunday, April 18, 2027"]
    }
    for (const venue of venues) {
      const [raceDay, weekday, written] = expected[venue.slug]
      expect(venue.raceDays, venue.slug).toEqual([raceDay])
      expect(new Date(`${raceDay}T00:00:00Z`).getUTCDay(), venue.slug).toBe(
        weekday
      )
      expect(venue.racePage?.statusText, venue.slug).toContain(written)
      expect(
        venue.racePage?.atAGlance.rows.find(row => row.label === "Race day")
          ?.text,
        venue.slug
      ).toBe(written)
      const { start, end } = venue.weekend!
      expect(start <= raceDay && raceDay <= end, venue.slug).toBe(true)
      expect(
        start.startsWith("2027-") && end.startsWith("2027-"),
        venue.slug
      ).toBe(true)
    }
  })

  it("check every source and tip on December 7, 2026", () => {
    for (const venue of venues) {
      for (const guide of [venue.racePage!, venue.circuitGuide!]) {
        expect(guide.sources.intro, venue.slug).toBe(
          "Official pages, checked December 7, 2026."
        )
        expect(guide.sources.items.length, venue.slug).toBeGreaterThan(0)
      }
      for (const sourceLink of sourceLinks(venue)) {
        expect(sourceLink.checkedOn, sourceLink.url).toBe(CHECKED_ON)
        expect(sourceLink.url, sourceLink.text).toMatch(/^https:\/\//)
      }
      for (const tip of tips(venue)) {
        expect(tip.dated, tip.text).toBe(CHECKED_ON)
        expect(tip.sourceUrl, tip.text).toMatch(/^https:\/\//)
      }
    }
  })

  it("show a card for every tip, including one that is only a bold line", () => {
    for (const venue of venues) {
      const list = tips(venue)
      expect(list.length, venue.slug).toBeGreaterThan(0)
      for (const tip of list) {
        expect(
          Boolean(tip.lead || tip.text.trim()),
          `${venue.slug}: ${tip.text}`
        ).toBe(true)
      }
    }
  })

  it("price everything in US dollars outside the fan blocks", () => {
    for (const venue of venues) {
      const official = officialText(venue)
      expect(official, venue.slug).not.toMatch(/[€£]/)
      // A dollar sign is always the site's "US$" prefix.
      expect(official.replace(/US\$/g, ""), venue.slug).not.toContain("$")
    }
  })

  it("carry no internal wording, research path or redirect link", () => {
    for (const file of BATCH_A_FILES) {
      const text = readFileSync(
        path.join(process.cwd(), "content/indycar-venues", file),
        "utf8"
      )
      for (const [label, pattern] of INTERNAL_WORDS) {
        expect(text, `${file}: ${label}`).not.toMatch(pattern)
      }
      for (const { label, pattern } of FORBIDDEN_PUBLIC_COPY) {
        expect(text, `${file}: ${label}`).not.toMatch(pattern)
      }
      expect(text, file).not.toMatch(/\/go\/|\/api\/redirect\//)
    }
    for (const venue of venues) {
      const text = textOf(venue)
      expect(text, venue.slug).not.toMatch(
        /\b(?:TBD|TODO|lorem|placeholder)\b/i
      )
    }
  })

  it("label every link to last year's page with its year", () => {
    for (const venue of venues) {
      const race = venue.racePage!
      const disclosed = new Set(
        sourceLinks(venue)
          .filter(sourceLink => LAST_YEAR_PAGE.test(sourceLink.url))
          .filter(sourceLink => sourceLink.text.includes("2026"))
          .map(sourceLink => sourceLink.url)
      )
      for (const sourceLink of sourceLinks(venue)) {
        if (!LAST_YEAR_PAGE.test(sourceLink.url)) continue
        expect(
          disclosed.has(sourceLink.url),
          `${venue.slug}: ${sourceLink.text}`
        ).toBe(true)
      }
      // A race-page tip taken from last year's guide says so, on the card.
      for (const tip of tips(venue)) {
        if (!LAST_YEAR_PAGE.test(tip.sourceUrl)) continue
        expect(tip.sourceLabel, `${venue.slug}: ${tip.text}`).toContain("2026")
      }
      // No race-page row leans on last year's page without saying so.
      for (const row of race.atAGlance.rows) {
        if (!row.sourceUrl || !LAST_YEAR_PAGE.test(row.sourceUrl)) continue
        expect(row.text, `${venue.slug}: ${row.label}`).toContain("2026")
      }
      const raceSections: IndyCarContentSection[] = [
        race.summary,
        race.schedule,
        race.tickets,
        race.whereToSit,
        race.whatToBring,
        race.raceDayTips,
        race.lastRace
      ]
      for (const section of raceSections) {
        if (!section.sourceUrl || !LAST_YEAR_PAGE.test(section.sourceUrl)) {
          continue
        }
        expect(section.title, `${venue.slug}: ${section.key}`).toContain("2026")
      }
      // Last year's schedule is never keyed as a 2027 day card.
      for (const day of blocks(venue).flatMap(block =>
        "days" in block ? block.days : []
      )) {
        expect(day.date, venue.slug).toMatch(/^2027-/)
      }
    }
  })

  it('says "Not listed yet" rather than guessing where the copy has a gap', () => {
    for (const venue of venues) {
      const text = textOf(venue)
      expect(text, venue.slug).toContain("Not listed yet")
      expect(text, venue.slug).not.toMatch(/\bTBC\b/)
    }
  })
})

describe("St. Petersburg guide", () => {
  const venue = getBuiltIndyCarVenue(ST_PETERSBURG_SLUG)!
  const race = venue.racePage!
  const circuit = venue.circuitGuide!

  it("uses its one display title and calls itself a temporary street circuit", () => {
    expect(race.title).toBe(ST_PETERSBURG.ST_PETERSBURG_2027_DISPLAY_TITLE)
    expect(venue.eventName).toBe("IndyCar St. Petersburg 2027")
    expect(
      race.atAGlance.rows.find(row => row.label === "Official name")?.text
    ).toBe("Firestone Grand Prix of St. Petersburg")
    expect(
      circuit.atAGlance.rows.find(row => row.label === "Type")?.text
    ).toMatch(/^Temporary street circuit/)
    expect(race.statusText).toContain(
      "Three-day tickets on sale since October 23, 2026"
    )
    // No view-by-view price table exists yet.
    expect(blocks(venue).some(block => "stands" in block)).toBe(false)
  })

  it("renders the five fan cards from 16 reports", () => {
    expect(race.fansSay).toMatchObject(
      ST_PETERSBURG.ST_PETERSBURG_FAN_BLOCK_TEXT
    )
    expect(race.fansSay.cards.map(card => card.title)).toEqual([
      "Advertising banners and general admission",
      "Where to sit",
      "Friday and walking the circuit",
      "Walk-up spots and the sun",
      "Parking and the shuttle"
    ])
    expect(race.fansSay.footer).toContain("reports from 16 fans")
    expect(race.fansSay.cards.flatMap(card => card.reports).length).toBe(16)
  })
})

describe("Phoenix guide", () => {
  const venue = getBuiltIndyCarVenue(PHOENIX_SLUG)!
  const race = venue.racePage!
  const circuit = venue.circuitGuide!
  const file = readFileSync(
    path.join(process.cwd(), "content/indycar-venues", "phoenix-raceway.ts"),
    "utf8"
  )

  it("names the race once, in one constant, with no series prefix", () => {
    expect(PHOENIX.PHOENIX_2027_OFFICIAL_NAME).toBe("Würth 250")
    expect(PHOENIX.PHOENIX_2027_OFFICIAL_NAME).not.toMatch(
      /IndyCar|NTT|Series/i
    )
    // The literal is written once: every other use reads the constant.
    expect(file.split('"Würth 250"').length).toBe(2)
    expect(
      race.atAGlance.rows.find(row => row.label === "Official name")?.text
    ).toBe(PHOENIX.PHOENIX_2027_OFFICIAL_NAME)
    expect(race.title).toBe(PHOENIX.PHOENIX_2027_DISPLAY_TITLE)
    expect(venue.eventName).toBe("IndyCar Phoenix 2027")
  })

  it("ends the US$89 offer on December 25, 2026, wherever the price appears", () => {
    expect(PHOENIX.PHOENIX_OFFER_ENDS).toBe("December 25, 2026")
    const template = venue.template!
    // A tile shows its value and its meta together, so both are read together.
    const shown = [
      ...strings(venue).filter(
        text => !template || !strings(template).includes(text)
      ),
      ...template.tiles.map(tile => `${tile.value ?? ""} ${tile.meta ?? ""}`)
    ].filter(text => text.includes("US$89"))
    expect(shown.length).toBeGreaterThanOrEqual(4)
    for (const text of shown) {
      expect(text).toContain(PHOENIX.PHOENIX_OFFER_ENDS)
    }
    const offered = template.priceCards.filter(card => card.price === 89)
    expect(offered).toHaveLength(1)
    expect(strings(offered[0]).join(" ")).toContain(PHOENIX.PHOENIX_OFFER_ENDS)
    const official = officialText(venue)
    expect(official).toContain(
      "Single-day Saturday ticket and per-section prices"
    )
    expect(official).toContain("Prices: Not listed yet")
  })

  it("uses the official facts for the support race, the Open Test and the address", () => {
    const official = officialText(venue)
    expect(official).not.toContain("O'Reilly Series race")
    expect(official.split("O'Reilly Auto Parts Series race").length).toBe(7)
    const days = blocks(venue).flatMap(block =>
      "days" in block ? block.days : []
    )
    expect(days.map(day => day.date)).toEqual([
      "2027-02-23",
      "2027-03-12",
      "2027-03-13",
      "2027-03-14"
    ])
    const openTest = days[0]
    expect(openTest.dateText).toBe("February 23–24, 2027")
    expect(openTest.items[0].text).toContain("Unser INDYCAR Open Test")
    expect(openTest.items[0].text).toContain(
      "February 24 is free to the public"
    )
    expect(days[2].items[0].text).toContain("O'Reilly Auto Parts Series race")
    expect(
      circuit.atAGlance.rows.find(row => row.label === "Where")?.text
    ).toBe(
      "Avondale, Arizona, USA, about 10 km (6 miles) south of I-10. Venue address: 7602 Jimmie Johnson Dr., Avondale, AZ 85323"
    )
    // The 2026 winner is the known result.
    expect(official).toContain("Josef Newgarden (Penske)")
    expect(official).toContain("Saturday, March 7, 2026")
  })

  it("keeps the IndyCar-weekend arrival time and paid parking as gaps", () => {
    const arrive = tips(venue).find(tip => tip.lead === "Arrive early")!
    expect(arrive.text).toContain(
      "How early to arrive for the IndyCar race: Not listed yet."
    )
    const parking = tips(venue).find(tip => tip.lead === "Parking:")!
    expect(parking.text).toContain(
      "Parking prices for paid lots: Not listed yet."
    )
  })

  it("cites the FAQs, parking and spring weekend pages, never the fall fan guide", () => {
    const urls = [
      ...sourceLinks(venue).map(sourceLink => sourceLink.url),
      ...tips(venue).map(tip => tip.sourceUrl)
    ]
    expect(urls).toContain("https://www.phoenixraceway.com/faqs/")
    expect(urls).toContain("https://www.phoenixraceway.com/parkingdirections/")
    expect(urls).toContain(
      "https://www.phoenixraceway.com/events/spring-cup-race/"
    )
    expect(urls.some(url => url.includes("/fanguide/"))).toBe(false)
  })

  it("keeps the 2018 report and the prices fans mentioned inside the fan block", () => {
    expect(race.fansSay).toMatchObject(PHOENIX.PHOENIX_FAN_BLOCK_TEXT)
    expect(race.fansSay.cards).toHaveLength(3)
    expect(race.fansSay.footer).toContain("reports from 5 fans")
    expect(race.fansSay.cards[0].reports[0].label).toBe(
      "Fan report · April 2018"
    )
    const official = officialText(venue)
    for (const priced of ["$50", "$135", "90 bucks"]) {
      expect(official, priced).not.toContain(priced)
      expect(fanText(venue), priced).toContain(priced)
    }
  })
})

describe("Arlington guide", () => {
  const venue = getBuiltIndyCarVenue(ARLINGTON_SLUG)!
  const race = venue.racePage!
  const circuit = venue.circuitGuide!

  it("uses its one display title and calls itself a temporary street circuit", () => {
    expect(race.title).toBe(ARLINGTON.ARLINGTON_2027_DISPLAY_TITLE)
    expect(venue.eventName).toBe("IndyCar Arlington 2027")
    expect(
      race.atAGlance.rows.find(row => row.label === "Official name")?.text
    ).toBe("Java House Grand Prix of Arlington")
    expect(
      circuit.atAGlance.rows.find(row => row.label === "Type")?.text
    ).toMatch(/^Temporary street circuit/)
    expect(
      circuit.atAGlance.rows.find(row => row.label === "Nearest airports")?.text
    ).toBe("Not listed yet")
  })

  it("lists the three ticket tiers by day in one table, before fees", () => {
    const tables = blocks(venue).flatMap(block =>
      "table" in block ? [block.table] : []
    )
    expect(tables).toHaveLength(1)
    expect(tables[0].columns).toEqual(["Ticket", "Day", "Price"])
    expect(tables[0].rows).toHaveLength(12)
    expect(tables[0].rows[0]).toEqual(["General admission", "Friday", "US$20"])
    expect(tables[0].rows[7]).toEqual([
      "Reserved seats",
      "Three-day weekend",
      "US$190"
    ])
    expect(tables[0].rows[11]).toEqual([
      "Paddock Pass add-on",
      "Weekend",
      "US$155"
    ])
    expect(officialText(venue)).toContain(
      'Prices are "starting at" prices, before fees.'
    )
  })

  it("renders the four fan cards from 8 reports", () => {
    expect(race.fansSay).toMatchObject(ARLINGTON.ARLINGTON_FAN_BLOCK_TEXT)
    expect(race.fansSay.cards).toHaveLength(4)
    expect(race.fansSay.footer).toContain("reports from 8 fans")
    expect(
      race.fansSay.cards.every(card =>
        card.reports.every(report =>
          report.links.every(link => link.text === "r/INDYCAR")
        )
      )
    ).toBe(true)
  })

  it("keeps the parking price a fan quoted inside the fan block", () => {
    expect(fanText(venue)).toContain("Official parking may be $125")
    expect(officialText(venue)).not.toContain("$125")
  })

  it("wires no photo of the landmarks", () => {
    expect(venue.photos).toEqual([])
    expect(textOf(venue)).not.toMatch(/wikimedia|flickr|\.webp|\.jpg/)
  })
})

describe("Barber guide", () => {
  const venue = getBuiltIndyCarVenue(BARBER_SLUG)!
  const race = venue.racePage!

  it("uses its one display title and has no reserved grandstands", () => {
    expect(race.title).toBe(BARBER.BARBER_2027_DISPLAY_TITLE)
    expect(venue.eventName).toBe("IndyCar Barber 2027")
    expect(
      race.atAGlance.rows.find(row => row.label === "Official name")?.text
    ).toBe("Children's of Alabama Indy Grand Prix")
    expect(blocks(venue).some(block => "stands" in block)).toBe(false)
    expect(race.statusText).toContain(
      "Prices and 2027 session times not listed yet"
    )
  })

  it("gives military, veterans and first responders free Friday and 20% off the weekend", () => {
    const offer = BARBER.BARBER_MILITARY_OFFER_TEXT
    expect(offer).toContain("free general admission on Friday")
    expect(offer).toContain("20% off general admission on Saturday and Sunday")
    const official = officialText(venue)
    expect(official.split(offer).length).toBe(4)
    const answer = race.faq.find(
      item =>
        item.question ===
        "Is there a discount for military or first responders?"
    )?.answer
    expect(answer).toContain(offer)
    const tickets = race.tickets.blocks.flatMap(block =>
      "list" in block ? block.list.items : []
    )
    expect(
      tickets.some(
        item => typeof item !== "string" && String(item.text).includes(offer)
      )
    ).toBe(true)
  })

  it("renders the four fan cards from 4 reports", () => {
    expect(race.fansSay).toMatchObject(BARBER.BARBER_FAN_BLOCK_TEXT)
    expect(race.fansSay.cards).toHaveLength(4)
    expect(race.fansSay.footer).toContain("reports from 4 fans")
    // Prices are not published, so no price is shown as one.
    const priced = textOf(venue).match(/US\$\d+/g) ?? []
    expect(priced).toEqual([])
    expect(venue.template!.priceCards.map(card => card.price)).toEqual([
      null,
      null
    ])
    expect(
      venue.template!.priceCards.every(
        card => card.blankReason === "checkout_only"
      )
    ).toBe(true)
  })
})

describe("Long Beach guide", () => {
  const venue = getBuiltIndyCarVenue(LONG_BEACH_SLUG)!
  const race = venue.racePage!
  const circuit = venue.circuitGuide!

  it("uses its one display title and calls itself a temporary street circuit", () => {
    expect(race.title).toBe(LONG_BEACH.LONG_BEACH_2027_DISPLAY_TITLE)
    expect(venue.eventName).toBe("IndyCar Long Beach 2027")
    expect(
      race.atAGlance.rows.find(row => row.label === "Official name")?.text
    ).toBe("Acura Grand Prix of Long Beach")
    expect(circuit.atAGlance.rows.find(row => row.label === "Type")?.text).toBe(
      "Temporary street circuit"
    )
  })

  it("links the official circuit map before anyone buys a seat", () => {
    expect(LONG_BEACH.LONG_BEACH_CIRCUIT_MAP_URL).toBe(
      "https://gplb.com/circuit-map"
    )
    const intro = race.whereToSit.blocks[0]
    if (!("paragraphs" in intro)) throw new Error("no intro paragraph")
    const shown = intro.paragraphs
      .map(paragraph =>
        typeof paragraph === "string"
          ? paragraph
          : Array.isArray(paragraph)
            ? paragraph
                .map(segment =>
                  typeof segment === "string" ? segment : segment.text
                )
                .join("")
            : ""
      )
      .join(" ")
    expect(shown).toBe(
      "This comes from the organiser's official pages and its 2027 circuit map. The organiser gives no view descriptions. Check the official circuit map before you buy."
    )
    // The map is linked in the paragraph, not only named.
    const links = blocks(venue)
      .flatMap(block => ("paragraphs" in block ? block.paragraphs : []))
      .flatMap(paragraph => (Array.isArray(paragraph) ? paragraph : []))
      .flatMap(segment => (typeof segment === "string" ? [] : [segment]))
    expect(links).toContainEqual({
      text: "official circuit map",
      url: LONG_BEACH.LONG_BEACH_CIRCUIT_MAP_URL
    })
    // Corrected stand positions, as the copy states them.
    const whereToSit = strings(race.whereToSit).join("\n")
    expect(whereToSit).toContain(
      "They are not on a straight between Turns 5 and 6/7."
    )
    expect(whereToSit).toContain(
      "near Turn 1, on the other side of Shoreline Drive from Grandstands 5, 6 and 7"
    )
  })

  it("opens the reserved lots at 7:00 AM, in US time format", () => {
    expect(LONG_BEACH.LONG_BEACH_RESERVED_LOTS_TEXT).toBe(
      "Reserved lots open at 7:00 AM. No overnight camping. No tailgating."
    )
    expect(LONG_BEACH.LONG_BEACH_RESERVED_LOTS_TEXT).not.toContain("07:00")
    const items = blocks(venue)
      .filter(block => "list" in block && block.list.title === "Parking")
      .flatMap(block => ("list" in block ? block.list.items : []))
    expect(items).toContain(LONG_BEACH.LONG_BEACH_RESERVED_LOTS_TEXT)
  })

  it("labels the 2026 fan guide and last year's timetable as 2026", () => {
    const fromFanGuide = tips(venue).filter(tip =>
      tip.sourceUrl.endsWith("/fan-guide")
    )
    expect(fromFanGuide.length).toBeGreaterThanOrEqual(2)
    for (const tip of fromFanGuide) {
      expect(tip.sourceLabel).toBe("Grand Prix of Long Beach 2026 fan guide")
    }
    const tables = blocks(venue).flatMap(block =>
      "table" in block ? [block.table] : []
    )
    const timetable = tables.find(table =>
      table.columns?.includes("2026 programme")
    )
    expect(timetable?.rows.map(row => row[0])).toEqual([
      "Friday, April 17, 2026",
      "Saturday, April 18, 2026",
      "Sunday, April 19, 2026"
    ])
  })

  it("renders the three fan cards from 7 reports", () => {
    expect(race.fansSay).toMatchObject(LONG_BEACH.LONG_BEACH_FAN_BLOCK_TEXT)
    expect(race.fansSay.cards).toHaveLength(3)
    expect(race.fansSay.footer).toContain("reports from 7 fans")
    expect(officialText(venue)).toContain("US$129")
    expect(officialText(venue)).toContain("US$59")
  })
})

/** The on-sale tracker's row for a venue's race, by its circuit. */
function trackerRow(venue: IndyCarVenue) {
  const row = INDYCAR_2027_TRACKER.find(item => item.circuitSlug === venue.slug)
  expect(row, venue.slug).toBeDefined()
  return row!
}

/** Lowercased words of a text, without punctuation. */
const words = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9$]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)

const pairs = (text: string) => {
  const list = words(text)
  return list.slice(0, -1).map((word, index) => `${word} ${list[index + 1]}`)
}

/**
 * How much of a template line is the guide's own wording: the share of its
 * word pairs that the guide prints side by side.
 */
function ownWording(line: string, guide: string): number {
  const known = new Set(pairs(guide))
  const own = pairs(line)
  return own.length === 0
    ? 1
    : own.filter(pair => known.has(pair)).length / own.length
}

/** A tile reads as its value and its meta together. */
function tileText(tile: {
  value: string | null
  meta?: string | null
}): string {
  return `${tile.value ?? ""} ${tile.meta ?? ""}`.trim()
}

function cardText(card: IndyCarPriceCard): string {
  return [
    card.title,
    card.summary,
    ...card.includes.map(item => item.text),
    card.foot
  ]
    .filter(Boolean)
    .join(" ")
}

describe("batch A templates", () => {
  const venues = BATCH_A_SLUGS.map(slug => getBuiltIndyCarVenue(slug)!)
  const STREET_SLUGS = [ST_PETERSBURG_SLUG, ARLINGTON_SLUG, LONG_BEACH_SLUG]

  it("give every venue the race data the database does not hold", () => {
    for (const venue of venues) {
      const race = venue.template!.race
      expect(race.currency, venue.slug).toBe("USD")
      // The 2027 distance and start time are not published for any of them.
      expect(race.laps, venue.slug).toBeNull()
      expect(race.distanceKm, venue.slug).toBeNull()
      expect(race.startTime, venue.slug).toBeNull()
      expect(race.scheduleProvisional, venue.slug).toBe(true)
      // The lowest price is the on-sale tracker's, never a figure of our own.
      const row = trackerRow(venue)
      expect(race.lowestPrice.amount, venue.slug).toBe(row.lowestPrice)
      expect(race.lowestPrice.currency, venue.slug).toBe("USD")
      expect(race.lowestPrice.blankReason, venue.slug).toBe(
        row.priceBlankReason ?? null
      )
      expect(row.status, venue.slug).toBe("on_sale")
    }
  })

  it("show eight tiles, each labelled once, and mark the gaps as pending", () => {
    for (const venue of venues) {
      const template = venue.template!
      expect(template.tiles, venue.slug).toHaveLength(8)
      const labels = template.tiles.map(tile => tile.label)
      expect(new Set(labels).size, venue.slug).toBe(8)
      const rows = venue.racePage!.atAGlance.rows.map(row => row.label)
      // A tile stands in for a row it repeats, so that row is not listed twice.
      for (const label of template.tileRowLabels) {
        expect(rows, `${venue.slug}: ${label}`).toContain(label)
      }
      const pending = template.tiles.filter(
        tile => tile.value === null || tile.state === "pending"
      )
      expect(pending.length, venue.slug).toBeGreaterThan(0)
      for (const tile of pending) {
        expect(tileText(tile), `${venue.slug}: ${tile.label}`).toMatch(
          /Not (?:announced|listed) yet/
        )
      }
      // Nothing the tiles say is a fan's price or an invented figure.
      for (const tile of template.tiles) {
        expect(tile.value, `${venue.slug}: ${tile.label}`).not.toMatch(/\$$/)
      }
    }
  })

  it("quote the tiles, captions and cards from the guide's own lines", () => {
    for (const venue of venues) {
      const template = venue.template!
      const guide = officialText(venue)
      const rowText = (label: string) =>
        venue.racePage!.atAGlance.rows.find(row => row.label === label)?.text ??
        ""
      const raceDay = template.tiles.find(tile => tile.label === "Race day")!
      expect(raceDay.value).toBe(rowText("Race day"))
      expect(raceDay.meta).toBe(`Race start: ${rowText("Race start")}`)
      // The weekend tile says how the weekend runs.
      expect(
        template.tiles.find(tile => tile.label === "Race weekend")!.meta
      ).toMatch(/^(Friday to Sunday|A NASCAR weekend)$/)
      const weekend = template.tiles.find(
        tile => tile.label === "Race weekend"
      )!.value
      // "March 5–7, 2027": the race weekend, written month first.
      expect(weekend, venue.slug).toMatch(/^[A-Z][a-z]+ \d{1,2}–\d{1,2}, 2027$/)
      expect(template.heroDateText, venue.slug).toBe(weekend)
      expect(template.placeText, venue.slug).toMatch(/, USA$/)
      // Every priced card is a price the guide already prints.
      for (const card of template.priceCards) {
        if (card.price === null) {
          expect(card.blankReason, card.title).not.toBeNull()
          expect(guide, `${venue.slug}: ${card.title}`).toMatch(
            /Not listed yet|Prices: Not listed yet/
          )
        } else {
          expect(guide, `${venue.slug}: ${card.title}`).toContain(
            `US$${card.price}`
          )
          expect(card.blankReason ?? null, card.title).toBeNull()
        }
      }
      expect(
        template.priceCards.some(card => card.featured),
        venue.slug
      ).toBe(true)
      expect(template.sellerCta).toMatch(/^Buy from the /)

      // The template adds layout, not prose: every line it shows is the
      // guide's own wording, or made of it.
      const lines = [
        ...template.tiles.flatMap(tile => [tile.value ?? "", tile.meta ?? ""]),
        ...template.priceCards.flatMap(card => [
          card.title,
          card.summary ?? "",
          ...card.includes.map(item => item.text),
          card.foot ?? ""
        ]),
        ...template.stayAreas.flatMap(area => [area.name, area.note ?? ""]),
        ...template.airports.flatMap(airport => [
          airport.name,
          ...airport.notes
        ]),
        ...(template.seating
          ? [
              template.seating.mapNote,
              template.seating.callout ?? "",
              template.seating.tableTitle ?? "",
              ...template.seating.zones.flatMap(zone => [
                zone.label,
                zone.note ?? ""
              ])
            ]
          : []),
        ...template.travelModes.flatMap(mode => [mode.intro ?? ""]),
        template.sellerCta
      ].filter(text => text.trim().length > 0)
      for (const line of lines) {
        const label = `${venue.slug}: ${line}`
        if (line.length < 20) {
          // A short label is a name the guide uses.
          expect(
            guide.toLowerCase().includes(line.toLowerCase()) ||
              guide.toLowerCase().includes(`${line.toLowerCase()}es`) ||
              guide.toLowerCase().includes(`${line.toLowerCase()}s`),
            label
          ).toBe(true)
        } else {
          expect(ownWording(line, guide), label).toBeGreaterThanOrEqual(0.5)
        }
      }
      // A tile stands in for a row, under a label the guide uses.
      const templateLabels = [
        "Race day",
        "Race weekend",
        "Track",
        "Laps and distance",
        "Nearest airport",
        "Tickets from",
        "Children"
      ]
      const rows = [
        ...venue.racePage!.atAGlance.rows,
        ...venue.circuitGuide!.atAGlance.rows
      ].map(row => row.label)
      for (const tile of template.tiles) {
        expect(
          rows.includes(tile.label) || templateLabels.includes(tile.label),
          `${venue.slug}: ${tile.label}`
        ).toBe(true)
      }
    }
  })

  it("keep fan-quoted prices out of the tiles and cards", () => {
    for (const venue of venues) {
      const shown = strings(venue.template).join("\n")
      // Every dollar figure is written with its currency, as the organiser does.
      expect(shown.replace(/US\$/g, ""), venue.slug).not.toContain("$")
      // Prices fans mentioned stay in the fan blocks.
      for (const priced of ["$125", "90 bucks"]) {
        expect(shown, `${venue.slug}: ${priced}`).not.toContain(priced)
      }
      if (venue.slug === PHOENIX_SLUG) {
        expect(shown).not.toContain("$50")
        expect(shown).not.toContain("$135")
      }
    }
  })

  it("place every named stand in a zone the venue itself names", () => {
    for (const venue of venues) {
      const seating = venue.template!.seating
      if (!seating) continue
      const zones = seating.zones.map(zone => zone.id)
      expect(new Set(zones).size, venue.slug).toBe(zones.length)
      expect(seating.pick, venue.slug).toBe("zone")
      expect(seating.stands.length, venue.slug).toBeGreaterThan(0)
      // The table is not called "Race Day" when the stands are not sold by day.
      expect(seating.tableTitle, venue.slug).toBeTruthy()
      for (const stand of seating.stands) {
        expect(
          stand.positionConfidence === "unmapped",
          `${venue.slug}: ${stand.name}`
        ).toBe(stand.zoneId === null)
        if (stand.zoneId) {
          expect(zones, `${venue.slug}: ${stand.name}`).toContain(stand.zoneId)
          expect(stand.positionConfidence).toBe("official")
        }
        for (const price of stand.prices) {
          expect(price.low, stand.name).toBeLessThanOrEqual(price.high!)
          expect(officialText(venue), `${venue.slug}: ${stand.name}`).toContain(
            price.text.replace(/^.*?: US\$/, "US$").split(" ")[0]
          )
        }
      }
    }
  })

  it("price each Long Beach stand only with figures its ticket row prints", () => {
    const venue = getBuiltIndyCarVenue(LONG_BEACH_SLUG)!
    const rows = blocks(venue)
      .flatMap(block => ("table" in block ? block.table.rows : []))
      .filter(row => row.includes("Reserved seats"))
    expect(rows.length).toBeGreaterThan(0)
    const figures = (text: string) => text.match(/US\$\d+/g) ?? []
    for (const stand of venue.template!.seating!.stands) {
      const number = stand.name.split(" ").at(-1)!
      const own = rows.filter(row =>
        new RegExp(`(?:^|[^\\d])${number}(?!\\d)`).test(row[2])
      )
      expect(own.length, stand.name).toBeGreaterThan(0)
      const printed = new Set(own.flatMap(row => figures(row.join(" "))))
      for (const figure of figures(stand.prices[0].text)) {
        expect(printed.has(figure), `${stand.name}: ${figure}`).toBe(true)
      }
      // Adult prices only set the range; juniors are named in the text.
      const adult = stand.prices[0]
      expect(printed.has(`US$${adult.low}`), stand.name).toBe(true)
      expect(printed.has(`US$${adult.high}`), stand.name).toBe(true)
    }
  })

  it("name only stands the guide names", () => {
    for (const venue of venues) {
      const seating = venue.template!.seating
      if (!seating) continue
      const whereToSit = strings(venue.racePage!.whereToSit)
        .join(" ")
        .toLowerCase()
      for (const stand of seating.stands) {
        for (const word of words(stand.name)) {
          expect(
            whereToSit.includes(word) ||
              whereToSit.includes(`${word}s`) ||
              /^\d+a?$/.test(word),
            `${venue.slug}: ${stand.name} (${word})`
          ).toBe(true)
        }
      }
    }
  })

  it("have no seating picker where the organiser has placed no stand", () => {
    expect(getBuiltIndyCarVenue(PHOENIX_SLUG)!.template!.seating).toBeNull()
    expect(getBuiltIndyCarVenue(BARBER_SLUG)!.template!.seating).toBeNull()
    for (const slug of [ST_PETERSBURG_SLUG, ARLINGTON_SLUG, LONG_BEACH_SLUG]) {
      expect(getBuiltIndyCarVenue(slug)!.template!.seating, slug).not.toBeNull()
    }
  })

  it("draw travel cards from the guide and hold photo and map places", () => {
    for (const venue of venues) {
      const template = venue.template!
      const ids = template.travelModes.map(mode => mode.id)
      expect(new Set(ids).size, venue.slug).toBe(ids.length)
      for (const mode of template.travelModes) {
        expect(
          mode.items.length,
          `${venue.slug}: ${mode.title}`
        ).toBeGreaterThan(0)
        // Every card item is a line of the circuit guide.
        for (const item of mode.items) {
          const text =
            typeof item === "string" ? item : `${item.lead} ${item.text}`
          expect(JSON.stringify(venue.circuitGuide), text).toContain(
            typeof item === "string" ? item : item.lead
          )
        }
      }
      for (const airport of template.airports) {
        expect(airport.code).toMatch(/^[A-Z]{3}$/)
        expect(
          JSON.stringify(venue.circuitGuide),
          `${venue.slug}: ${airport.code}`
        ).toContain(`(${airport.code})`)
      }
      // Distances the guide writes with a decimal under 5 miles are kept in
      // the guide's words, not re-converted.
      for (const area of template.stayAreas) {
        if (area.distanceKm !== null) {
          expect(
            JSON.stringify(venue.circuitGuide),
            `${venue.slug}: ${area.name}`
          ).toContain(`about ${area.distanceKm.toFixed(1)} km`)
        }
      }
      // No batch A photograph or map is cleared yet.
      expect(venue.photos, venue.slug).toEqual([])
      expect(template.mapKey, venue.slug).toEqual([])
    }
  })

  it("call the three street circuits street circuits, in the hero and on the page", () => {
    for (const venue of venues) {
      const type = circuitTypeForSlug(venue.slug)
      expect(type === "street", venue.slug).toBe(
        STREET_SLUGS.includes(venue.slug)
      )
      const track = venue.template!.tiles.find(tile => tile.label === "Track")!
      expect(track.value, venue.slug).toMatch(
        type === "street"
          ? /^Temporary street circuit, /
          : type === "oval"
            ? / oval$/
            : /^Road course, /
      )
    }
  })
})
