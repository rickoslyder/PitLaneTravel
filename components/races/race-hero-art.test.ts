import { existsSync, readdirSync } from "node:fs"
import path from "node:path"
import { createElement, type ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import GuidePage from "@/app/(marketing)/guides/[slug]/page"
import ImageCreditsPage from "@/app/(marketing)/image-credits/page"
import { PhotoSlot } from "@/components/guides/indycar-shared"
import { IndyCarCircuitBlock } from "@/components/indycar/indycar-circuit-block"
import { indyCarHeroModel } from "@/components/indycar/indycar-hero-model"
import { IndyCarRaceTemplate } from "@/components/indycar/indycar-race-summary"
import { FIXTURE_VENUE } from "@/components/indycar/indycar-venue.test-data"
import { RaceHero } from "@/components/races/hero/RaceHero"
import { INDYCAR_VENUES } from "@/content/indycar-venues"
import { RACE_HERO_MAPS, raceHeroMap } from "@/data/race-hero-maps"
import { raceHeroOutline } from "@/lib/race-hero-outline"
import { raceCardImage } from "@/lib/race-series-image"
import type { RaceWithDetails } from "@/types/race"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  notFound: () => {
    throw new Error("not found")
  }
}))

const decode = (html: string) =>
  html
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")

const visible = (html: string) =>
  decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ")

const render = (element: ReactElement) => renderToStaticMarkup(element)

function race(slug: string, circuit: string, series: string): RaceWithDetails {
  return {
    id: slug,
    slug,
    name: slug,
    date: "2027-05-30T16:00:00.000Z",
    season: 2027,
    status: "upcoming",
    country: "Example",
    series: { slug: series, short_name: series, name: series },
    circuit: { name: circuit, location: "Example" }
  } as unknown as RaceWithDetails
}

const hero = (row: RaceWithDetails) =>
  render(
    createElement(RaceHero, {
      race: row,
      onTabChange: () => undefined,
      ticketListings: "listed"
    })
  )

/** Text a page must never show in place of content. */
function expectNoPlaceholder(html: string, label: string) {
  // Guides quote organisers' own "coming soon" lines about tickets, and one
  // quotes a speedway's about its map. Those are facts about their pages, not
  // places held on ours.
  const text = visible(html).replaceAll('"2027 map coming soon"', "")
  expect(text, label).not.toMatch(/(photo|map|picture) coming soon/i)
  expect(text, label).not.toMatch(/being drawn/i)
  expect(text, label).not.toMatch(/permission to publish/i)
  expect(text, label).not.toMatch(/The map will show/i)
  // "Photograph" alone in an element would be a slot title.
  expect(html, label).not.toMatch(/>\s*Photograph\s*</)
}

const LUSAIL = {
  alt: "Line drawing of the Lusail International Circuit layout, north up, in warm copper tones, with the pit lane dashed. No buildings, no labels.",
  caption:
    "Layout of the Lusail International Circuit, drawn from OpenStreetMap data, north up. Illustration, not a photo of the race.",
  stem: "lusail-outline",
  circuit: "Lusail International Circuit",
  series: "wec"
}

const MADRID = {
  alt: "Abstract map of Madrid in copper line work showing the main roads, rail lines, the Manzanares river and green areas, with a single location pin on the IFEMA exhibition area in the north-east of the city. No circuit layout is drawn.",
  caption:
    "Madrid, with a pin on the IFEMA area that hosts the circuit. Map illustration, not a photo of the race and not the track layout.",
  stem: "madrid-ifema-map",
  circuit: "Madring",
  series: "f1"
}

const MAP_PAGES = [
  ["qatar-1812km-2026-wec-2026", LUSAIL],
  ["qatar-1812km-2027-wec-2027", LUSAIL],
  ["spanish-grand-prix-2026-f1-2026", MADRID],
  ["spanish-grand-prix-2027-f1-2027", MADRID]
] as const

describe("map illustration heroes", () => {
  it.each(MAP_PAGES)(
    "opens %s with its map, caption and credit",
    (slug, map) => {
      const html = hero(race(slug, map.circuit, map.series))
      const file = (crop: string, theme: string) =>
        `/images/race-heroes/${map.stem}-${crop}-${theme}.webp`

      const pictures = html.match(/<picture[\s\S]*?<\/picture>/g) ?? []
      expect(pictures).toHaveLength(2)
      for (const [index, theme] of ["light", "dark"].entries()) {
        const picture = pictures[index]
        expect(picture).toContain(
          theme === "light" ? "block dark:hidden" : "hidden dark:block"
        )
        expect(picture).toMatch(
          new RegExp(
            `<source media="\\(max-width: 767px\\)" srcSet="${file("tall", theme)}" width="960" height="1200"`
          )
        )
        expect(picture).toContain(`src="${file("wide", theme)}"`)
        expect(picture).toContain(`alt="${map.alt}"`)
        expect(picture).toContain('loading="lazy"')
        expect(picture).toContain("object-cover")
        for (const crop of ["wide", "tall"]) {
          expect(
            existsSync(path.join(process.cwd(), "public", file(crop, theme)))
          ).toBe(true)
        }
      }
      expect(visible(html)).toContain(map.caption)
      expect(html).toContain("data-race-hero-caption")
      expect(visible(html)).toContain(
        "Map data © OpenStreetMap contributors , ODbL"
      )
      expect(html).toContain('href="https://www.openstreetmap.org/copyright"')
      expect(html).toContain(
        'href="https://opendatacommons.org/licenses/odbl/"'
      )
      expect(visible(html)).not.toContain("Photo:")
      expect(html).not.toContain("data-race-hero-fallback")
      expectNoPlaceholder(html, slug)
    }
  )

  it("draws no circuit line for the Spanish Grand Prix", () => {
    for (const slug of [
      "spanish-grand-prix-2026-f1-2026",
      "spanish-grand-prix-2027-f1-2027"
    ]) {
      const html = hero(race(slug, "Madring", "f1"))
      expect(html).not.toContain("/images/track-maps/")
      expect(html).not.toContain("data-race-hero-outline")
    }
    // Not even when the illustration cannot load and the tile stands in.
    expect(raceHeroOutline("Madring")).toBeNull()
  })

  it("covers exactly the pages with a map", () => {
    expect(
      RACE_HERO_MAPS.flatMap(map => map.races.map(entry => entry.slug))
    ).toEqual([
      ...MAP_PAGES.map(([slug]) => slug),
      ...LOCATOR_MAPS.flatMap(map => map.slugs)
    ])
    expect(raceHeroMap("grand-prix-of-qatar-2026-motogp-2026")).toBeNull()
    expect(raceHeroMap(null)).toBeNull()
  })

  it("ships WebP only", () => {
    const files = readdirSync(
      path.join(process.cwd(), "public/images/race-heroes")
    )
    // Seven maps, each drawn wide and tall in light and dark.
    expect(files).toHaveLength(28)
    expect(files.filter(file => !file.endsWith(".webp"))).toEqual([])
  })
})

/** The five OpenStreetMap locator maps added beside Madrid's. */
const LOCATOR_MAPS = [
  {
    id: "arlington-street-map",
    circuit: "Streets of Arlington",
    series: "indycar",
    slugs: ["grand-prix-of-arlington-2027-indycar-2027"],
    place: "Arlington, Texas",
    caption:
      "Arlington, with a pin on the stadium district that hosts the circuit. Map illustration, not a photo of the race and not the track layout."
  },
  {
    id: "detroit-street-map",
    circuit: "Streets of Detroit",
    series: "indycar",
    slugs: ["detroit-grand-prix-2027-indycar-2027"],
    place: "downtown Detroit",
    caption:
      "Detroit, with a pin on the riverfront around the Renaissance Center that hosts the circuit. Map illustration, not a photo of the race and not the track layout."
  },
  {
    id: "markham-street-map",
    circuit: "Streets of Markham",
    series: "indycar",
    slugs: ["indy-at-markham-2027-indycar-2027"],
    place: "Markham, Ontario",
    caption:
      "Markham, with a pin on Markham Centre, which hosts the circuit. Map illustration, not a photo of the race and not the track layout."
  },
  {
    id: "sanya-haitang-map",
    circuit: "Sanya Street Circuit",
    series: "formula-e",
    slugs: ["sanya-e-prix-2027-formula-e-2027"],
    place: "Haitang Bay in Sanya",
    caption:
      "Haitang Bay in Sanya, with a pin on the seafront that hosts the circuit. Map illustration, not a photo of the race and not the track layout."
  },
  {
    id: "jeddah-corniche-map",
    circuit: "Jeddah Corniche Circuit",
    series: "formula-e",
    slugs: [
      "jeddah-e-prix-2027-race-1-formula-e-2027",
      "jeddah-e-prix-2027-race-2-formula-e-2027"
    ],
    place: "the Jeddah corniche",
    caption:
      "The Jeddah corniche, with a pin on the seafront that hosts the circuit. Map illustration, not a photo of the race and not the track layout."
  }
] as const

describe("OpenStreetMap locator map heroes", () => {
  const pages = LOCATOR_MAPS.flatMap(map =>
    map.slugs.map(slug => [slug, map] as const)
  )

  it("registers each map with its OpenStreetMap credit, alt text and caption", () => {
    for (const map of LOCATOR_MAPS) {
      const entry = RACE_HERO_MAPS.find(item => item.id === map.id)
      expect(entry, map.id).toBeDefined()
      expect(entry!.races.map(race => race.slug)).toEqual([...map.slugs])
      expect(entry!.caption).toBe(map.caption)
      expect(entry!.alt).toMatch(new RegExp(`^Abstract map of ${map.place}`))
      expect(entry!.alt).toMatch(/No circuit layout is drawn\.$/)
      expect(entry!.creditsLine).toMatch(
        /no circuit layout is drawn\. It is drawn from OpenStreetMap data\.$/
      )
      expect(entry!.credit).toEqual({
        holder: "OpenStreetMap contributors",
        holderUrl: "https://www.openstreetmap.org/copyright",
        licence: "ODbL",
        licenceUrl: "https://opendatacommons.org/licenses/odbl/"
      })
      expect(entry!.wide.light).toMatchObject({ width: 1600, height: 900 })
      expect(entry!.tall.dark).toMatchObject({ width: 960, height: 1200 })
      for (const crop of ["wide", "tall"] as const) {
        for (const theme of ["light", "dark"] as const) {
          const file = entry![crop][theme].src
          expect(file).toBe(
            `/images/race-heroes/${map.id}-${crop}-${theme}.webp`
          )
          expect(
            existsSync(path.join(process.cwd(), "public", file)),
            file
          ).toBe(true)
        }
      }
    }
  })

  it.each(pages)("opens %s with its map, caption and credit", (slug, map) => {
    const html = hero(race(slug, map.circuit, map.series))
    expect(html).toContain(`data-race-hero-map="${map.id}"`)
    expect(html).toContain(`${map.id}-wide-light.webp`)
    expect(html).toContain(`${map.id}-tall-dark.webp`)
    expect(html).toContain("bg-black/30")
    expect(visible(html)).toContain(map.caption)
    expect(html).toContain("data-race-hero-caption")
    expect(visible(html)).toContain(
      "Map data © OpenStreetMap contributors , ODbL"
    )
    expectWrittenMapCredit(html)
    expect(visible(html)).not.toContain("Photo:")
    expect(html).not.toContain("data-race-hero-fallback")
    expectNoPlaceholder(html, slug)
  })
})

/** Once on the hero and once under it on phones, never behind a button. */
function expectWrittenMapCredit(html: string) {
  expect(html).toContain('class="rg-hero-map-line"')
  expect(html).toContain('class="rg-credit"')
  expect(html.match(/race-hero-map-credit/g)).toHaveLength(2)
  expect(html).not.toContain("data-photo-attribution")
}

describe("a venue hero without a photograph falls back to the page's map", () => {
  const slug = "detroit-grand-prix-2027-indycar-2027"
  const base = () =>
    indyCarHeroModel({
      season: 2027,
      series: { slug: "indycar" },
      circuit: { name: "Streets of Detroit" }
    })!
  const venueHero = (model: ReturnType<typeof base>) =>
    render(
      createElement(RaceHero, {
        race: race(slug, "Streets of Detroit", "indycar"),
        onTabChange: () => undefined,
        venue: model
      })
    )

  it("shows the map, its caption, credit and 30% layer where the venue has no photo", () => {
    const model = { ...base(), photo: null, mobilePhoto: null }
    const html = venueHero(model)
    expect(html).toContain("data-race-venue-hero")
    expect(html).toContain('data-race-hero-map="detroit-street-map"')
    expect(html).toContain("detroit-street-map-wide-dark.webp")
    expect(html).toContain("bg-black/30")
    expect(visible(html)).toContain(
      "Detroit, with a pin on the riverfront around the Renaissance Center that hosts the circuit."
    )
    expect(html).toContain("data-race-hero-caption")
    expect(visible(html)).toContain(
      "Map data © OpenStreetMap contributors , ODbL"
    )
    expectWrittenMapCredit(html)
    expect(html).toContain('href="https://www.openstreetmap.org/copyright"')
    // The venue's own title and eyebrow still lead the page.
    expect(visible(html)).toContain(model.title)
    expect(html).not.toContain("data-race-hero-fallback")
    expect(html).not.toContain("data-race-venue-photo")
    expectNoPlaceholder(html, slug)
  })

  it("keeps the venue photograph, with no map, where the venue has one", () => {
    const model = base()
    expect(model.photo).not.toBeNull()
    const html = venueHero(model)
    expect(html).not.toContain("data-race-hero-map")
    expect(html).not.toContain("detroit-street-map")
    expect(visible(html)).not.toContain("Map data ©")
    expect(visible(html)).toContain("Photo:")
  })

  it("keeps the designed tile where the venue has neither photo nor map", () => {
    const model = {
      ...indyCarHeroModel({
        season: 2027,
        series: { slug: "indycar" },
        circuit: { name: "Barber Motorsports Park" }
      })!,
      photo: null,
      mobilePhoto: null
    }
    const html = render(
      createElement(RaceHero, {
        race: race(
          "indy-grand-prix-at-barber-2027-indycar-2027",
          "Barber Motorsports Park",
          "indycar"
        ),
        onTabChange: () => undefined,
        venue: model
      })
    )
    expect(html).not.toContain("data-race-hero-map")
    expect(html).toContain("data-race-hero-fallback")
  })
})

describe("Sepang 2026 photograph hero", () => {
  const slug = "grand-prix-of-malaysia-2026-motogp-2026"
  const sepang = "Petronas Sepang International Circuit"

  it("shows the 2014 photograph with its phone crop, caption and credit", () => {
    const html = hero(race(slug, sepang, "motogp"))
    expect(html).toContain(
      '<source media="(max-width: 767px)" srcSet="/images/race-cards/sepang-motogp-2014-pack-mobile.webp" width="960" height="1200"'
    )
    expect(html).toContain(
      'src="/images/race-cards/sepang-motogp-2014-pack.webp"'
    )
    expect(html).toContain("sepang-motogp-2014-pack-1800.webp 1800w")
    expect(visible(html)).toContain(
      "Riders sweep through a corner in front of a packed grandstand on the opening lap of the 2014 Malaysian Grand Prix at Sepang."
    )
    expect(visible(html)).toContain("Photo: Box Repsol, CC BY 2.0")
    expect(html).not.toContain("data-race-hero-fallback")
    expectNoPlaceholder(html, slug)
  })

  it("belongs to that race only", () => {
    for (const [other, series] of [
      ["grand-prix-of-malaysia-2028-motogp-2028", "motogp"],
      ["bahrain-grand-prix-in-malaysia-2026-f1-2026", "f1"]
    ]) {
      const image = raceCardImage(race(other, sepang, series))
      expect(image.src).toBeNull()
      expect(image.hero).toBeNull()
      expect(hero(race(other, sepang, series))).not.toContain("Box Repsol")
    }
  })
})

describe("race heroes without a photograph", () => {
  it("draws the circuit outline with its map credit", () => {
    // A later season of the same circuit: the 2027 page has its own map.
    const html = hero(
      race(
        "detroit-grand-prix-2030-indycar-2030",
        "Streets of Detroit",
        "indycar"
      )
    )
    expect(html).toContain(
      'data-race-hero-outline="/images/track-maps/streets-of-detroit.svg"'
    )
    expect(html).not.toContain("data-circuit-glyph")
    expect(visible(html)).toContain(
      "Map data © OpenStreetMap contributors , ODbL"
    )
    expect(visible(html)).not.toContain("Photo:")
    expectNoPlaceholder(html, "detroit")
  })

  it("keeps the glyph where no outline is on file", () => {
    const html = hero(
      race(
        "tokyo-e-prix-2026-race-1-formula-e-2026",
        "Tokyo Street Circuit",
        "formula-e"
      )
    )
    expect(html).toContain("data-race-hero-fallback")
    expect(html).toContain("data-circuit-glyph")
    expect(html).not.toContain("data-race-hero-outline")
    expect(html).not.toContain("OpenStreetMap")
    expectNoPlaceholder(html, "tokyo")
  })
})

describe("IndyCar places with no drawing of their own", () => {
  const built = INDYCAR_VENUES.filter(venue => venue.status === "built")
  const page = (
    venue: (typeof built)[number],
    coordinates?: { latitude: number; longitude: number }
  ) => render(createElement(IndyCarRaceTemplate, { venue, coordinates }))
  const gettingThere = (html: string) =>
    html.slice(html.indexOf('id="travel"'), html.indexOf('id="tips"'))

  it.each(built.map(venue => [venue.slug, venue] as const))(
    "never shows a placeholder for %s",
    (slug, venue) => {
      expectNoPlaceholder(page(venue), slug)
      expectNoPlaceholder(
        page(venue, { latitude: 39.1, longitude: -94.8 }),
        slug
      )
      expectNoPlaceholder(
        render(createElement(IndyCarCircuitBlock, { venue })),
        slug
      )
      const model = indyCarHeroModel({
        season: 2027,
        series: { slug: "indycar" },
        circuit: { name: venue.name }
      })
      expectNoPlaceholder(
        render(
          createElement(RaceHero, {
            race: race(slug, venue.name, "indycar"),
            onTabChange: () => undefined,
            venue: model
          })
        ),
        slug
      )
    }
  )

  it("never shows a placeholder for a venue with nothing on file", () => {
    expectNoPlaceholder(page(FIXTURE_VENUE), "fixture")
    expectNoPlaceholder(
      render(createElement(IndyCarCircuitBlock, { venue: FIXTURE_VENUE })),
      "fixture circuit block"
    )
    expectNoPlaceholder(
      render(createElement(PhotoSlot, { photo: null })),
      "guide photo"
    )
  })

  it("shows a location map where a getting-there map is not drawn", () => {
    const kansas = built.find(venue => venue.slug === "kansas-speedway")!
    const travel = gettingThere(
      page(kansas, { latitude: 39.1158, longitude: -94.8306 })
    )
    expect(travel).toContain("data-location-map")
    expect(travel).toContain("Location map showing Kansas Speedway")
    expect(visible(travel)).toContain(
      "Location map. For location only. Not for navigation. Map: Natural Earth (public domain)"
    )
    expect(visible(travel)).not.toContain("We don't have a photo")
    // Its places are listed without numbers that match no pin.
    expect(travel).toContain('aria-label="Places to know"')
    expect(travel).not.toContain('aria-label="Map key"')
  })

  it("draws the venue when its coordinates are missing", () => {
    const art = (slug: string) =>
      gettingThere(
        page(built.find(venue => venue.slug === slug)!, {
          latitude: 0,
          longitude: 0
        })
      )
    expect(art("phoenix-raceway")).not.toContain("data-location-map")
    expect(art("phoenix-raceway")).toContain('data-indycar-art="outline"')
    expect(art("streets-of-markham")).toContain('data-indycar-art="card"')
  })

  it("keeps our own drawings where there are some", () => {
    const speedway = built.find(
      venue => venue.slug === "indianapolis-motor-speedway"
    )!
    const travel = gettingThere(
      page(speedway, { latitude: 39.7983, longitude: -86.2327 })
    )
    expect(travel).toContain("/maps/indycar/indianapolis-motor-speedway")
    expect(travel).not.toContain("data-location-map")
    expect(travel).toContain('aria-label="Map key"')
  })

  it("never shows a placeholder in the IndyCar guides", async () => {
    for (const slug of [
      "indianapolis-500-2027-first-timer-guide",
      "indycar-2027-ticket-on-sale-dates"
    ]) {
      const html = render(
        await GuidePage({ params: Promise.resolve({ slug }) })
      )
      expectNoPlaceholder(html, slug)
    }
  })
})

describe("image credits", () => {
  it("lists the map illustrations and the Sepang photograph", () => {
    const html = render(createElement(ImageCreditsPage))
    for (const [slug] of MAP_PAGES) {
      expect(html).toContain(`href="/races/${slug}"`)
    }
    expect(visible(html)).toContain(
      "a map of Madrid with a pin on the IFEMA area; no circuit layout is drawn"
    )
    expect(html).toContain('data-race-page-map="lusail-outline"')
    for (const map of LOCATOR_MAPS) {
      expect(html).toContain(`data-race-page-map="${map.id}"`)
      for (const slug of map.slugs) {
        expect(html).toContain(`href="/races/${slug}"`)
      }
    }
    // Credited as map data, once for each of the seven maps in the list.
    const credits = visible(html).match(
      /Map data © OpenStreetMap contributors , ODbL/g
    )
    expect(credits?.length ?? 0).toBeGreaterThanOrEqual(RACE_HERO_MAPS.length)
    expect(html).toContain(
      'href="/races/grand-prix-of-malaysia-2026-motogp-2026"'
    )
    expect(html).toContain("Dani_Pedrosa_leads_the_pack_2014_Sepang")
  })
})
