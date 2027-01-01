import { usReaderMarkup } from "@/lib/units/reader-markup"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, onTestFinished, vi } from "vitest"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

// Circuits to treat as having no photograph on file, for the tests of the
// fallbacks behind the photograph.
const unpicturedCircuits = vi.hoisted(() => new Set<string>())
vi.mock("@/data/circuit-photos", async importOriginal => {
  const actual = await importOriginal<typeof import("@/data/circuit-photos")>()
  const findCircuitPhoto: typeof actual.findCircuitPhoto = (slug, slot) =>
    unpicturedCircuits.has(slug) ? null : actual.findCircuitPhoto(slug, slot)
  return { ...actual, findCircuitPhoto }
})
import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import { RacePhotoCredit } from "@/components/races/race-photo-credit"
import {
  CIRCUIT_PHOTOS,
  circuitPhotoSrc,
  findCircuitPhoto,
  type CircuitPhotoSlot
} from "@/data/circuit-photos"
import { RACE_CARD_PHOTOS } from "@/data/race-card-photos"
import {
  IMAGE_CREDIT_PHOTOS,
  circuitCreditName,
  photographFileKey
} from "@/lib/image-credits"
import { creditNotesCrop, raceCardPhotoCredit } from "@/lib/race-series-image"
import { slugify } from "@/lib/series"
import { houseCreditHtml } from "@/lib/circuit-photo-credit"
import type { SelectGrandstand } from "@/db/schema"
import type { HubCircuit, HubSeries } from "@/lib/circuit-hubs"
import { listCircuitTravelContentSlugs } from "@/lib/circuit-travel-content"
import {
  buildCircuitHub,
  CIRCUIT_HUB_FAQ_QUESTIONS,
  circuitHubHasGettingThere,
  circuitHubHasTravelSection,
  circuitHubSeo,
  isCircuitHubStub,
  type CircuitHubInput,
  type HubRaceInput
} from "./circuit-hub-data"

const NOW = new Date("2026-11-28T12:00:00.000Z")
const STAMP = new Date("2026-01-01T00:00:00.000Z")

const F1: HubSeries = { slug: "f1", name: "Formula 1", sortOrder: 0 }
const MOTOGP: HubSeries = { slug: "motogp", name: "MotoGP", sortOrder: 2 }
const WEC: HubSeries = { slug: "wec", name: "WEC", sortOrder: 4 }

function circuit(overrides: Partial<HubCircuit> = {}): HubCircuit {
  return {
    series: [F1],
    id: "circuit-1",
    name: "Yas Marina Circuit",
    location: "Yas Island",
    country: "United Arab Emirates",
    latitude: "24.4672000",
    longitude: "54.6031000",
    imageUrl: null,
    trackMapUrl: null,
    timezoneId: "Asia/Dubai",
    timezoneName: null,
    openf1Key: null,
    openf1ShortName: null,
    websiteUrl: "https://www.yasmarinacircuit.com/",
    createdAt: STAMP,
    updatedAt: STAMP,
    ...overrides
  }
}

function race(overrides: Partial<HubRaceInput> = {}): HubRaceInput {
  return {
    id: "race-2027",
    name: "Abu Dhabi Grand Prix 2027",
    slug: "abu-dhabi-grand-prix-2027-f1-2027",
    season: 2027,
    date: "2027-12-05T00:00:00.000Z",
    weekend_start: "2027-12-03T00:00:00.000Z",
    weekend_end: "2027-12-05T00:00:00.000Z",
    status: "upcoming",
    is_sprint_weekend: false,
    series: { slug: "f1", name: "Formula 1" },
    ...overrides
  }
}

function stand(): SelectGrandstand {
  return {
    id: "stand-1",
    circuitId: "circuit-1",
    name: "Main Grandstand",
    slug: "main-grandstand",
    description: null,
    viewRating: 4,
    covered: true,
    hasBigScreen: false,
    priceTier: "mid",
    typicalPrice: null,
    priceCurrency: "GBP",
    bestFor: "Pit lane",
    pros: null,
    cons: null,
    viewsOf: null,
    sunExposure: "shaded",
    imageUrl: null,
    createdAt: STAMP,
    updatedAt: STAMP
  }
}

function airport(): CircuitHubInput["locations"][number] {
  return {
    id: "airport-1",
    circuitId: "circuit-1",
    type: "airport",
    name: "Zayed International Airport",
    description: "Airport code: AUH",
    address: null,
    placeId: null,
    latitude: "24.4330000",
    longitude: "54.6511000",
    distanceFromCircuit: "8.00",
    transferTime: "About 15 minutes",
    airportCode: "AUH",
    timezone: null,
    createdAt: STAMP,
    updatedAt: STAMP
  }
}

const TRANSPORT: CircuitHubInput["transport"] = [
  {
    id: "t-public",
    type: "public_transport",
    name: "public_transport",
    description: JSON.stringify({
      options: ["Buses run to Yas Island."]
    })
  },
  {
    id: "t-parking",
    type: "parking",
    name: "parking",
    description: "Parking must be booked in advance."
  },
  { id: "t-broken", type: "taxi", name: "taxi", description: '["raw"]' }
]

function input(overrides: Partial<CircuitHubInput> = {}): CircuitHubInput {
  return {
    circuit: circuit(),
    races: [race()],
    grandstands: [stand()],
    locations: [airport()],
    transport: TRANSPORT,
    now: NOW,
    ...overrides
  }
}

function bare(): CircuitHubInput {
  return input({
    circuit: circuit({
      name: "Example Circuit",
      latitude: "0",
      longitude: "0",
      websiteUrl: null
    }),
    races: [],
    grandstands: [],
    locations: [],
    transport: []
  })
}

function render(value: CircuitHubInput) {
  const hub = buildCircuitHub(value)
  const html = usReaderMarkup(
    renderToStaticMarkup(createElement(CircuitHubView, { hub }))
  )
  return { hub, html }
}

function decode(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
}

function jsonLd(html: string): Array<Record<string, any>> {
  return [
    ...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
    )
  ].map(match => JSON.parse(match[1]))
}

const matches = (html: string, pattern: RegExp) =>
  [...html.matchAll(pattern)].map(match => match[1])

describe("circuit hub with data", () => {
  const { hub, html } = render(input())

  it("renders every section with data, in the agreed order, under stable ids", () => {
    const ids = [
      "key-facts",
      "races",
      "tickets",
      "seating",
      "getting-there",
      "getting-around",
      "where-to-stay",
      "fan-tips",
      "know-before-you-go",
      "faq",
      "sources"
    ]
    expect(hub.sections.map(section => section.id)).toEqual(ids)
    expect(matches(html, /<h2 id="([^"]+)"/g)).toEqual(ids)
    expect(matches(html, /<section aria-labelledby="([^"]+)"/g)).toEqual([
      "hero",
      ...ids
    ])
    expect(html).toMatch(/<span id="getting-around-on-race-weekend"/)
    expect(html).toContain("Getting around on race weekend")
    expect(matches(html, /<h3 id="([^"]+)"/g)).toEqual([
      "grandstands",
      "leaving",
      "what-to-bring"
    ])
    expect(matches(html, /<h1 id="([^"]+)"/g)).toEqual(["hero"])
    expect(html.match(/<h1\b/g)).toHaveLength(1)
  })

  it("links only rendered ids from the page and keeps ids unique", () => {
    const ids = matches(html, /\sid="([^"]+)"/g)
    expect(new Set(ids).size).toBe(ids.length)
    for (const target of matches(html, /href="#([^"]+)"/g)) {
      expect(ids).toContain(target)
    }
    for (const faq of hub.faqs) {
      expect(ids).toContain(faq.sectionId)
    }
    expect(
      hub.faqs.find(faq => faq.question === CIRCUIT_HUB_FAQ_QUESTIONS.carFree)
    ).toBeUndefined()
    expect(
      hub.faqs.find(faq => faq.question === CIRCUIT_HUB_FAQ_QUESTIONS.leaving)
        ?.sectionId
    ).toBe("leaving")
  })

  it("answers the key facts from the rows, with a dated ticket status", () => {
    expect(hub.keyFacts.map(fact => fact.term)).toEqual([
      "Next Formula 1 race",
      "Formula 1 tickets",
      "Formula 1 official seller",
      "Nearest airport"
    ])
    expect(html).toContain('href="/races/abu-dhabi-grand-prix-2027-f1-2027"')
    expect(html).toMatch(/checked [A-Z][a-z]+ \d{1,2}, 2026/)
    expect(hub.keyFacts[3].text).toBe(
      "Zayed International, Abu Dhabi (AUH), about 9 miles (15 km) from the circuit"
    )
    expect(
      hub.keyFacts.find(fact => fact.term === "Getting there")
    ).toBeUndefined()
    expect(html).toContain("10 minutes by taxi, according to the circuit")
  })

  it("keeps FAQ JSON-LD character-identical to the visible text", () => {
    const page = jsonLd(html).find(data => data["@type"] === "FAQPage")!
    const structured = page.mainEntity.map((entry: any) => [
      entry.name,
      entry.acceptedAnswer.text
    ])
    const questions = matches(html, /<dt class="font-semibold">(.*?)<\/dt>/g)
    const answers = matches(html, /<p data-faq-answer="">(.*?)<\/p>/g)
    const visible = questions.map((question, index) => [
      decode(question),
      decode(answers[index])
    ])
    expect(visible).toHaveLength(hub.faqs.length)
    expect(structured).toEqual(visible)
    expect(hub.faqs.map(faq => faq.question)).toEqual([
      CIRCUIT_HUB_FAQ_QUESTIONS.leaving,
      CIRCUIT_HUB_FAQ_QUESTIONS.tickets,
      CIRCUIT_HUB_FAQ_QUESTIONS.bag
    ])
  })

  it("emits breadcrumb, place, lists and FAQ structured data", () => {
    const data = jsonLd(html)
    expect(data.map(entry => entry["@type"])).toEqual([
      "BreadcrumbList",
      "Place",
      "ItemList",
      "ItemList",
      "FAQPage"
    ])
    expect(data[0].itemListElement.map((item: any) => item.name)).toEqual([
      "Home",
      "Circuits",
      "Yas Marina Circuit"
    ])
    expect(data[1].address).toEqual({
      "@type": "PostalAddress",
      addressLocality: "Yas Island",
      addressCountry: "United Arab Emirates"
    })
    expect(data[3].itemListElement[0].url).toMatch(
      /\/circuits\/yas-marina-circuit\/grandstands#grandstand-main-grandstand$/
    )
  })

  it("prints no raw keys, JSON, citation marks or unsafe links", () => {
    const text = html.replace(/<script[\s\S]*?<\/script>/g, "")
    expect(text).not.toMatch(/public_transport|\{&quot;|\[&quot;/)
    expect(text).not.toContain("Airport code")
    expect(text).not.toMatch(/\[L?\d+\]/)
    expect(text).not.toMatch(/coming soon|\/go\/|\/api\/redirect/i)
    for (const href of matches(text, /<a [^>]*href="([^"]+)"/g)) {
      expect(href).toMatch(/^(https:\/\/|\/|#)/)
    }
    for (const source of hub.sources) {
      expect(source.url).toMatch(/^https:\/\//)
    }
  })

  it("describes the page from its data", () => {
    const seo = circuitHubSeo(hub)
    expect(seo.title).toBe(
      "Yas Marina Circuit: race dates, ticket status and where to sit | PitLane Travel"
    )
    expect(seo.description).toContain("Next: Abu Dhabi Grand Prix 2027,")
  })
})

describe("circuit hub without data", () => {
  it("renders the hero alone: no headings, stubs, nav or FAQ markup", () => {
    const { hub, html } = render(bare())
    expect(hub.sections).toEqual([])
    expect(html.match(/<h1\b/g)).toHaveLength(1)
    expect(html).not.toMatch(/<h2|<h3|On this page|<img|coming soon/i)
    expect(jsonLd(html).map(data => data["@type"])).toEqual([
      "BreadcrumbList",
      "Place"
    ])
    expect(jsonLd(html)[1].geo).toBeUndefined()
  })

  it("renders only the subsections that have rows", () => {
    const { html } = render({ ...bare(), locations: [airport()] })
    expect(matches(html, /<h2 id="([^"]+)"/g)).toEqual([
      "key-facts",
      "getting-there"
    ])
    expect(matches(html, /<h3 id="([^"]+)"/g)).toEqual([
      "airports",
      "transfers"
    ])
  })
})

describe("circuit hub transport", () => {
  it("leaves out quoted prices, which carry no check date", () => {
    const { html } = render({
      ...bare(),
      transport: [
        {
          id: "t-priced",
          type: "shuttle",
          name: "shuttle",
          description: "Shuttles cost AED 20.",
          options: ["Buses leave from the mall.", "A day pass is €15."]
        }
      ]
    })
    expect(html).toContain("Buses leave from the mall.")
    expect(html).not.toMatch(/AED 20|€15/)
  })
})

describe("circuit hub races", () => {
  it("lists every series soonest first and leaves out cancelled races", () => {
    const { hub } = render(
      input({
        circuit: circuit({ series: [F1, WEC] }),
        races: [
          race(),
          race({
            id: "wec",
            name: "Example 8 Hours",
            slug: "example-8-hours-wec-2027",
            date: "2027-03-01T00:00:00.000Z",
            weekend_start: null,
            weekend_end: null,
            series: { slug: "wec", name: "WEC" }
          }),
          race({ id: "off", slug: "cancelled-race", status: "cancelled" }),
          race({
            id: "done",
            name: "Earlier Race",
            slug: "earlier-race-2026",
            season: 2026,
            date: "2026-03-01T00:00:00.000Z",
            weekend_start: null,
            weekend_end: null,
            status: "completed"
          })
        ]
      })
    )
    expect(hub.upcomingRaces.map(entry => entry.id)).toEqual([
      "wec",
      "race-2027"
    ])
    expect(hub.finishedRaces.map(entry => entry.title)).toEqual([
      "Earlier Race 2026"
    ])
    expect(hub.hero.nextRaces.map(entry => entry.id)).toEqual([
      "wec",
      "race-2027"
    ])
  })

  it("keeps the previous season linked when a new calendar year starts", () => {
    const { hub, html } = render(
      input({
        now: new Date("2027-01-01T00:00:00.000Z"),
        races: [
          race({
            id: "past-2026",
            name: "Earlier Race 2026",
            slug: "earlier-race-2026",
            season: 2026,
            date: "2026-03-01T00:00:00.000Z",
            weekend_start: null,
            weekend_end: null,
            status: "completed"
          }),
          race({
            id: "past-2025",
            name: "Much Earlier Race 2025",
            slug: "much-earlier-race-2025",
            season: 2025,
            date: "2025-03-01T00:00:00.000Z",
            weekend_start: null,
            weekend_end: null,
            status: "completed"
          })
        ]
      })
    )

    expect(hub.finishedRaces.map(entry => entry.id)).toEqual(["past-2026"])
    expect(hub.sections.map(section => section.id)).toContain("races")
    expect(html).toContain('href="/races/earlier-race-2026"')
    expect(html).not.toContain('href="/races/much-earlier-race-2025"')
  })
})

/** A circuit with no licensed photograph in the repository. */
const unphotographed = (imageUrl: string) =>
  circuit({ name: "Example Circuit", imageUrl })

/** A race whose slug has no licensed race-card photograph. */
const unphotographedRaces = [race({ slug: "example-grand-prix-2027-f1-2027" })]

describe("circuit hub stored photograph", () => {
  it("stays hidden when no credit is recorded for the stored image", () => {
    const { hub, html } = render(
      input({
        circuit: unphotographed("https://example.com/yas.jpg"),
        races: unphotographedRaces
      })
    )
    expect(hub.hero.image).toBeNull()
    expect(html).not.toContain("<img")
  })

  it("shows a credited image with the credit beside it", () => {
    const { hub, html } = render(
      input({
        circuit: unphotographed("/images/race-cards/zandvoort-circuit.webp"),
        races: unphotographedRaces
      })
    )
    expect(hub.hero.image?.kind).toBe("stored")
    expect(html).toContain('aria-label="Photo credit"')
    expect(html).toContain("Aerial view of Circuit Zandvoort")
  })

  it("skips a race card that shows racing rather than the venue", () => {
    const { hub, html } = render(
      input({
        circuit: unphotographed("/images/race-cards/sachsenring-motogp.webp"),
        races: unphotographedRaces
      })
    )
    expect(hub.hero.image).toBeNull()
    expect(html).not.toContain("sachsenring-motogp")
  })

  it("gives every circuit with a racing race card a venue photograph", () => {
    for (const slug of [
      "autodromo-internazionale-del-mugello",
      "autodromo-oscar-y-juan-galvez",
      "automotodrom-brno",
      "bugatti-circuit",
      "circuit-ricardo-tormo",
      "circuito-de-jerez-angel-nieto",
      "misano-world-circuit-marco-simoncelli",
      "motorland-aragon",
      "sachsenring",
      "tempelhof-airport-street-circuit",
      "tokyo-street-circuit"
    ]) {
      expect(findCircuitPhoto(slug, "photo-hero")?.alt).toBeTruthy()
    }
    expect(RACE_CARD_PHOTOS.filter(entry => entry.raceAction)).toHaveLength(1)
  })

  it("gives structured data the absolute URL of a stored site path", () => {
    const { html } = render(
      input({
        circuit: unphotographed("/images/race-cards/suzuka-formula-1.webp"),
        races: unphotographedRaces
      })
    )
    const place = jsonLd(html).find(data => data["@type"] === "Place")!
    expect(place.image).toBe(
      "https://www.pitlanetravel.com/images/race-cards/suzuka-formula-1.webp"
    )
  })

  const venue = (
    series: HubSeries[],
    slugs: Array<[HubSeries, string]>,
    imageUrl: string | null = "/images/race-cards/istanbul-park-formula-1.webp"
  ) =>
    buildCircuitHub(
      input({
        circuit: circuit({ name: "Example Circuit", series, imageUrl }),
        races: slugs.map(([entry, slug]) =>
          race({ id: slug, slug, series: entry })
        )
      })
    ).hero.image?.src ?? null

  it("shows another series its own photograph, never the stored F1 one", () => {
    expect(venue([MOTOGP], [[MOTOGP, "some-motogp-race"]])).toBeNull()
    expect(
      venue([MOTOGP], [[MOTOGP, "grand-prix-of-indonesia-2027-motogp-2027"]])
    ).toBe("/images/race-cards/mandalika-motogp.webp")
  })

  it("keeps other series' photographs off a Formula 1 venue", () => {
    expect(
      venue(
        [F1, MOTOGP],
        [
          [F1, "some-f1-race"],
          [MOTOGP, "grand-prix-of-indonesia-2027-motogp-2027"]
        ],
        null
      )
    ).toBeNull()
  })

  it("skips a car photograph that names no venue", () => {
    const formulaE = { slug: "formula-e", name: "Formula E", sortOrder: 1 }
    expect(
      venue([formulaE], [[formulaE, "sanya-e-prix-2027-formula-e-2027"]])
    ).toBeNull()
  })

  it("shows the credited venue photographs on the Formula E circuit hub", () => {
    const formulaE = { slug: "formula-e", name: "Formula E", sortOrder: 1 }
    expect(
      venue([formulaE], [[formulaE, "austin-e-prix-2027-formula-e-2027"]])
    ).toBe("/images/race-cards/austin-cota-tower-view.webp")
    expect(
      venue([formulaE], [[formulaE, "miami-e-prix-2027-formula-e-2027"]])
    ).toBe("/images/race-cards/miami-hard-rock-stadium-exterior.webp")
  })
})

describe("circuit hub series labelling", () => {
  const motogpRace = race({
    id: "motogp",
    name: "Grand Prix of Qatar 2027",
    slug: "grand-prix-of-qatar-2027-motogp-2027",
    date: "2027-03-07T00:00:00.000Z",
    weekend_start: null,
    weekend_end: null,
    series: MOTOGP
  })
  const wecRace = race({
    id: "wec",
    name: "Example 8 Hours 2027",
    slug: "example-8-hours-2027-wec-2027",
    date: "2027-04-01T00:00:00.000Z",
    weekend_start: null,
    weekend_end: null,
    series: WEC
  })

  it("shows no Formula 1 seating, tips or guide where only others race", () => {
    // Stored under a circuit name that has Formula 1 tips and a guide.
    const { hub, html } = render(
      input({
        circuit: circuit({ series: [MOTOGP] }),
        races: [
          motogpRace,
          race({
            id: "old",
            slug: "old-f1-race",
            season: 2025,
            status: "completed"
          })
        ],
        transport: [
          ...TRANSPORT,
          {
            id: "t-f1",
            type: "shuttle",
            name: "shuttle",
            description: "Free shuttles run on Formula 1 weekends."
          }
        ]
      })
    )
    expect(hub.seating).toBeNull()
    expect(hub.fanTips).toBeNull()
    expect(hub.leaving).toBeNull()
    expect(hub.whatToBring).toBeNull()
    expect(hub.hero.guideHref).toBeNull()
    expect(html).not.toMatch(
      /grandstand|fan reports|where to sit|Formula 1 seating/i
    )
    expect(hub.hero.guideHref).toBeNull()
    expect(html).toContain("Series: MotoGP")
    expect(hub.keyFacts.map(fact => fact.term).slice(0, 3)).toEqual([
      "Next MotoGP race",
      "MotoGP tickets",
      "MotoGP official seller"
    ])
    expect(html).toContain('href="https://tickets.lcsc.qa/"')
    const seo = circuitHubSeo(hub)
    expect(`${seo.title} ${seo.description}`).not.toMatch(
      /where to sit|seating|fan tips|Formula 1/i
    )
    expect(seo.description).toContain("Series: MotoGP.")
  })

  it("labels Formula 1 content where series share a venue", () => {
    const { hub, html } = render(
      input({
        circuit: circuit({ series: [F1, MOTOGP, WEC] }),
        races: [race(), wecRace, motogpRace]
      })
    )
    expect(hub.seating?.note).toBe(
      "These grandstand notes describe Formula 1 seating. They are not a seating guide for other series racing here (MotoGP, WEC)."
    )
    expect(html).toContain("1 Formula 1 grandstand compared")
    expect(html).toContain(">Formula 1 grandstands</h3>")
    expect(html).toContain(">Formula 1 fan tips</h2>")
    expect(html).toContain("These rules are for the Formula 1 weekend.")
    expect(hub.transportNote).not.toBeNull()
    expect(hub.hero.nextRaces.map(entry => entry.id)).toEqual([
      "motogp",
      "wec",
      "race-2027"
    ])
    // One next race per series, Formula 1 first. No ticket row without data.
    expect(
      hub.keyFacts
        .map(fact => fact.term)
        .filter(term => /race|ticket/.test(term))
    ).toEqual([
      "Next Formula 1 race",
      "Formula 1 tickets",
      "Next MotoGP race",
      "MotoGP tickets",
      "Next WEC race"
    ])
    const tickets = hub.faqs.find(
      faq => faq.question === CIRCUIT_HUB_FAQ_QUESTIONS.tickets
    )!
    expect(tickets.answer).toMatch(
      /Abu Dhabi Grand Prix 2027 \(Formula 1\).*Grand Prix of Qatar 2027 \(MotoGP\)/
    )
    expect(tickets.answer).not.toContain("8 Hours")
    expect(circuitHubSeo(hub).title).toBe(
      "Yas Marina Circuit: race dates, ticket status and Formula 1 seating | PitLane Travel"
    )
  })
})

describe("circuit hub seating order", () => {
  const tied = (id: string, name: string): SelectGrandstand => ({
    ...stand(),
    id,
    slug: id,
    name,
    viewRating: 4
  })
  const stands: SelectGrandstand[] = [
    tied("stand-north", "North Grandstand"),
    tied("stand-south", "South Grandstand"),
    tied("stand-main", "Main Grandstand"),
    {
      ...stand(),
      id: "stand-pit-wall",
      slug: "stand-pit-wall",
      name: "Pit Wall",
      viewRating: 2
    }
  ]
  const order = (rows: readonly SelectGrandstand[]) =>
    buildCircuitHub(input({ grandstands: rows })).seating?.stands.map(
      entry => entry.id
    )

  it("lists stands that share a view rating in one order, whichever way the database returns them", () => {
    expect(order(stands)).toEqual([
      "stand-main",
      "stand-north",
      "stand-south",
      "stand-pit-wall"
    ])
    expect(order([...stands].reverse())).toEqual(order(stands))
    expect(order([stands[2], stands[3], stands[0], stands[1]])).toEqual(
      order(stands)
    )
  })
})

describe("circuit hub licensed hero", () => {
  const { hub, html } = render(
    input({
      circuit: circuit({
        name: "Albert Park Circuit",
        imageUrl: "/images/race-cards/formula-e-car.webp"
      })
    })
  )
  const base = "/images/circuits/albert-park-circuit/photo-hero"

  it("is preferred over the stored circuit image", () => {
    expect(hub.hero.image).toMatchObject({
      kind: "licensed",
      src: `${base}-1200.webp`,
      width: 1200,
      height: 675,
      alt: "Albert Park Circuit"
    })
    expect(html).not.toContain("formula-e-car")
  })

  it("offers every width in the srcset", () => {
    expect(hub.hero.image).toMatchObject({
      srcSet: `${base}-768.webp 768w, ${base}-1200.webp 1200w, ${base}-1800.webp 1800w`
    })
  })

  it("uses the absolute 1200w file in structured data", () => {
    const place = jsonLd(html).find(data => data["@type"] === "Place")!
    expect(place.image).toBe(`https://www.pitlanetravel.com${base}-1200.webp`)
  })
})

describe("circuit hub body photographs", () => {
  const name = "Silverstone Circuit"
  const slug = "silverstone-circuit"
  const { hub, html } = render(
    input({
      circuit: circuit({ name }),
      grandstands: [
        { ...stand(), id: "photo", name: "Becketts", slug: "becketts" },
        { ...stand(), id: "none", name: "Unpictured", slug: "unpictured" }
      ]
    })
  )
  // The track map is a drawing with its own data credit, not a photograph.
  const images = [...html.matchAll(/<img\b[^>]*>/g)]
    .map(match => match[0])
    .filter(tag => !tag.includes("data-track-map-src"))
  const attribute = (tag: string, key: string) =>
    decode(tag.match(new RegExp(`\\s${key}="([^"]*)"`, "i"))?.[1] ?? "")
  const slots: CircuitPhotoSlot[] = [
    "photo-hero",
    "photo-overview",
    "photo-stand-becketts",
    "photo-getting-there"
  ]
  const photos = slots.map(slot => findCircuitPhoto(slug, slot)!)

  it("places each photograph in page order with plain alt text", () => {
    expect(images.map(tag => attribute(tag, "alt"))).toEqual([
      "The Silverstone Wing building seen across the infield under a blue sky.",
      `${name} overview`,
      `Becketts at ${name}`,
      `Travelling to ${name}`
    ])
    expect(html.indexOf('id="key-facts"')).toBeLessThan(
      html.indexOf(`alt="${name} overview"`)
    )
    const start = html.indexOf('<h2 id="getting-there"')
    expect(start).toBeGreaterThan(-1)
    const rest = html.slice(start)
    const nextHeading = rest.indexOf("<h2 ", 1)
    const gettingBlock = nextHeading === -1 ? rest : rest.slice(0, nextHeading)
    expect(gettingBlock).toContain("<img")
    expect(gettingBlock).toContain(`Travelling to ${name}`)
  })

  it("loads only the hero eagerly and sizes every image", () => {
    expect(images.map(tag => attribute(tag, "loading"))).toEqual([
      "eager",
      "lazy",
      "lazy",
      "lazy"
    ])
    expect(images.map(tag => attribute(tag, "fetchpriority"))).toEqual([
      "high",
      "",
      "",
      ""
    ])
    for (const tag of images) {
      expect(attribute(tag, "decoding")).toBe("async")
      expect(Number(attribute(tag, "width"))).toBeGreaterThan(0)
      expect(Number(attribute(tag, "height"))).toBeGreaterThan(0)
      expect(attribute(tag, "sizes")).not.toBe("")
    }
    expect(attribute(images[1], "srcSet")).toBe(
      `/images/circuits/${slug}/photo-overview-800.webp 800w, /images/circuits/${slug}/photo-overview-1200.webp 1200w`
    )
    expect(attribute(images[2], "sizes")).toBe("320px")
  })

  it("credits every photograph beneath it and again under Sources", () => {
    const captions = matches(
      html,
      /<div[^>]*class="photo-attribution-panel"[^>]*>(.*?)<\/div>/g
    )
    const sources = html.slice(html.indexOf('<h2 id="sources"'))
    const listed = sources.slice(sources.indexOf("Photo credits</h3>"))
    expect(captions).toHaveLength(photos.length)
    expect(hub.photoCredits).toHaveLength(photos.length)
    photos.forEach((photo, index) => {
      const caption = decode(captions[index])
      expect(caption.split(`>${photo.licence}</a>`)).toHaveLength(2)
      for (const text of [captions[index], listed]) {
        const html = decode(text)
        expect(html).toContain(houseCreditHtml(photo.creditHtml))
        expect(html).toContain(`href="${photo.sourcePageUrl}"`)
        expect(html).toContain(`>${photo.author}</a>`)
        expect(html).toContain(`href="${photo.licenceUrl}"`)
        expect(html).toContain(`>${photo.licence}</a>`)
      }
    })
  })

  it("draws the track map once, lazily, with its map data credit", () => {
    const maps = [...html.matchAll(/<img\b[^>]*data-track-map-src[^>]*>/g)]
    expect(maps).toHaveLength(1)
    expect(attribute(maps[0][0], "alt")).toBe(`${name} track map`)
    expect(attribute(maps[0][0], "loading")).toBe("lazy")
    const figure = html.slice(html.indexOf("data-hub-track-map"))
    expect(figure.slice(0, figure.indexOf("</figure>"))).toContain(
      "data-track-map-credit"
    )
  })

  it("shows nothing for a stand without a photograph", () => {
    expect(findCircuitPhoto(slug, "photo-stand-unpictured")).toBeNull()
    expect(hub.seating?.stands.map(entry => entry.photo !== null)).toEqual([
      true,
      false
    ])
    expect(html).not.toMatch(/photo-stand-unpictured|Unpictured at/)
  })

  it("adds no travel photograph or section without travel data", () => {
    const { hub, html } = render({
      ...bare(),
      circuit: circuit({ name: "Example Circuit" })
    })
    expect(hub.gettingTherePhoto).toBeNull()
    expect(hub.travel).toBeNull()
    expect(html).not.toContain("photo-getting-there")
    expect(hub.sections.map(section => section.id)).not.toContain(
      "getting-there"
    )
    expect(hub.sections.map(section => section.id)).not.toContain(
      "where-to-stay"
    )
  })
})

describe("licensed photograph catalogue", () => {
  it("keys Portimão and Sepang to the hub slugs and omits dropped stands", () => {
    expect(
      findCircuitPhoto("autodromo-internacional-do-algarve", "photo-hero")
    ).not.toBeNull()
    expect(
      findCircuitPhoto("petronas-sepang-international-circuit", "photo-hero")
    ).not.toBeNull()
    expect(findCircuitPhoto("portimao", "photo-hero")).toBeNull()
    expect(findCircuitPhoto("sepang", "photo-hero")).toBeNull()
    expect(
      findCircuitPhoto("silverstone-circuit", "photo-stand-landostand-stowe")
    ).toBeNull()
    expect(
      findCircuitPhoto(
        "hungaroring",
        "photo-stand-hungaroring-grandstand-formerly-super-gold"
      )
    ).toBeNull()
    expect(
      findCircuitPhoto(
        "lusail-international-circuit",
        "photo-stand-main-grandstand-zones-a-f-main-straight"
      )
    ).not.toBeNull()
  })

  it("captions the Club Corner photograph without a lettered section", () => {
    const { html } = render(
      input({
        circuit: circuit({ name: "Silverstone Circuit" }),
        grandstands: [
          {
            ...stand(),
            id: "club",
            name: "Club Corner (B/C)",
            slug: "club-corner-b-c"
          }
        ]
      })
    )
    expect(html).toContain('alt="Club Corner at Silverstone Circuit"')
    expect(html).not.toContain("Club Corner (B/C) at")
    expect(html).toContain("Club Corner (B/C)")
  })
})

describe("rights-safe photographs and stand photos", () => {
  function webpSize(file: string): { width: number; height: number } {
    const bytes = readFileSync(file)
    expect(bytes.subarray(12, 16).toString("ascii")).toBe("VP8 ")
    return {
      width: bytes.readUInt16LE(26) & 0x3fff,
      height: bytes.readUInt16LE(28) & 0x3fff
    }
  }

  function expectFiles(
    photo: NonNullable<ReturnType<typeof findCircuitPhoto>>
  ) {
    for (const size of photo.sizes) {
      const file = path.join(
        process.cwd(),
        "public",
        circuitPhotoSrc(photo, size.width)
      )
      expect(existsSync(file)).toBe(true)
      expect(webpSize(file)).toEqual(size)
    }
  }

  it("replaces Bahrain's airport interior with the Gulf Air livery and keeps the main-grandstand photo", () => {
    const photo = findCircuitPhoto(
      "bahrain-international-circuit",
      "photo-getting-there"
    )
    expect(photo).toMatchObject({
      author: "Anna Zvereva",
      licence: "CC BY-SA 2.0",
      licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      credit: "Photo: Anna Zvereva, CC BY-SA 2.0, via Wikimedia Commons",
      alt: "A Gulf Air Airbus A320 in Bahrain Grand Prix livery, in flight",
      sourcePageUrl:
        "https://commons.wikimedia.org/wiki/File:Gulf_Air_(Bahrain_Grand_Prix_2015_Livery),_A9C-AD,_Airbus_A320-214_(33760094128).jpg"
    })
    expect(photo?.sizes).toEqual([
      { width: 800, height: 533 },
      { width: 1200, height: 800 }
    ])
    expectFiles(photo!)
    const mainStand = findCircuitPhoto(
      "bahrain-international-circuit",
      "photo-stand-main-grandstand"
    )
    expect(mainStand).toMatchObject({
      author: "Andrew Griffith",
      licence: "CC BY 2.0",
      sourcePageUrl:
        "https://commons.wikimedia.org/wiki/File:Bahrain_Grandstands_2010.jpg"
    })
    expectFiles(mainStand!)
  })

  it("shows the IMS aerial on wide overviews and from the stands below 768px", () => {
    const { hub, html } = render(
      input({
        circuit: circuit({ name: "Indianapolis Motor Speedway" })
      })
    )
    expect(hub.hero.image).toMatchObject({
      kind: "licensed",
      src: "/images/circuits/indianapolis-motor-speedway/photo-hero-1200.webp",
      author: "Michael Barera",
      alt: "The Indianapolis Motor Speedway infield road course and grandstands, seen from a spectator stand on a sunny May day."
    })
    expect(hub.overviewPhoto).toMatchObject({
      src: "/images/circuits/indianapolis-motor-speedway/photo-overview-800.webp",
      author: "Kimaz2412",
      alt: "Aerial view of the Indianapolis Motor Speedway oval, with its grandstands, Pagoda, infield road course and golf course"
    })
    expect(hub.overviewPhotoMobile).toMatchObject({
      src: "/images/circuits/indianapolis-motor-speedway/photo-overview-mobile-960.webp",
      author: "Michael Barera",
      alt: "The Indianapolis Motor Speedway infield road course and grandstands, seen from a spectator stand on a sunny May day."
    })
    expect(html).toContain("hidden md:block")
    expect(html).toContain("md:hidden")
    expect(html).toContain(
      "/images/circuits/indianapolis-motor-speedway/photo-overview-800.webp"
    )
    expect(html).toContain(
      "/images/circuits/indianapolis-motor-speedway/photo-overview-mobile-960.webp"
    )
    for (const slot of [
      "photo-hero",
      "photo-overview",
      "photo-overview-mobile"
    ] as const) {
      expectFiles(findCircuitPhoto("indianapolis-motor-speedway", slot)!)
    }
  })

  it("adds the three approved stand photographs by their stored slugs", () => {
    const expected = [
      {
        circuitSlug: "autodromo-jose-carlos-pace",
        slot: "photo-stand-grandstand-m-turn-1-senna-s-entry-opposite-the-pits",
        author: "Rivers085",
        licence: "CC BY-SA 3.0",
        credit:
          "Photo: Rivers085, CC BY-SA 3.0 (cropped), via Wikimedia Commons",
        alt: "The view from Grandstand M at Interlagos across the main straight to the pit building",
        sourcePageUrl:
          "https://commons.wikimedia.org/wiki/File:Interlagos_-big.jpg"
      },
      {
        circuitSlug: "circuit-de-spa-francorchamps",
        slot: "photo-stand-gold-3-eau-rouge-raidillon",
        author: "ContextCreator",
        licence: "CC0",
        credit: "Photo: ContextCreator, CC0, via Wikimedia Commons",
        alt: "Eau Rouge and Raidillon at Spa-Francorchamps with an empty track, the grandstand opposite and marshals beside the circuit.",
        sourcePageUrl:
          "https://commons.wikimedia.org/wiki/File:Eau_Rouge_at_Spa_Francorchamps.jpg"
      },
      {
        circuitSlug: "autodromo-hermanos-rodriguez",
        slot: "photo-stand-foro-sol-norte-grandstand-15-brown-zone-zona-cafe-stadium-section",
        author: "ProtoplasmaKid",
        licence: "CC BY-SA 4.0",
        credit:
          "Photo: ProtoplasmaKid, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        alt: "Aerial view of the Foro Sol stadium section at the Autódromo Hermanos Rodríguez, with the track running through it",
        sourcePageUrl:
          "https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_del_Aut%C3%B3dromo_Hermanos_Rodr%C3%ADguez_01.jpg"
      }
    ] as const
    for (const entry of expected) {
      const photo = findCircuitPhoto(entry.circuitSlug, entry.slot)
      expect(photo).toMatchObject(entry)
      expect(photo?.sizes).toEqual([
        { width: 800, height: 450 },
        { width: 1200, height: 675 }
      ])
      expectFiles(photo!)
      const listed = IMAGE_CREDIT_PHOTOS.find(
        row => row.commonsUrl === entry.sourcePageUrl
      )
      expect(
        listed?.usedOn.some(
          use => use.href === `/circuits/${entry.circuitSlug}`
        )
      ).toBe(true)
    }
  })

  it("keys the COTA photo to the Turn 15 Grandstand and no other stand", () => {
    const circuitSlug = "circuit-of-the-americas"
    const caption =
      "Turn 15 Grandstand at Circuit of the Americas, with the COTA Observation Tower behind it, photographed from Turn 12 during the 2013 United States Grand Prix."
    const photo = findCircuitPhoto(
      circuitSlug,
      "photo-stand-turn-15-grandstand"
    )
    expect(photo).toMatchObject({
      author: "Steve (mrlaugh)",
      licence: "CC BY-SA 2.0",
      licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      credit: "Photo: Steve (mrlaugh), CC BY-SA 2.0 (cropped), via Flickr",
      alt: "The packed Turn 15 Grandstand below the COTA Observation Tower at Circuit of the Americas, seen from Turn 12",
      caption,
      sourcePageUrl: "https://www.flickr.com/photos/mrlaugh/11243782573"
    })
    expect(photo?.sizes).toEqual([
      { width: 800, height: 450 },
      { width: 1200, height: 675 }
    ])
    expectFiles(photo!)
    for (const other of [
      "turn-15-corner-grandstand",
      "turn-12-grandstand",
      "turn-1-grandstand",
      "turn-19-grandstand"
    ]) {
      expect(findCircuitPhoto(circuitSlug, `photo-stand-${other}`)).toBeNull()
    }

    const listed = IMAGE_CREDIT_PHOTOS.find(
      row =>
        row.commonsUrl === "https://www.flickr.com/photos/mrlaugh/11243782573"
    )
    expect(listed).toMatchObject({
      author: "Steve (mrlaugh)",
      licence: "CC BY-SA 2.0",
      sourceName: "Flickr"
    })
    expect(listed?.usedOn).toContainEqual({
      href: "/circuits/circuit-of-the-americas",
      name: "Circuit of The Americas"
    })

    const { hub, html } = render(
      input({
        circuit: circuit({ name: "Circuit of The Americas" }),
        grandstands: [
          { ...stand(), name: "Turn 15 Grandstand", slug: "turn-15-grandstand" }
        ]
      })
    )
    expect(hub.seating?.stands[0]?.photo?.caption).toBe(caption)
    expect(html).toContain(caption)
    expect(html).toContain("Turn 15 Grandstand at Circuit of the Americas")
  })

  it("keys the Spa Gold 1 photo to gold-1-pit-straight only", () => {
    const circuitSlug = "circuit-de-spa-francorchamps"
    const sourcePageUrl = "https://www.flickr.com/photos/ph-stop/2851043587"
    const caption =
      "Gold 1 grandstand opposite the pit lane at Spa-Francorchamps (2008)."
    const photo = findCircuitPhoto(
      circuitSlug,
      "photo-stand-gold-1-pit-straight"
    )
    expect(photo).toMatchObject({
      author: "ph-stop",
      licence: "CC BY-SA 2.0",
      licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      credit: "Photo: ph-stop, CC BY-SA 2.0 (cropped), via Flickr",
      alt: "The covered Gold 1 grandstand opposite the pit lane at Spa-Francorchamps, full of fans, with crowds on the Raidillon hillside behind",
      caption,
      sourcePageUrl
    })
    expect(photo?.sizes).toEqual([
      { width: 800, height: 450 },
      { width: 1200, height: 675 }
    ])
    expectFiles(photo!)
    const spaStands = CIRCUIT_PHOTOS.filter(
      entry =>
        entry.circuitSlug === circuitSlug &&
        entry.slot.startsWith("photo-stand-")
    )
    expect(
      spaStands.filter(entry => entry.sourcePageUrl === sourcePageUrl)
    ).toHaveLength(1)
    expect(
      findCircuitPhoto(circuitSlug, "photo-stand-gold-3-eau-rouge-raidillon")
        ?.sourcePageUrl
    ).not.toBe(sourcePageUrl)

    const listed = IMAGE_CREDIT_PHOTOS.find(
      row => row.commonsUrl === sourcePageUrl
    )
    expect(listed).toMatchObject({
      author: "ph-stop",
      licence: "CC BY-SA 2.0",
      sourceName: "Flickr"
    })
    expect(listed?.usedOn).toContainEqual({
      href: "/circuits/circuit-de-spa-francorchamps",
      name: "Circuit de Spa-Francorchamps"
    })

    const { hub, html } = render(
      input({
        circuit: circuit({ name: "Circuit de Spa-Francorchamps" }),
        grandstands: [
          {
            ...stand(),
            name: "Gold 1 (Pit straight)",
            slug: "gold-1-pit-straight"
          }
        ]
      })
    )
    expect(hub.seating?.stands[0]?.photo?.caption).toBe(caption)
    expect(html).toContain(caption)
    expect(html).toContain(
      "The covered Gold 1 grandstand opposite the pit lane at Spa-Francorchamps, full of fans, with crowds on the Raidillon hillside behind"
    )
  })

  it("lists the new credits and drops the replaced files", () => {
    for (const author of [
      "Anna Zvereva",
      "Kimaz2412",
      "Rivers085",
      "United Autosports"
    ]) {
      expect(IMAGE_CREDIT_PHOTOS.some(row => row.author === author)).toBe(true)
    }
    for (const commonsUrl of [
      "https://commons.wikimedia.org/wiki/File:Muharraq%CC%A0_18_Airport.jpg",
      "https://commons.wikimedia.org/wiki/File:Foro_Sol_Norte_in_FormulaE_M2018.jpg"
    ]) {
      expect(
        IMAGE_CREDIT_PHOTOS.some(row => row.commonsUrl === commonsUrl)
      ).toBe(false)
    }
  })

  it("does not reference the Raccordement photograph in data files", () => {
    const files: string[] = []
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const file = path.join(dir, entry.name)
        if (entry.isDirectory()) walk(file)
        else if (/\.(ts|json)$/.test(entry.name)) files.push(file)
      }
    }
    walk(path.join(process.cwd(), "data"))
    expect(files.length).toBeGreaterThan(0)
    for (const file of files) {
      expect(readFileSync(file, "utf8")).not.toMatch(/raccordement/i)
    }
  })
})

describe("Mandalika hub photograph", () => {
  it("uses the licensed Turn 10 hero with its CC BY 2.0 credit", () => {
    const photo = findCircuitPhoto(
      "pertamina-mandalika-international-circuit",
      "photo-hero"
    )
    expect(photo?.author).toBe("Box Repsol")
    expect(photo?.licence).toBe("CC BY 2.0")
    expect(photo?.credit).toBe(
      "Photo: Box Repsol, CC BY 2.0, via Wikimedia Commons"
    )
    expect(photo?.sourcePageUrl).toBe(
      "https://commons.wikimedia.org/wiki/File:Turn_10_Mandalika_International_Circuit.jpg"
    )
    expect(photo?.licenceUrl).toBe(
      "https://creativecommons.org/licenses/by/2.0"
    )
    expect(photo?.creditHtml).toContain(
      "https://commons.wikimedia.org/wiki/File:Turn_10_Mandalika_International_Circuit.jpg"
    )
    expect(photo?.creditHtml).toContain("Box Repsol")
    expect(photo?.creditHtml.split(">CC BY 2.0</a>")).toHaveLength(2)
  })
})

describe("Imola hub photograph", () => {
  const slug = "autodromo-enzo-e-dino-ferrari"
  const photo = findCircuitPhoto(slug, "photo-hero")

  function webpSize(file: string): { width: number; height: number } {
    const bytes = readFileSync(file)
    expect(bytes.subarray(12, 16).toString("ascii")).toBe("VP8 ")
    return {
      width: bytes.readUInt16LE(26) & 0x3fff,
      height: bytes.readUInt16LE(28) & 0x3fff
    }
  }

  it("lists the cropped venue hero before Hermanos Rodríguez", () => {
    const slugs = CIRCUIT_PHOTOS.map(entry => entry.circuitSlug)
    const index = slugs.indexOf(slug)
    expect(index).toBe(slugs.lastIndexOf("albert-park-circuit") + 1)
    expect(index).toBeLessThan(slugs.indexOf("autodromo-hermanos-rodriguez"))
    expect(slugs.filter(entry => entry === slug)).toHaveLength(1)
    expect(photo?.author).toBe("Marcin Pultyn")
    expect(photo?.licence).toBe("CC BY-SA 4.0")
    expect(photo?.licenceUrl).toBe(
      "https://creativecommons.org/licenses/by-sa/4.0"
    )
    expect(photo?.sourcePageUrl).toBe(
      "https://commons.wikimedia.org/wiki/File:Imola_6h_2026.jpg"
    )
    expect(photo?.sizes).toEqual([
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ])
    expect(photo?.credit).toBe(
      "Photo: Marcin Pultyn, CC BY-SA 4.0, via Wikimedia Commons. Cropped from the original."
    )
    expect(photo?.creditHtml).toContain("Marcin Pultyn")
    expect(photo?.creditHtml).toContain(photo?.sourcePageUrl)
    expect(photo?.creditHtml).toContain(
      'href="https://creativecommons.org/licenses/by-sa/4.0"'
    )
    expect(photo?.creditHtml).toContain("Cropped from the original.")
    expect(photo?.creditHtml.split(">CC BY-SA 4.0</a>")).toHaveLength(2)
  })

  it("ships the three hero sizes and leaves the race card in place", () => {
    for (const size of photo!.sizes) {
      const file = path.join(
        process.cwd(),
        "public",
        "images",
        "circuits",
        slug,
        `photo-hero-${size.width}.webp`
      )
      expect(existsSync(file)).toBe(true)
      expect(webpSize(file)).toEqual(size)
    }
    const raceCard = RACE_CARD_PHOTOS.find(entry =>
      entry.src.endsWith("/imola-formula-1.webp")
    )
    expect(raceCard?.src).toBe("/images/race-cards/imola-formula-1.webp")
    expect(raceCard?.author).toBe("Jmmuguerza")
    expect(
      findCircuitPhoto("autodromo-nazionale-monza", "photo-hero")
    ).toMatchObject({
      author: "crash71100",
      licence: "CC0",
      sourcePageUrl:
        "https://commons.wikimedia.org/wiki/File:Autodromo_Nazionale_di_Monza,_first_chicane_-_Flickr_-_crash71100.jpg"
    })
    expect(findCircuitPhoto("madring", "photo-hero")?.sourcePageUrl).toBe(
      "https://commons.wikimedia.org/wiki/File:IFEMA_(Campo_de_las_Naciones)_01.jpg"
    )
  })
})

describe("image credit listing", () => {
  it("lists every circuit hero, including Imola, without repeating a shared file", () => {
    const heroes = CIRCUIT_PHOTOS.filter(entry => entry.slot === "photo-hero")
    const hrefs = IMAGE_CREDIT_PHOTOS.flatMap(entry =>
      entry.usedOn.map(use => use.href)
    )
    for (const hero of heroes) {
      const href = `/circuits/${hero.circuitSlug}`
      const key = photographFileKey(hero.sourcePageUrl)
      const rows = IMAGE_CREDIT_PHOTOS.filter(
        entry => photographFileKey(entry.commonsUrl) === key
      )
      expect(rows).toHaveLength(1)
      expect(rows[0].usedOn.some(use => use.href === href)).toBe(true)
      const listedKeys = new Set(
        CIRCUIT_PHOTOS.filter(
          entry =>
            entry.circuitSlug === hero.circuitSlug && entry.creditPage === true
        ).map(entry => photographFileKey(entry.sourcePageUrl))
      )
      listedKeys.delete(photographFileKey(hero.sourcePageUrl))
      expect(hrefs.filter(item => item === href)).toHaveLength(
        1 + listedKeys.size
      )
      expect(slugify(circuitCreditName(hero.circuitSlug))).toBe(
        hero.circuitSlug
      )
    }
    expect(new Set(IMAGE_CREDIT_PHOTOS.map(entry => entry.src)).size).toBe(
      IMAGE_CREDIT_PHOTOS.length
    )
    expect(
      new Set(
        IMAGE_CREDIT_PHOTOS.map(entry => photographFileKey(entry.commonsUrl))
      ).size
    ).toBe(IMAGE_CREDIT_PHOTOS.length)

    const imola = IMAGE_CREDIT_PHOTOS.find(entry =>
      entry.usedOn.some(
        use => use.href === "/circuits/autodromo-enzo-e-dino-ferrari"
      )
    )
    expect(imola).toMatchObject({
      src: "/images/circuits/autodromo-enzo-e-dino-ferrari/photo-hero-1200.webp",
      alt: "Autodromo Enzo e Dino Ferrari",
      author: "Marcin Pultyn",
      licence: "CC BY-SA 4.0",
      commonsUrl: "https://commons.wikimedia.org/wiki/File:Imola_6h_2026.jpg"
    })
    // The hub is its first use. Guides that show the photograph follow.
    expect(imola?.usedOn[0]).toEqual({
      href: "/circuits/autodromo-enzo-e-dino-ferrari",
      name: "Autodromo Enzo e Dino Ferrari"
    })
    expect(imola?.usedOn).toContainEqual({
      href: "/guides/2027-ticket-on-sale-dates-motogp-wec-formula-e",
      name: expect.any(String)
    })
    // The race card that wears this photograph is listed on the same row.
    expect(imola?.usedOn).toContainEqual({
      href: "/races/6-hours-of-imola-2027-wec-2027",
      name: "6 Hours of Imola 2027"
    })
    for (const use of imola!.usedOn.slice(1)) {
      expect(use.href).toMatch(/^\/(?:guides|races)\//)
    }
    expect(creditNotesCrop(imola!)).toBe(true)
    const credit = renderToStaticMarkup(
      createElement(RacePhotoCredit, { credit: raceCardPhotoCredit(imola!) })
    )
    expect(credit).toContain("Marcin Pultyn")
    expect(credit).toContain("CC BY-SA 4.0</a> (cropped)")
    expect(credit).toContain("Wikimedia Commons")

    const sharedMandalika = IMAGE_CREDIT_PHOTOS.filter(entry =>
      entry.usedOn.some(
        use =>
          use.href === "/circuits/pertamina-mandalika-international-circuit"
      )
    )
    expect(sharedMandalika).toHaveLength(1)
    expect(sharedMandalika[0]?.src).toBe(
      "/images/race-cards/mandalika-motogp.webp"
    )
    expect(
      sharedMandalika[0]?.usedOn.some(use => use.href.startsWith("/races/"))
    ).toBe(true)

    for (const [href, src, author, licence] of [
      [
        "/circuits/yas-marina-circuit",
        "/images/circuits/yas-marina-circuit/photo-hero-1200.webp",
        "Pi3.124",
        "CC BY-SA 3.0"
      ],
      [
        "/circuits/jeddah-corniche-circuit",
        "/images/circuits/jeddah-corniche-circuit/photo-hero-1200.webp",
        "OpenStreetMap contributors",
        "ODbL"
      ]
    ] as const) {
      const rows = IMAGE_CREDIT_PHOTOS.filter(entry =>
        entry.usedOn.some(use => use.href === href)
      )
      expect(rows).toHaveLength(1)
      expect(rows[0]).toMatchObject({ src, author, licence })
      expect(rows[0]?.usedOn.some(use => use.href.startsWith("/races/"))).toBe(
        false
      )
    }

    const monza = IMAGE_CREDIT_PHOTOS.find(entry =>
      entry.src.includes("/autodromo-nazionale-monza/photo-hero-")
    )
    expect(monza?.licence).toBe("CC0")
    expect(creditNotesCrop(monza!)).toBe(false)
    const sepang = IMAGE_CREDIT_PHOTOS.find(
      entry => entry.author === "Postmortem"
    )
    expect(sepang?.licence).toBe("Public domain")
    expect(creditNotesCrop(sepang!)).toBe(false)

    const page = readFileSync(
      path.join(process.cwd(), "app/(marketing)/image-credits/page.tsx"),
      "utf8"
    )
    expect(page).toContain("race cards and circuit hubs")
    expect(page).toContain("IMAGE_CREDIT_PHOTOS")
    expect(page).toContain('? "Cropped from the original. "')
    expect(page).toContain("ImageCreditPill")
    expect(page).toContain('className="attribution"')
    expect(page).not.toMatch(/\/cursor\/|handoff/)
  })
})

describe("Monza hub photograph", () => {
  const slug = "autodromo-nazionale-monza"
  const file =
    "https://commons.wikimedia.org/wiki/File:Autodromo_Nazionale_di_Monza,_first_chicane_-_Flickr_-_crash71100.jpg"
  const photo = findCircuitPhoto(slug, "photo-hero")

  function webpSize(filePath: string): { width: number; height: number } {
    const bytes = readFileSync(filePath)
    expect(bytes.subarray(12, 16).toString("ascii")).toBe("VP8 ")
    return {
      width: bytes.readUInt16LE(26) & 0x3fff,
      height: bytes.readUInt16LE(28) & 0x3fff
    }
  }

  it("credits the first-chicane photograph and keeps the other Monza slots", () => {
    expect(photo?.author).toBe("crash71100")
    expect(photo?.licence).toBe("CC0")
    expect(photo?.licenceUrl).toBe(
      "https://creativecommons.org/publicdomain/zero/1.0/"
    )
    expect(photo?.sourcePageUrl).toBe(file)
    expect(photo?.credit).toBe("Photo: crash71100, CC0, via Wikimedia Commons")
    expect(photo?.creditHtml).toContain(`href="${file}"`)
    expect(photo?.creditHtml).toContain(">crash71100</a>")
    expect(photo?.creditHtml.split(">CC0</a>")).toHaveLength(2)
    expect(photo?.creditHtml).not.toContain("Variante_bassa")
    expect(photo?.sizes).toEqual([
      { width: 768, height: 432 },
      { width: 1200, height: 675 },
      { width: 1800, height: 1012 }
    ])
    expect(findCircuitPhoto(slug, "photo-getting-there")).toMatchObject({
      author: "DeCampo94",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:S11_monzaFS.jpg"
    })
    expect(findCircuitPhoto(slug, "photo-overview")).toMatchObject({
      author: "Gzzz",
      sourcePageUrl:
        "https://commons.wikimedia.org/wiki/File:Race_Club_Italian_Grand_Prix_2026.jpg"
    })
    const raceCard = RACE_CARD_PHOTOS.find(
      entry => entry.src === "/images/race-cards/monza-formula-1.webp"
    )
    expect(raceCard).toMatchObject({
      author: "Eustace Bagge",
      commonsUrl:
        "https://commons.wikimedia.org/wiki/File:Franco_Colapinto_2025_Italian_Grand_Prix_FP3.jpg"
    })
  })

  it("shows that credit on the hub and ships the cropped hero sizes", () => {
    const { hub, html } = render(
      input({
        circuit: circuit({
          name: "Autodromo Nazionale Monza",
          imageUrl: "/images/race-cards/monza-formula-1.webp"
        })
      })
    )
    expect(hub.hero.image).toMatchObject({
      kind: "licensed",
      src: `/images/circuits/${slug}/photo-hero-1200.webp`,
      width: 1200,
      height: 675,
      alt: "Autodromo Nazionale Monza",
      author: "crash71100",
      sourcePageUrl: file
    })
    expect(html).toContain("crash71100")
    expect(html).toContain(file)
    expect(html).not.toContain("monza-formula-1")
    expect(html).not.toContain("Variante_bassa")
    for (const size of photo!.sizes) {
      const image = path.join(
        process.cwd(),
        "public",
        "images",
        "circuits",
        slug,
        `photo-hero-${size.width}.webp`
      )
      expect(existsSync(image)).toBe(true)
      expect(webpSize(image)).toEqual(size)
    }
  })
})

describe("free-source photographs for Chang, Lusail and Madring", () => {
  function webpSize(file: string): { width: number; height: number } {
    const bytes = readFileSync(file)
    expect(bytes.subarray(12, 16).toString("ascii")).toBe("VP8 ")
    return {
      width: bytes.readUInt16LE(26) & 0x3fff,
      height: bytes.readUInt16LE(28) & 0x3fff
    }
  }

  function fileFor(slug: string, slot: CircuitPhotoSlot, width: number) {
    return path.join(
      process.cwd(),
      "public",
      "images",
      "circuits",
      slug,
      `${slot}-${width}.webp`
    )
  }

  const chang = "chang-international-circuit"
  const lusail = "lusail-international-circuit"
  const madring = "madring"

  it("wires the Chang hero, overview, mobile and getting-there, with captions", () => {
    const hero = findCircuitPhoto(chang, "photo-hero")
    expect(hero).toMatchObject({
      author: "::::=UT=::::",
      licence: "CC BY-SA 3.0",
      licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      sourcePageUrl:
        "https://commons.wikimedia.org/wiki/File:Isan,_Mueang_Buri_Ram_District,_Buri_Ram_31000,_Thailand_-_panoramio_(8).jpg",
      credit: "Photo: ::::=UT=::::, CC BY-SA 3.0, via Wikimedia Commons",
      sizes: [
        { width: 768, height: 432 },
        { width: 1200, height: 675 },
        { width: 1800, height: 1012 }
      ]
    })
    expect(hero?.creditPage).toBeUndefined()
    expect(hero?.caption).toBe(
      "Looking down the main straight from a grandstand at Chang International Circuit, Buriram, 2015."
    )
    expect(hero?.alt).toBe(
      "View from under a grandstand roof over the empty main straight and infield at Chang International Circuit in Buriram, with blue sky and cloud beyond."
    )
    expect(hero?.creditHtml).toContain(">::::=UT=::::</a>")

    const overview = findCircuitPhoto(chang, "photo-overview")
    expect(overview).toMatchObject({
      author: "Box Repsol",
      licence: "CC BY 2.0",
      sourcePageUrl: "https://www.flickr.com/photos/box_repsol/38505981650/",
      credit: "Photo: Box Repsol, CC BY 2.0, via Flickr",
      creditPage: true,
      sizes: [
        { width: 800, height: 450 },
        { width: 1200, height: 675 },
        { width: 1800, height: 1012 }
      ]
    })
    expect(overview?.creditHtml).toContain(">Flickr</a>")
    expect(overview?.caption).toBe(
      "The start-finish straight and infield at Chang International Circuit during the February 2018 MotoGP test."
    )

    const mobile = findCircuitPhoto(chang, "photo-overview-mobile")
    expect(mobile).toMatchObject({
      author: "Box Repsol",
      licence: "CC BY 2.0",
      sourcePageUrl: "https://www.flickr.com/photos/box_repsol/38505981650/",
      sizes: [{ width: 960, height: 1200 }]
    })
    expect(mobile?.creditPage).toBeUndefined()
    expect(mobile?.alt).toBe(overview?.alt)

    const gettingThere = findCircuitPhoto(chang, "photo-getting-there")
    expect(gettingThere).toMatchObject({
      author: "Thanapas.som",
      licence: "CC BY-SA 4.0",
      sourcePageUrl:
        "https://commons.wikimedia.org/wiki/File:Buriram_Airport_2020.jpg",
      credit: "Photo: Thanapas.som, CC BY-SA 4.0, via Wikimedia Commons",
      creditPage: true
    })
    expect(gettingThere?.caption).toBe(
      "Buriram Airport terminal at dusk, 2020."
    )

    for (const slot of [
      "photo-hero",
      "photo-overview",
      "photo-getting-there"
    ] as const) {
      for (const size of findCircuitPhoto(chang, slot)!.sizes) {
        const file = fileFor(chang, slot, size.width)
        expect(existsSync(file)).toBe(true)
        expect(webpSize(file)).toEqual(size)
      }
    }
    const mobileFile = fileFor(chang, "photo-overview-mobile", 960)
    expect(existsSync(mobileFile)).toBe(true)
    expect(webpSize(mobileFile)).toEqual({ width: 960, height: 1200 })
  })

  it("replaces the Lusail hero, overview and getting-there but keeps the stand", () => {
    const hero = findCircuitPhoto(lusail, "photo-hero")
    expect(hero).toMatchObject({
      author: "Trinidade",
      licence: "CC BY-SA 3.0",
      sourcePageUrl:
        "https://commons.wikimedia.org/wiki/File:Title_board_LIS.JPG",
      credit: "Photo: Trinidade, CC BY-SA 3.0, via Wikimedia Commons"
    })
    expect(hero?.caption).toBe(
      "The illuminated Losail International Circuit title board above the empty main straight and grandstand at night."
    )

    const overview = findCircuitPhoto(lusail, "photo-overview")
    expect(overview).toMatchObject({
      author: "Trinidade",
      licence: "CC BY-SA 3.0",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Grand_Stand.JPG",
      credit: "Photo: Trinidade, CC BY-SA 3.0, via Wikimedia Commons",
      creditPage: true,
      sizes: [
        { width: 800, height: 450 },
        { width: 1200, height: 675 },
        { width: 1800, height: 1012 }
      ]
    })
    expect(findCircuitPhoto(lusail, "photo-overview-mobile")).toMatchObject({
      author: "Trinidade",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Grand_Stand.JPG",
      sizes: [{ width: 960, height: 1200 }]
    })

    const gettingThere = findCircuitPhoto(lusail, "photo-getting-there")
    expect(gettingThere).toMatchObject({
      author: "Randwick",
      licence: "CC0",
      sourcePageUrl:
        "https://commons.wikimedia.org/wiki/File:Doha_Metro_Red_Line.jpg",
      credit: "Photo: Randwick, CC0, via Wikimedia Commons",
      creditPage: true
    })
    expect(gettingThere?.credit).not.toBe(
      "Graphic: Pit Lane Travel original artwork"
    )

    expect(
      findCircuitPhoto(
        lusail,
        "photo-stand-main-grandstand-zones-a-f-main-straight"
      )
    ).toMatchObject({
      author: "Trinidade",
      licence: "CC BY-SA 3.0",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Grand_Stand.JPG"
    })

    for (const slot of [
      "photo-hero",
      "photo-overview",
      "photo-getting-there"
    ] as const) {
      for (const size of findCircuitPhoto(lusail, slot)!.sizes) {
        const file = fileFor(lusail, slot, size.width)
        expect(existsSync(file)).toBe(true)
        expect(webpSize(file)).toEqual(size)
      }
    }
    expect(webpSize(fileFor(lusail, "photo-overview-mobile", 960))).toEqual({
      width: 960,
      height: 1200
    })
  })

  it("adds a Madring overview of the IFEMA entrance without touching the hero", () => {
    const hero = findCircuitPhoto(madring, "photo-hero")
    expect(hero).toMatchObject({
      author: "Luis García",
      licence: "CC BY-SA 3.0",
      sourcePageUrl:
        "https://commons.wikimedia.org/wiki/File:IFEMA_(Campo_de_las_Naciones)_01.jpg"
    })
    expect(hero?.sourcePageUrl).not.toContain("55009249127")
    expect(findCircuitPhoto(madring, "photo-getting-there")?.author).toBe(
      "Zarateman"
    )

    const overview = findCircuitPhoto(madring, "photo-overview")
    expect(overview).toMatchObject({
      author: "Txemari. (Navarra)",
      licence: "CC BY-SA 4.0",
      licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourcePageUrl:
        "https://commons.wikimedia.org/wiki/File:IFEMA_(Madrid)_Espa%C3%B1a._(55009249127).jpg",
      credit: "Photo: Txemari. (Navarra), CC BY-SA 4.0, via Wikimedia Commons",
      creditPage: true,
      sizes: [
        { width: 800, height: 450 },
        { width: 1200, height: 675 },
        { width: 1800, height: 1012 }
      ]
    })
    expect(overview?.caption).toBe(
      "The IFEMA Madrid exhibition centre entrance, the complex that Madring is built around, November 2025."
    )
    expect(overview?.caption).not.toMatch(/circuit|track/i)
    expect(overview?.alt).not.toMatch(/\bcircuit\b|\btrack\b/i)
    expect(findCircuitPhoto(madring, "photo-overview-mobile")).toMatchObject({
      author: "Txemari. (Navarra)",
      sizes: [{ width: 960, height: 1200 }]
    })

    for (const size of overview!.sizes) {
      const file = fileFor(madring, "photo-overview", size.width)
      expect(existsSync(file)).toBe(true)
      expect(webpSize(file)).toEqual(size)
    }
    expect(webpSize(fileFor(madring, "photo-overview-mobile", 960))).toEqual({
      width: 960,
      height: 1200
    })
  })

  it("lists the new heroes and credited sub-photos, without duplicate srcs", () => {
    expect(new Set(IMAGE_CREDIT_PHOTOS.map(entry => entry.src)).size).toBe(
      IMAGE_CREDIT_PHOTOS.length
    )

    const changHero = IMAGE_CREDIT_PHOTOS.find(entry =>
      entry.commonsUrl.includes("panoramio_(8)")
    )
    expect(changHero).toMatchObject({
      src: "/images/circuits/chang-international-circuit/photo-hero-1200.webp",
      author: "::::=UT=::::",
      licence: "CC BY-SA 3.0"
    })
    const changOverview = IMAGE_CREDIT_PHOTOS.find(
      entry =>
        entry.commonsUrl ===
        "https://www.flickr.com/photos/box_repsol/38505981650/"
    )
    expect(changOverview).toMatchObject({
      author: "Box Repsol",
      sourceName: "Flickr",
      licence: "CC BY 2.0"
    })
    expect(
      IMAGE_CREDIT_PHOTOS.find(entry =>
        entry.commonsUrl.endsWith("Buriram_Airport_2020.jpg")
      )
    ).toMatchObject({ author: "Thanapas.som" })

    for (const commonsUrl of [
      "https://commons.wikimedia.org/wiki/File:Title_board_LIS.JPG",
      "https://commons.wikimedia.org/wiki/File:Grand_Stand.JPG",
      "https://commons.wikimedia.org/wiki/File:Doha_Metro_Red_Line.jpg",
      "https://commons.wikimedia.org/wiki/File:IFEMA_(Madrid)_Espa%C3%B1a._(55009249127).jpg"
    ]) {
      expect(
        IMAGE_CREDIT_PHOTOS.some(entry => entry.commonsUrl === commonsUrl)
      ).toBe(true)
    }
    const changUses = IMAGE_CREDIT_PHOTOS.filter(entry =>
      entry.usedOn.some(
        use => use.href === "/circuits/chang-international-circuit"
      )
    )
    expect(changUses).toHaveLength(3)
  })
})

describe("circuitHubHasGettingThere", () => {
  const longDistance = {
    id: "t-long",
    type: "long_distance",
    name: "Long-distance rail",
    description: "High-speed trains run from the capital."
  }

  it("matches the Getting there section built for the same rows", () => {
    const cases: CircuitHubInput[] = [
      bare(),
      input(),
      { ...bare(), locations: [airport()] },
      { ...bare(), transport: [longDistance] },
      { ...bare(), transport: TRANSPORT },
      input({ circuit: circuit({ series: [MOTOGP] }), races: [] })
    ]
    for (const value of cases) {
      const hub = buildCircuitHub(value)
      const hasSection = hub.sections.some(
        section => section.id === "getting-there"
      )
      expect(
        circuitHubHasGettingThere({
          circuit: value.circuit,
          locations: value.locations,
          transport: value.transport,
          series: value.circuit.series
        })
      ).toBe(hasSection)
      expect(
        isCircuitHubStub({
          circuit: value.circuit,
          locations: value.locations,
          transport: value.transport,
          series: value.circuit.series
        })
      ).toBe(!hasSection)
    }
  })

  it("treats a circuit with no airports or long-distance notes as a stub", () => {
    expect(
      isCircuitHubStub({
        circuit: circuit({ name: "Example Circuit" }),
        locations: [],
        transport: TRANSPORT,
        series: [F1]
      })
    ).toBe(true)
  })

  it("is not a stub when curated airports exist, even with no stored locations", () => {
    expect(
      isCircuitHubStub({
        circuit: circuit({ name: "Brands Hatch" }),
        locations: [],
        transport: [],
        series: [F1]
      })
    ).toBe(false)
  })

  it("is not a stub when only a long-distance note is present", () => {
    expect(
      isCircuitHubStub({
        circuit: circuit({ name: "Example Circuit" }),
        locations: [],
        transport: [longDistance],
        series: [F1]
      })
    ).toBe(false)
  })
})

describe("published travel content on circuit hubs", () => {
  it("treats a draft hub as filled even with no stored airports", () => {
    const travel = {
      circuit: circuit({ name: "Tempelhof Airport Street Circuit" }),
      locations: [],
      transport: [],
      series: [F1]
    }
    expect(isCircuitHubStub(travel)).toBe(false)
    expect(circuitHubHasGettingThere(travel)).toBe(true)
    expect(circuitHubHasTravelSection(travel, "getting-there")).toBe(true)
    expect(circuitHubHasTravelSection(travel, "getting-around")).toBe(true)
    expect(circuitHubHasTravelSection(travel, "where-to-stay")).toBe(true)
  })

  it("renders stable travel section ids, including the Yas getting-around alias", () => {
    const { hub, html } = render(
      input({
        circuit: circuit({ name: "Sachsenring" }),
        locations: [],
        transport: []
      })
    )
    expect(hub.sections.map(section => section.id)).toEqual(
      expect.arrayContaining([
        "getting-there",
        "getting-around",
        "where-to-stay"
      ])
    )
    expect(html).toContain('id="getting-there"')
    expect(html).toContain('id="getting-around"')
    expect(html).toContain('id="getting-around-on-race-weekend"')
    expect(html).toContain('id="where-to-stay"')
    expect(
      hub.travel?.keyFacts.nearestAirports.some(row => row.code === "PRG")
    ).toBe(true)
  })

  it("renders official Yas Island stay guidance on the Yas Marina hub", () => {
    const { hub, html } = render(input())
    expect(html).toContain('id="getting-around"')
    expect(html).toContain('id="getting-around-on-race-weekend"')
    expect(hub.sections.some(section => section.id === "where-to-stay")).toBe(
      true
    )
    expect(html).toContain("Yas Island")
    expect(html).not.toMatch(/\b30 min\b/)
    expect(
      circuitHubHasTravelSection(
        {
          circuit: input().circuit,
          locations: input().locations,
          transport: input().transport,
          series: input().circuit.series
        },
        "where-to-stay"
      )
    ).toBe(true)
  })

  it("shows the official Jerez distances as 18 km and 95 km", () => {
    const { hub, html } = render(
      input({
        circuit: circuit({ name: "Circuito de Jerez - Ángel Nieto" }),
        locations: [],
        transport: []
      })
    )
    const packed = JSON.stringify(hub.travel?.keyFacts.nearestAirports)
    expect(packed).toMatch(/\b18 km\b/)
    expect(packed).toMatch(/\b95 km\b/)
    expect(packed).not.toMatch(/about 9 km/)
    expect(packed).not.toMatch(/about 18 km/)
    expect(packed).not.toMatch(/about 95 km/)
    expect(html).toContain("18 km")
    expect(html).toContain("95 km")
    expect(html).toContain("AP-4")
    expect(html).not.toContain("A4 and A-382")
  })

  it("shows the draft Shanghai distances and not 19 km or 40 km beside them", () => {
    const { hub, html } = render(
      input({
        circuit: circuit({ name: "Shanghai International Circuit" }),
        locations: [
          {
            ...airport(),
            id: "sha",
            name: "Shanghai Hongqiao International Airport",
            airportCode: "SHA",
            distanceFromCircuit: "19"
          },
          {
            ...airport(),
            id: "pvg",
            name: "Shanghai Pudong International Airport",
            airportCode: "PVG",
            distanceFromCircuit: "40"
          },
          {
            ...airport(),
            id: "wux",
            name: "Sunan Shuofang International Airport",
            airportCode: "WUX",
            distanceFromCircuit: "77"
          },
          {
            ...airport(),
            id: "ntg",
            name: "Nantong Xingdong Airport",
            airportCode: "NTG",
            distanceFromCircuit: "85"
          }
        ],
        transport: []
      })
    )
    const airports = hub.travel!.keyFacts.nearestAirports
    const byCode = Object.fromEntries(airports.map(row => [row.code, row]))
    expect(byCode.SHA?.distance).toBe("12 miles (20 km)")
    expect(byCode.PVG?.distance).toBe("about 43 miles (70 km)")
    expect(byCode.WUX?.distance).toBe("48 miles (77 km)")
    expect(byCode.NTG?.distance).toBe("53 miles (85 km)")
    expect(html).toContain("20 km")
    expect(html).toContain("about 43 miles (70 km)")
    expect(html).toContain("77 km")
    expect(html).not.toMatch(/\b19 km\b/)
    expect(html).not.toMatch(/\b40 km\b/)
  })

  function published(name: string) {
    return input({
      circuit: circuit({ name, series: [MOTOGP] }),
      races: [],
      grandstands: [],
      locations: [],
      transport: []
    })
  }

  it("names Dresden as the nearest Sachsenring airport and lists it first", () => {
    const { hub, html } = render(published("Sachsenring"))
    expect(hub.airports.map(airport => airport.key)).toEqual([
      "DRS",
      "LEJ",
      "PRG"
    ])
    const nearest = hub.keyFacts.find(fact => fact.term === "Nearest airport")
    expect(nearest?.text).toMatch(
      /Dresden \(DRS\), 59 miles \(95 km\) from the circuit/
    )
    expect(hub.keyFacts.find(fact => fact.term === "Airport")).toBeUndefined()
    const card = html.indexOf("Nearest airports")
    expect(card).toBeGreaterThan(-1)
    let cursor = card
    for (const code of ["DRS", "LEJ", "PRG"]) {
      const at = html.indexOf(`(${code})`, cursor)
      expect(at, code).toBeGreaterThanOrEqual(cursor)
      cursor = at + 1
    }
    expect(
      hub.keyFacts.find(fact => fact.term === "Getting there")
    ).toBeUndefined()
  })

  it("does not call an airport nearest when a published distance is missing", () => {
    const { hub } = render(published("Road America"))
    expect(hub.airports.map(airport => airport.key)).toEqual([
      "MKE",
      "GRB",
      "ATW",
      "SBM"
    ])
    expect(hub.airports[0]?.distance).toBeNull()
    expect(hub.airports[3]?.distance).toBe("10 minutes")
    const fact = hub.keyFacts.find(
      entry => entry.term === "Airport" || entry.term === "Nearest airport"
    )
    expect(fact?.term).toBe("Airport")
    expect(fact?.text).not.toMatch(/102 km/)
  })

  it("points every FAQ at an anchor the page renders", () => {
    const pages = [
      render(input()),
      ...listCircuitTravelContentSlugs().map(slug => render(published(slug)))
    ]
    for (const { hub, html } of pages) {
      const ids = new Set(matches(html, /\sid="([^"]+)"/g))
      for (const faq of hub.faqs) {
        expect(ids, `${hub.name} ${faq.sectionId}`).toContain(faq.sectionId)
      }
    }
  }, 30_000)

  it("points the car-free FAQ at Getting there when Transfers is not rendered", () => {
    const { hub, html } = render(published("MotorLand Aragón"))
    const faq = hub.faqs.find(
      entry => entry.question === CIRCUIT_HUB_FAQ_QUESTIONS.carFree
    )
    expect(faq?.sectionId).toBe("getting-there")
    expect(html).toContain('href="#getting-there"')
    expect(html).toContain("More under Getting there")
    expect(html).not.toContain('href="#transfers"')
    expect(html).not.toContain('id="transfers"')
  })

  it("answers the car-free question from the published airport transfer row", () => {
    const cases = [
      [
        "Streets of Detroit",
        "Detroit Metropolitan Wayne County (DTW) to the circuit: The Detroit Air Express (DAX) bus runs direct to downtown, or take a car or rideshare. Source: detroitgp.com."
      ],
      [
        "Streets of Long Beach",
        "Long Beach Airport (LGB) to the circuit: Take a taxi, rideshare or Long Beach Transit bus. Source: gplb.com."
      ],
      [
        "Portland International Raceway",
        "Portland International (PDX) to the circuit: By light rail, take the MAX Red Line to Gateway or Rose Quarter, then change to the MAX Yellow Line to Delta Park/Vanport. You can also take a car or rideshare. Source: raceportland.com."
      ],
      [
        "Milwaukee Mile",
        "Milwaukee Mitchell International (MKE) to the circuit: Go by car or rideshare, or by MCTS bus through downtown to Route 18 or 33. Source: wistatefair.com."
      ],
      [
        "Streets of Washington (temporary circuit around the National Mall)",
        "Ronald Reagan Washington National (DCA) to the circuit: In 2026 the Metro Blue and Yellow lines ran from the airport to L'Enfant Plaza and Federal Center SW. Source: wmata.com."
      ],
      [
        "Circuit de Barcelona-Catalunya",
        "Josep Tarradellas Barcelona-El Prat (BCN) to the circuit: Around 40 minutes by road. Take a car or taxi, or the train into Barcelona and then Rodalies R2 Nord to Montmeló. Source: circuitcat.com."
      ],
      [
        "Circuit de Monaco",
        "Nice Côte d'Azur (NCE) to the circuit: Take the Line 80 LER express bus (Nice Airport – Monaco – Menton, €20.50), or the train from Nice. Source: acm.mc."
      ],
      [
        "Silverstone Circuit",
        "London Luton (LTN) to the circuit: Take a car, or the train to Milton Keynes and then the station bus. Source: silverstone.co.uk."
      ]
    ] as const
    for (const [name, answer] of cases) {
      const { hub } = render(published(name))
      const faq = hub.faqs.find(
        entry => entry.question === CIRCUIT_HUB_FAQ_QUESTIONS.carFree
      )
      expect(faq?.answer, name).toBe(answer)
    }
  })

  it("never answers a hub FAQ with a bare yes", () => {
    const pages = [
      render(input()),
      ...listCircuitTravelContentSlugs().map(slug => render(published(slug)))
    ]
    for (const { hub } of pages) {
      for (const faq of hub.faqs) {
        expect(faq.answer, `${hub.name}: ${faq.question}`).not.toMatch(/^Yes\b/)
        expect(
          faq.answer.length,
          `${hub.name}: ${faq.question}`
        ).toBeGreaterThan(20)
      }
    }
  }, 30_000)

  it("sources every published car-free answer on the airport transfer row", () => {
    for (const slug of listCircuitTravelContentSlugs()) {
      const { hub } = render(published(slug))
      const carFree = hub.faqs.find(
        entry => entry.question === CIRCUIT_HUB_FAQ_QUESTIONS.carFree
      )
      if (!carFree) continue
      expect(carFree.answer, slug).toMatch(/ to the circuit: /)
      expect(carFree.answer, slug).toMatch(/ Source: [a-z0-9.-]+\.$/)
      expect(carFree.answer, slug).not.toMatch(/^Yes\b/)
    }
  }, 30_000)

  it("renders the labelled Leaving after the race block on Yas Marina", () => {
    const { html, hub } = render(input())
    expect(hub.leaving).not.toBeNull()
    expect(html).toContain('id="leaving"')
    expect(html).toContain("Leaving after the race")
    expect(html).toContain(
      "Reports from fans at past Formula 1 events, not official timings."
    )
  })

  it("keeps stored travel subsection ids as alias anchors on travel hubs", () => {
    const { html } = render(input())
    for (const id of ["airports", "transfers", "public-transport", "parking"]) {
      expect(html, id).toContain(`id="${id}"`)
    }
  })

  it("sorts the airport card by distance and capitalises the following note", () => {
    const { html } = render(published("Sachsenring"))
    expect(html).not.toMatch(/km\. by /)
    expect(html).not.toMatch(/\): by /)
    expect(html).toContain("59 miles (95 km). Hire a car")
    expect(html).toContain("93 miles (150 km). By the recommended route")
    expect(html).toContain("Prague")
    expect(html).toContain("By hire car")
    expect(html).toMatch(/\(PRG\)<\/span>\. By hire car/)
    expect(html).not.toMatch(/\) \. /)
    expect(decode(html)).not.toMatch(/\) \. /)
  })

  it("does not call Guarulhos the nearest airport when Congonhas has no distance", () => {
    const { hub } = render(published("Autódromo José Carlos Pace"))
    const fact = hub.keyFacts.find(
      entry => entry.term === "Airport" || entry.term === "Nearest airport"
    )
    expect(fact?.term).toBe("Airport")
    expect(fact?.text).toMatch(/Congonhas/)
    expect(fact?.text).not.toMatch(/Guarulhos/)
  })

  it("lists the official transfer sources on Misano, Aragón and Mandalika", () => {
    const cases = [
      [
        "Misano World Circuit Marco Simoncelli",
        "https://www.motogp.com/en/news/2026/09/09/destination-misano-old-towns-motogp-fan-dreams-and-more/1089206"
      ],
      [
        "MotorLand Aragón",
        "https://www.motogp.com/en/calendar/2026/event/spain/86abdbde-5e3d-45b1-a1f0-f74044a90eb3?tab=overview"
      ],
      [
        "Pertamina Mandalika International Circuit",
        "https://injourney.id/media-publication/article/bandara-lombok-lokasi-fasilitas-dan-akses-ke-mandalika"
      ]
    ] as const
    for (const [name, url] of cases) {
      const { hub, html } = render(published(name))
      expect(
        hub.sources.map(source => source.url),
        name
      ).toContain(url)
      expect(html, name).toContain(url)
    }
  })

  it("restores the official Mandalika bypass time and distance", () => {
    const { hub, html } = render(
      published("Pertamina Mandalika International Circuit")
    )
    const lop = hub.airports.find(airport => airport.key === "LOP")
    expect(lop?.distance).toBe(
      "about 11–12 miles (17–20 km), about 25–30 minutes"
    )
    expect(html).toContain("about 25–30 minutes")
    expect(html).toContain("BIL–Mandalika bypass")
    expect(html).not.toMatch(/30 minutes by road/)
  })

  it("shows a locator thumb when the hub has coordinates but no photograph", () => {
    const { html, hub } = render(
      input({
        circuit: circuit({
          name: "Example Circuit",
          latitude: "51.2000000",
          longitude: "13.7000000",
          websiteUrl: null
        }),
        races: [],
        grandstands: [],
        locations: [],
        transport: []
      })
    )
    expect(hub.hero.image).toBeNull()
    expect(hub.geo).toEqual({ latitude: 51.2, longitude: 13.7 })
    expect(decode(html)).toContain("We don't have a photo of this circuit yet.")
    expect(decode(html)).toContain("Map: Natural Earth (public domain)")
    expect(decode(html)).toContain("For location only. Not for navigation.")
  })

  it("shows the track drawing, not the locator, when a drawing is on file but no photograph", () => {
    unpicturedCircuits.add("brands-hatch")
    onTestFinished(() => {
      unpicturedCircuits.clear()
    })
    const { html, hub } = render(
      input({
        circuit: circuit({
          name: "Brands Hatch",
          latitude: "51.3600000",
          longitude: "0.2600000",
          websiteUrl: null
        }),
        races: [],
        grandstands: [],
        locations: [],
        transport: []
      })
    )
    expect(hub.hero.image).toBeNull()
    expect(html).toContain("data-circuit-track-hero")
    expect(html).not.toContain("data-circuit-interim-hero")
    // The drawing is the hero, so it is not repeated further down.
    expect(html.match(/<img\b[^>]*data-track-map-src/g)).toHaveLength(1)
    expect(html).toContain("data-track-map-credit")
    expect(html).toContain("data-location-map")
    expect(decode(html)).toContain("We don't have a photo of this circuit yet.")
  })

  it("keeps a credited photograph when one is on file", () => {
    const { html, hub } = render(input())
    expect(hub.hero.image ?? hub.overviewPhoto).not.toBeNull()
    expect(decode(html)).not.toContain(
      "We don't have a photo of this circuit yet."
    )
  })

  it("places the circuit picker with the facts, not mid-page before Getting there", () => {
    const { hub } = render(published("Sachsenring"))
    const html = renderToStaticMarkup(
      createElement(CircuitHubView, {
        hub,
        circuitPicker: [
          {
            name: "Sachsenring",
            slug: "sachsenring",
            path: "/circuits/sachsenring"
          },
          {
            name: "Misano World Circuit Marco Simoncelli",
            slug: "misano-world-circuit-marco-simoncelli",
            path: "/circuits/misano-world-circuit-marco-simoncelli"
          }
        ]
      })
    )
    const picker = html.indexOf("Choose a circuit")
    const cards = html.indexOf("Nearest airports")
    const facts = html.indexOf('id="key-facts"')
    const gettingThere = html.indexOf('id="getting-there"')
    expect(picker).toBeGreaterThan(-1)
    expect(cards).toBeGreaterThan(picker)
    expect(facts).toBeGreaterThan(cards)
    expect(gettingThere).toBeGreaterThan(facts)
  })

  it("keeps the Tempelhof bike rules labelled as the previous edition", () => {
    const { html } = render(
      input({
        circuit: circuit({ name: "Tempelhof Airport Street Circuit" }),
        locations: [],
        transport: []
      })
    )
    expect(html).toMatch(/previous edition/)
    expect(html).toMatch(/2024–25/)
  })
})
