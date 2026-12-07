import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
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
import * as BARCELONA from "./circuit-de-barcelona-catalunya"
import * as IMS from "./indianapolis-motor-speedway"
import type { IndyCarBlock, IndyCarVenue } from "./types"

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/
const HTTPS = /^https:\/\//
const CHECKED_ON = "2026-12-07"
const IMS_SLUG = "indianapolis-motor-speedway"
const BARCELONA_SLUG = "circuit-de-barcelona-catalunya"
/** Batch A: the five venue guides built after Indianapolis and Barcelona. */
export const BATCH_A_SLUGS = [
  "streets-of-st-petersburg",
  "phoenix-raceway",
  "streets-of-arlington",
  "barber-motorsports-park",
  "streets-of-long-beach"
]
const BUILT_SLUGS = [IMS_SLUG, BARCELONA_SLUG, ...BATCH_A_SLUGS]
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

  it("keeps every venue but the seven built guides pending, with no facts", () => {
    expect(
      INDYCAR_VENUES.filter(venue => venue.status === "built").map(v => v.slug)
    ).toEqual([
      ...BATCH_A_SLUGS,
      IMS_SLUG,
      BARCELONA_SLUG
    ])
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
      for (const key of ["summary", "schedule", "tickets", "whereToSit", "whatToBring", "raceDayTips", "lastRace"] as const) {
        expect(racePage![key].title, `${slug} ${key}`).toBeTruthy()
        expect(racePage![key].blocks.length, `${slug} ${key}`).toBeGreaterThan(0)
      }
      for (const key of ["trackFacts", "gettingThere", "gettingAround", "whereToStay", "whereToSit"] as const) {
        expect(circuitGuide![key].title, `${slug} ${key}`).toBeTruthy()
        expect(circuitGuide![key].blocks.length, `${slug} ${key}`).toBeGreaterThan(0)
      }
      expect(circuitGuide!.faq.length, slug).toBeGreaterThanOrEqual(5)
    }
  })

  it("holds every built entry to the sourcing rules", () => {
    for (const venue of INDYCAR_VENUES) {
      expect(builtProblems(venue), venue.slug).toEqual([])
    }
  })

  it("checks every source page and tip on December 7, 2026", () => {
    for (const slug of BUILT_SLUGS) {
      const venue = getBuiltIndyCarVenue(slug)!
      for (const guide of [venue.racePage!, venue.circuitGuide!]) {
        expect(guide.sources.intro).toBe(
          "Official pages, checked December 7, 2026."
        )
        for (const item of guide.sources.items) {
          for (const segment of item.text) {
            if (typeof segment !== "string") {
              expect(segment.checkedOn, segment.url).toBe(CHECKED_ON)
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
  const find = (kind: string) =>
    blocksOf(venue).filter(block => kind in block)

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
    expect(race.faq.find(item => item.question === "Can I bring a cooler?")?.answer).toBe(
      `Yes, up to ${IMS.IMS_COOLER_SIZE_TEXT}. No glass. Coolers aren't allowed in the Carb Day concert pit.`
    )
    expect(race.fansSay).toMatchObject(IMS.IMS_FAN_BLOCK_TEXT)
    expect(race.fansSay.cards).toHaveLength(7)
    expect(circuit.fansSay).toMatchObject(IMS.IMS_ROAD_COURSE_FAN_BLOCK_TEXT)
  })

  it("shows the Open Test line only while the flag is on", () => {
    const days = find("days").flatMap(block => ("days" in block ? block.days : []))
    const openTest = days.find(day => day.items.some(item => item.text === IMS.IMS_OPEN_TEST_TEXT))
    expect(Boolean(openTest)).toBe(IMS.SHOW_IMS_OPEN_TEST_ON_RACE_PAGE)
    expect(days.map(day => day.date)).toEqual([...days.map(day => day.date)].sort())
  })

  it("describes the grandstands by price window and seat facts, never by view", () => {
    const stands = find("stands").flatMap(block => ("stands" in block ? block.stands : []))
    expect(stands).toHaveLength(13)
    expect(stands.map(stand => stand.prices.map(price => price.label))).toEqual(
      stands.map(() => ["Oct 28–Jan 3", "Jan 4–Feb 28", "Mar 1–May 30"])
    )
    expect(stands.map(stand => stand.name)).toContain("South Vista")
    expect(text).not.toMatch(/View: |Sun: |best view|great view/i)
    const labels = race.atAGlance.rows.map(row => row.label)
    expect(labels).toContain("Official name")
    expect(circuit.atAGlance.rows.map(row => row.label)).toContain("Official names")
  })

  it("points race-day tips only at the speedway's own pages, dated", () => {
    const tips = find("tips").flatMap(block => ("tips" in block ? block.tips : []))
    expect(tips).toHaveLength(7)
    for (const tip of tips) {
      expect(tip.sourceUrl).toMatch(/^https:\/\/www\.indianapolismotorspeedway\.com\//)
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
    const tables = blocksOf(venue).flatMap(block => ("table" in block ? [block.table] : []))
    expect(tables).toHaveLength(1)
    expect(tables[0].rows.map(row => `${row[0]}: ${row[1]}`)).toEqual([
      "El Mirador: €95",
      "La Recta Principal: €115",
      "L'Estadi: €145"
    ])
    expect(blocksOf(venue).some(block => "stands" in block)).toBe(false)
    expect(text).not.toMatch(/€125|€165|Tribuna Principal|Pelouse|Motorsport\.com/)
    expect(text).not.toMatch(/\b\d:\d{2}\.\d{3}\b/)
    const paddock = blocksOf(venue)
      .flatMap(block => ("list" in block ? block.list.items : []))
      .find(item => item === BARCELONA.BARCELONA_PADDOCK_PASS_TEXT)
    expect(paddock).toBe("From €95. Launch offer of up to 25% off, with limited availability.")
  })

  it("uses the one distance line wherever it says how far the circuit is", () => {
    const distance = BARCELONA.BARCELONA_CITY_DISTANCE_TEXT
    expect(distance).toMatch(/^About \d+–\d+ km \(\d+–\d+ miles\)$/)
    const raceRows = race.atAGlance.rows.filter(row => row.label === "Distance from Barcelona")
    const circuitRows = circuit.atAGlance.rows.filter(row => row.label === "Distance from Barcelona")
    expect(raceRows).toEqual([{ label: "Distance from Barcelona", text: distance, wide: true }])
    expect(circuitRows[0].text).toBe(distance)
    expect(race.faq.find(item => item.question === "How far is the circuit from Barcelona?")?.answer).toBe(
      `${distance}. See Getting there below.`
    )
    expect(circuit.faq.find(item => item.question === "How far is the circuit from Barcelona?")?.answer).toBe(
      `${distance}.`
    )
    const intro = circuit.gettingThere.blocks[0]
    expect("paragraphs" in intro && intro.paragraphs[0]).toBe(
      `The circuit is ${distance.charAt(0).toLowerCase()}${distance.slice(1)} from Barcelona. IndyCar's site says 25 km. The circuit's official access page says 32 km. A map route from the city centre is 27.7 km, about 28 minutes by car in free-flowing traffic.`
    )
  })

  it("has no fan reports yet and says so", () => {
    expect(race.fansSay.cards).toEqual([])
    expect(race.fansSay.footer).toBeUndefined()
    expect(circuit.fansSay ?? null).toBeNull()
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
    for (const file of [
      "streets-of-st-petersburg.ts",
      "phoenix-raceway.ts",
      "streets-of-arlington.ts",
      "barber-motorsports-park.ts",
      "streets-of-long-beach.ts"
    ]) {
      expect(names).toContain(file)
    }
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
      expect(text).not.toMatch(/commons\.wikimedia|upload\.wikimedia|\.webp|"src"/)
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
    expect(getBuiltIndyCarVenue(FIXTURE_VENUE.slug, registry)).toBe(FIXTURE_VENUE)
    expect(getBuiltIndyCarVenue("unknown", registry)).toBeNull()
    expect(getBuiltIndyCarVenue(null, registry)).toBeNull()
  })

  it("reads the circuit slug from a hub path", () => {
    expect(circuitSlugFromHubPath("/circuits/road-america")).toBe("road-america")
    expect(circuitSlugFromHubPath("/circuits/road-america#indycar")).toBe("road-america")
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
    expect(getBuiltIndyCarVenueForRace({ ...race, seriesSlug: "f1" }, registry)).toBeNull()
    expect(getBuiltIndyCarVenueForRace({ ...race, season: 2026 }, registry)).toBeNull()
    expect(
      getBuiltIndyCarVenueForRace({ ...race, circuitHubPath: "/circuits/other-circuit" }, registry)
    ).toBeNull()
    expect(getBuiltIndyCarVenueForRace({ ...race, circuitHubPath: null }, registry)).toBeNull()
  })

  it("finds every built venue's real 2027 IndyCar race", () => {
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
              text: [{ text: "x", url: "https://example.com", checkedOn: "May 2027" }]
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
    expect(builtProblems({ ...FIXTURE_VENUE, racePage: null, circuitGuide: null })).toContain(
      `${FIXTURE_SLUG}: no guide`
    )
  })
})
