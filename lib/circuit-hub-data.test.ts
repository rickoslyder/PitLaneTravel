import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import { RacePhotoCredit } from "@/components/races/race-photo-credit"
import {
  CIRCUIT_PHOTOS,
  findCircuitPhoto,
  type CircuitPhotoSlot
} from "@/data/circuit-photos"
import { RACE_CARD_PHOTOS } from "@/data/race-card-photos"
import { IMAGE_CREDIT_PHOTOS, circuitCreditName } from "@/lib/image-credits"
import { creditNotesCrop, raceCardPhotoCredit } from "@/lib/race-series-image"
import { slugify } from "@/lib/series"
import type { SelectGrandstand } from "@/db/schema"
import type { HubCircuit, HubSeries } from "@/lib/circuit-hubs"
import {
  buildCircuitHub,
  CIRCUIT_HUB_FAQ_QUESTIONS,
  circuitHubHasGettingThere,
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
  const html = renderToStaticMarkup(createElement(CircuitHubView, { hub }))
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
    expect(matches(html, /<h3 id="([^"]+)"/g)).toEqual([
      "grandstands",
      "airports",
      "transfers",
      "public-transport",
      "parking",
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
  })

  it("answers the key facts from the rows, with a dated ticket status", () => {
    expect(hub.keyFacts.map(fact => fact.term)).toEqual([
      "Next Formula 1 race",
      "Formula 1 tickets",
      "Formula 1 official seller",
      "Nearest airport",
      "Getting there"
    ])
    expect(html).toContain('href="/races/abu-dhabi-grand-prix-2027-f1-2027"')
    expect(html).toMatch(/checked \d{1,2} \w+ 2026/)
    expect(hub.keyFacts[3].text).toBe(
      "Zayed International Airport (AUH), 8 km (5 mi) from the circuit"
    )
    expect(hub.keyFacts[4].text).toBe(
      "From Zayed International Airport (AUH): About 15 minutes."
    )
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
      CIRCUIT_HUB_FAQ_QUESTIONS.carFree,
      CIRCUIT_HUB_FAQ_QUESTIONS.leaving,
      CIRCUIT_HUB_FAQ_QUESTIONS.tickets,
      CIRCUIT_HUB_FAQ_QUESTIONS.bag,
      CIRCUIT_HUB_FAQ_QUESTIONS.parking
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
        circuit: unphotographed(
          "/images/race-cards/istanbul-park-formula-1.webp"
        ),
        races: unphotographedRaces
      })
    )
    expect(hub.hero.image?.kind).toBe("stored")
    expect(html).toContain("<figcaption")
    expect(html).toContain("A Formula 1 car on track at Istanbul Park")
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
      venue([formulaE], [[formulaE, "miami-e-prix-2027-formula-e-2027"]])
    ).toBeNull()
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
    expect(html).not.toMatch(/grandstand|formula 1|\bF1\b|fan reports/i)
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
  const images = [...html.matchAll(/<img\b[^>]*>/g)].map(match => match[0])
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
      name,
      `${name} overview`,
      `Becketts at ${name}`,
      `Travelling to ${name}`
    ])
    expect(html.indexOf('id="key-facts"')).toBeLessThan(
      html.indexOf(`alt="${name} overview"`)
    )
    const gettingThere = html.slice(html.indexOf('<h2 id="getting-there"'))
    expect(gettingThere.indexOf("<img")).toBeLessThan(
      gettingThere.indexOf("<h3")
    )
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
    const captions = matches(html, /<figcaption[^>]*>(.*?)<\/figcaption>/g)
    const sources = html.slice(html.indexOf('<h2 id="sources"'))
    const listed = sources.slice(sources.indexOf("Photo credits</h3>"))
    expect(captions).toHaveLength(photos.length)
    expect(hub.photoCredits).toHaveLength(photos.length)
    photos.forEach((photo, index) => {
      const caption = decode(captions[index])
      expect(caption.split(`>${photo.licence}</a>`)).toHaveLength(2)
      for (const text of [captions[index], listed]) {
        const html = decode(text)
        expect(html).toContain(photo.creditHtml)
        expect(html).toContain(`href="${photo.sourcePageUrl}"`)
        expect(html).toContain(`>${photo.author}</a>`)
        expect(html).toContain(`href="${photo.licenceUrl}"`)
        expect(html).toContain(`>${photo.licence}</a>`)
      }
    })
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
    const { hub, html } = render({ ...bare(), circuit: circuit({ name }) })
    expect(hub.gettingTherePhoto).toBeNull()
    expect(html).not.toContain("photo-getting-there")
    expect(hub.sections.map(section => section.id)).toContain("sources")
    expect(hub.photoCredits.map(photo => photo.alt)).toEqual([
      name,
      `${name} overview`
    ])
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
      expect(hrefs.filter(item => item === href)).toEqual([href])
      expect(slugify(circuitCreditName(hero.circuitSlug))).toBe(
        hero.circuitSlug
      )
    }
    expect(new Set(IMAGE_CREDIT_PHOTOS.map(entry => entry.src)).size).toBe(
      IMAGE_CREDIT_PHOTOS.length
    )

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
    expect(imola?.usedOn).toEqual([
      {
        href: "/circuits/autodromo-enzo-e-dino-ferrari",
        name: "Autodromo Enzo e Dino Ferrari"
      }
    ])
    expect(creditNotesCrop(imola!)).toBe(true)
    const credit = renderToStaticMarkup(
      createElement(RacePhotoCredit, { credit: raceCardPhotoCredit(imola!) })
    )
    expect(credit).toContain("Marcin Pultyn")
    expect(credit).toContain("CC BY-SA 4.0 (cropped)")
    expect(credit).toContain("Wikimedia Commons")

    for (const [href, src] of [
      [
        "/circuits/yas-marina-circuit",
        "/images/race-cards/yas-marina-formula-1-night.webp"
      ],
      [
        "/circuits/pertamina-mandalika-international-circuit",
        "/images/race-cards/mandalika-motogp.webp"
      ],
      [
        "/circuits/jeddah-corniche-circuit",
        "/images/race-cards/jeddah-formula-1.webp"
      ]
    ] as const) {
      const rows = IMAGE_CREDIT_PHOTOS.filter(entry =>
        entry.usedOn.some(use => use.href === href)
      )
      expect(rows).toHaveLength(1)
      expect(rows[0]?.src).toBe(src)
      expect(rows[0]?.usedOn.some(use => use.href.startsWith("/races/"))).toBe(
        true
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
    expect(page).toContain("RacePhotoCredit")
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
