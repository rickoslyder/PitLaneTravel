import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import ImageCreditsPage from "@/app/(marketing)/image-credits/page"
import { GrandstandCard } from "@/components/grandstands/grandstand-card"
import { GrandstandComparison } from "@/components/grandstands/grandstand-comparison"
import { SeatViewDisclosure } from "@/components/grandstands/seat-view-figure"
import { RaceSeatViews } from "@/components/races/race-seat-views"
import {
  GRANDSTAND_CARD_OVERRIDES,
  withGrandstandOverrides
} from "@/content/grandstand-card-overrides"
import { circuitPhotoSrc, findCircuitPhoto } from "@/data/circuit-photos"
import {
  SEAT_VIEWS,
  seatViewForStand,
  seatViewsForCircuit,
  seatViewSrc
} from "@/data/seat-views"
import type { SelectGrandstand } from "@/db/schema/grandstands-schema"
import { houseCreditHtml } from "@/lib/circuit-photo-credit"
import {
  coverFilterOptions,
  filterGrandstands,
  EMPTY_GRANDSTAND_FILTERS
} from "@/lib/grandstand-comparison"
import { formatCoverSun } from "@/lib/grandstand-copy"
import {
  ROOF_CELL_LABEL,
  SCREEN_CARD_LABEL,
  roofStatus,
  screenStatus
} from "@/lib/grandstand-flags"
import { IMAGE_CREDIT_PHOTOS } from "@/lib/image-credits"
import { slugify } from "@/lib/series"

type SeedStand = Partial<SelectGrandstand> & {
  name: string
  roof?: string
  bigScreen?: string
}

const SEED = JSON.parse(
  readFileSync(path.join(process.cwd(), "data/seeds/grandstands.json"), "utf8")
) as { circuits: Record<string, SeedStand[]> }

const SPA = "circuit-de-spa-francorchamps"
const YAS = "yas-marina-circuit"

/** A stored row as it stood before the corrections: every flag wrong. */
function row(slug: string, extra: Partial<SelectGrandstand> = {}) {
  return {
    id: slug,
    circuitId: "circuit",
    name: slug,
    slug,
    description: null,
    viewRating: 4,
    covered: true,
    hasBigScreen: false,
    priceTier: "mid",
    typicalPrice: null,
    priceCurrency: "GBP",
    bestFor: null,
    pros: ["Full roof"],
    cons: ["No big screen"],
    viewsOf: [],
    sunExposure: "shaded",
    imageUrl: null,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
    ...extra
  } as SelectGrandstand
}

function corrected(circuitSlug: string, slug: string) {
  return withGrandstandOverrides(circuitSlug, [row(slug)])[0]!
}

describe("roof and screen status", () => {
  it("falls back to the stored yes or no", () => {
    expect(roofStatus({ covered: true })).toBe("yes")
    expect(roofStatus({ covered: false })).toBe("no")
    expect(screenStatus({ hasBigScreen: true })).toBe("yes")
    expect(screenStatus({ hasBigScreen: false })).toBe("no")
  })

  it("lets a checked value say partly or not confirmed", () => {
    expect(roofStatus({ covered: false, roof: "partly" })).toBe("partly")
    expect(screenStatus({ hasBigScreen: false, screen: "unconfirmed" })).toBe(
      "unconfirmed"
    )
    expect(ROOF_CELL_LABEL.unconfirmed).toBe("Not confirmed")
    expect(SCREEN_CARD_LABEL.unconfirmed).toBe("Not confirmed")
    expect(formatCoverSun("unconfirmed", null)).toBe("Roof not confirmed")
    expect(formatCoverSun("partly", null)).toBe("Partly covered")
  })
})

describe("grandstand card corrections", () => {
  it("sets the Spa and Yas values", () => {
    const values = (circuit: string) =>
      Object.fromEntries(
        Object.keys(GRANDSTAND_CARD_OVERRIDES[circuit]!).map(slug => {
          const stand = corrected(circuit, slug)
          return [slug, [roofStatus(stand), screenStatus(stand)]]
        })
      )
    expect(values(SPA)).toEqual({
      "gold-8-la-source-turn-1": ["yes", "yes"],
      "silver-3-pouhon": ["yes", "yes"],
      "combes-1-4": ["partly", "yes"]
    })
    expect(values(YAS)).toEqual({
      "main-grandstand-start-finish-pits-podium": ["unconfirmed", "yes"],
      "west-grandstand-turn-6": ["unconfirmed", "yes"],
      "north-grandstand-turn-5-hairpin": ["unconfirmed", "yes"],
      "south-grandstand-turn-9": ["unconfirmed", "yes"],
      "marina-grandstand-turns-8-9-marina-section": [
        "unconfirmed",
        "unconfirmed"
      ],
      "abu-dhabi-hill-general-admission": ["no", "yes"]
    })
  })

  it("leaves other stands and circuits as stored", () => {
    // A circuit whose official pages were not read keeps its stored rows.
    const stored = row("gold-1-pit-straight")
    expect(
      withGrandstandOverrides("bahrain-international-circuit", [stored])[0]
    ).toBe(stored)
    const elsewhere = row("silver-3-pouhon")
    expect(
      withGrandstandOverrides("bahrain-international-circuit", [elsewhere])[0]
    ).toBe(elsewhere)
  })

  it("agrees with the seed file", () => {
    for (const [circuitName, stands] of Object.entries(SEED.circuits)) {
      const overrides = GRANDSTAND_CARD_OVERRIDES[slugify(circuitName)]
      if (!overrides) continue
      for (const [slug, override] of Object.entries(overrides)) {
        const seed = stands.find(
          stand => (stand.slug ?? slugify(stand.name)) === slug
        )!
        expect(seed, slug).toBeDefined()
        if (override.roof !== undefined) {
          expect(seed.covered, slug).toBe(override.roof === "yes")
        }
        if (override.screen !== undefined) {
          expect(seed.hasBigScreen, slug).toBe(override.screen === "yes")
        }
        if (override.description) {
          expect(seed.description, slug).toBe(override.description)
        }
        if (override.viewsOf)
          expect(seed.viewsOf, slug).toEqual(override.viewsOf)
        if (override.pros) expect(seed.pros).toEqual(override.pros)
        if (override.cons) expect(seed.cons).toEqual(override.cons)
        if (override.sunExposure === null) {
          expect(seed.sunExposure).toBeUndefined()
        }
      }
    }
  })

  it("shows Not confirmed on the card, with no roof or shade claim", () => {
    const slug = "marina-grandstand-turns-8-9-marina-section"
    const html = renderToStaticMarkup(
      createElement(GrandstandCard, { grandstand: corrected(YAS, slug) })
    )
    expect(html).toMatch(
      /data-fact="cover"[\s\S]*?Not stated on the official pages/
    )
    expect(html).toMatch(
      /data-fact="screen"[\s\S]*?Not stated on the official pages/
    )
    expect(html).toContain("Roof not confirmed; check the official page.")
    expect(html).toContain("web.archive.org/web/20261029190635/")
    expect(html).toContain("(archived Oct 29, 2026)")
    expect(html).not.toMatch(/Full roof|Shaded/)
  })

  it("shows the tri-state values in the comparison and its filter", () => {
    const stands = [
      corrected(SPA, "combes-1-4"),
      corrected(YAS, "west-grandstand-turn-6"),
      corrected(SPA, "gold-8-la-source-turn-1")
    ]
    const html = renderToStaticMarkup(
      createElement(GrandstandComparison, {
        circuitName: "Test circuit",
        grandstands: stands
      })
    )
    expect(html).toContain(">Partly covered</td>")
    expect(html).toContain(">Not confirmed</td>")
    expect(coverFilterOptions(stands).map(option => option.label)).toEqual([
      "Any",
      "Covered",
      "Partly covered",
      "Roof not confirmed",
      // The stored sun label on rows the corrections do not touch.
      "Shaded"
    ])
    expect(
      filterGrandstands(stands, {
        ...EMPTY_GRANDSTAND_FILTERS,
        cover: "covered"
      }).map(stand => stand.slug)
    ).toEqual(["gold-8-la-source-turn-1"])
  })
})

describe("seat-view diagrams", () => {
  it("ships all eight files for each of the nine stands", () => {
    expect(SEAT_VIEWS).toHaveLength(9)
    for (const view of SEAT_VIEWS) {
      for (const size of ["1600x900", "960x1200"] as const) {
        for (const theme of ["light", "dark"] as const) {
          for (const format of ["svg", "webp"] as const) {
            const src = seatViewSrc(view, size, theme, format)
            expect(existsSync(path.join(process.cwd(), "public", src))).toBe(
              true
            )
          }
        }
      }
      expect(view.caption).toMatch(/^Where .+ sits and what you'll see$/)
      expect(seatViewForStand(view.circuitSlug, view.standSlug)).toBe(view)
    }
  })

  it("renders both themes, both sizes and the credit line", () => {
    const html = renderToStaticMarkup(
      createElement(RaceSeatViews, {
        circuitName: "Circuit de Spa-Francorchamps"
      })
    )
    expect(html.match(/data-seat-view="/g)).toHaveLength(3)
    for (const file of [
      "spa-gold-8-1600x900-light.webp",
      "spa-gold-8-1600x900-dark.svg",
      "spa-gold-8-960x1200-light.svg",
      "spa-gold-8-960x1200-dark.webp"
    ]) {
      expect(html).toContain(`/images/seat-views/${file}`)
    }
    expect(html).toContain("https://www.openstreetmap.org/copyright")
    expect(html).toContain("Sun and shade are estimates.")
  })

  it("cites each Yas stand's archived source", () => {
    const stamps = Object.fromEntries(
      SEAT_VIEWS.filter(view => view.circuitSlug === YAS).map(view => [
        view.stem,
        view.sources.map(
          source =>
            source.url.match(/web\.archive\.org\/web\/(\d{8})/)?.[1] ??
            new URL(source.url).hostname
        )
      ])
    )
    expect(stamps).toEqual({
      "yas-main": ["20261125", "f1experiences.com"],
      "yas-west": ["20261125", "f1experiences.com"],
      "yas-north": ["20261125", "f1experiences.com"],
      "yas-south": ["20261029", "f1experiences.com"],
      "yas-marina": ["20261029"],
      "yas-hill": ["20261202"]
    })
    for (const view of seatViewsForCircuit(YAS)) {
      const card = GRANDSTAND_CARD_OVERRIDES[YAS]![view.standSlug]!
      expect(card.sources.map(source => source.url)).toEqual(
        view.sources.map(source => source.url)
      )
    }
  })

  it("puts only the credit under the Hill figure", () => {
    const html = renderToStaticMarkup(
      createElement(SeatViewDisclosure, {
        view: seatViewForStand(YAS, "abu-dhabi-hill-general-admission")!
      })
    )
    const caption = html.slice(html.indexOf("<figcaption"))
    expect(caption.match(/<p\b/g)).toHaveLength(1)
    expect(caption).toContain("(archived Dec 2, 2026)")
    expect(html).not.toContain("unreserved")
  })

  it("renders nothing for a circuit without diagrams", () => {
    expect(
      renderToStaticMarkup(
        createElement(RaceSeatViews, { circuitName: "Silverstone Circuit" })
      )
    ).toBe("")
  })
})

describe("image credits", () => {
  const photographs = [
    [
      "MarcelX42",
      "CC BY-SA 4.0",
      "https://commons.wikimedia.org/wiki/File:2024_6_Hours_of_Spa-Francorchamps_(DSC08756).jpg",
      ["/races/totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027"]
    ],
    [
      "TeamEG00",
      "Public domain",
      "https://commons.wikimedia.org/wiki/File:Spectators_at_the_Geert_Timmer_Tribune_during_the_2025_Dutch_TT.jpg",
      [
        "/circuits/tt-circuit-assen",
        "/guides/2027-ticket-on-sale-dates-motogp-wec-formula-e"
      ]
    ],
    [
      "Algont",
      "CC BY-SA 3.0",
      "https://commons.wikimedia.org/wiki/File:TT-circuit-Assen0605.jpg",
      ["/circuits/tt-circuit-assen"]
    ]
  ] as const

  it("lists the three photographs once each", () => {
    for (const [author, licence, commonsUrl, hrefs] of photographs) {
      const entries = IMAGE_CREDIT_PHOTOS.filter(
        entry => entry.commonsUrl === commonsUrl
      )
      expect(entries).toHaveLength(1)
      expect(entries[0]).toMatchObject({ author, licence })
      expect(entries[0]!.usedOn.map(use => use.href)).toEqual(hrefs)
      expect(
        existsSync(path.join(process.cwd(), "public", entries[0]!.src))
      ).toBe(true)
    }
  })

  it("writes the Assen credits as author, licence, source", () => {
    for (const slot of ["photo-hero", "photo-overview"] as const) {
      const photo = findCircuitPhoto("tt-circuit-assen", slot)!
      expect(houseCreditHtml(photo.creditHtml)).toBe(photo.creditHtml)
      expect(photo.creditHtml.replace(/<[^>]+>/g, "")).toBe(photo.credit)
      expect(photo.creditHtml).toContain(`>${photo.author}</a>`)
      expect(photo.credit).toBe(
        `Photo: ${photo.author}, ${photo.licence} (cropped), via Wikimedia Commons`
      )
    }
  })

  it("ships every Assen crop", () => {
    const hero = findCircuitPhoto("tt-circuit-assen", "photo-hero")!
    const files = [
      circuitPhotoSrc(hero, 1600),
      circuitPhotoSrc(hero, 1800),
      `/images/circuits/tt-circuit-assen/${hero.mobile!.file}`,
      ...(["photo-overview", "photo-overview-mobile"] as const).flatMap(
        slot => {
          const photo = findCircuitPhoto("tt-circuit-assen", slot)!
          return photo.sizes.map(size => circuitPhotoSrc(photo, size.width))
        }
      )
    ]
    expect(files).toHaveLength(6)
    expect(new Set(files).size).toBe(6)
    for (const file of files) {
      expect(file).toContain("/assen-")
      expect(existsSync(path.join(process.cwd(), "public", file))).toBe(true)
    }
  })

  it("lists the OpenStreetMap diagrams with the track maps", () => {
    const html = renderToStaticMarkup(createElement(ImageCreditsPage))
    const trackMaps = html.slice(html.indexOf('id="track-diagrams"'))
    expect(trackMaps).toContain("Spa-Francorchamps seat-view diagrams")
    expect(trackMaps).toContain("Yas Marina seat-view diagrams")
    for (const view of SEAT_VIEWS) expect(trackMaps).toContain(view.label)
    expect(trackMaps).toContain("https://www.openstreetmap.org/copyright")
    expect(trackMaps).toContain("ODbL")
  })
})
