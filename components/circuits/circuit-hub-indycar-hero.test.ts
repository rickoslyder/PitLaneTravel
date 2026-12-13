import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import ImageCreditsPage from "@/app/(marketing)/image-credits/page"
import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import { findCircuitPhoto } from "@/data/circuit-photos"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"
import { buildCircuitHub } from "@/lib/circuit-hub-data"
import { IMAGE_CREDIT_PHOTOS } from "@/lib/image-credits"
import { slugify } from "@/lib/series"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

const VENUES = [
  "Streets of St. Petersburg",
  "Phoenix Raceway",
  "Streets of Arlington",
  "Barber Motorsports Park",
  "Streets of Long Beach",
  "Indianapolis Motor Speedway Road Course",
  "Streets of Detroit",
  "Road America",
  "Mid-Ohio Sports Car Course",
  "Streets of Markham",
  "Kansas Speedway",
  "World Wide Technology Raceway (Gateway)",
  "Portland International Raceway",
  "Milwaukee Mile",
  "WeatherTech Raceway Laguna Seca"
].map(name => [slugify(name), name] as const)

const LOCATOR = "We don't have a photo of this circuit yet."

const decode = (html: string) =>
  html
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
const text = (html: string) => decode(html.replace(/<[^>]+>/g, ""))

function heroSection(name: string): string {
  const hub = buildCircuitHub({
    circuit: {
      id: slugify(name),
      name,
      location: "Example City",
      country: "United States",
      latitude: "40.0000000",
      longitude: "-90.0000000",
      imageUrl: null,
      websiteUrl: null,
      series: [{ slug: "indycar", name: "IndyCar", sortOrder: 1 }]
    } as unknown as Parameters<typeof buildCircuitHub>[0]["circuit"],
    races: [],
    grandstands: [],
    locations: [],
    transport: [],
    now: new Date("2026-12-01T12:00:00.000Z")
  } as unknown as Parameters<typeof buildCircuitHub>[0])
  const html = renderToStaticMarkup(createElement(CircuitHubView, { hub }))
  const from = html.indexOf('aria-labelledby="hero"')
  expect(from).toBeGreaterThan(-1)
  return html.slice(from, html.indexOf("</section>", from))
}

describe("circuit page heroes at IndyCar venues", () => {
  it("covers every venue hero without a licensed circuit hero", () => {
    const expected = Object.entries(INDYCAR_VENUE_PHOTOS)
      .filter(
        ([slug, set]) => set.hero && !findCircuitPhoto(slug, "photo-hero")
      )
      .map(([slug]) => slug)
    expect(VENUES.map(([slug]) => slug).sort()).toEqual(expected.sort())
  })

  it.each(VENUES)("shows the venue hero for %s", (slug, name) => {
    const set = INDYCAR_VENUE_PHOTOS[slug]!
    const hero = set.hero!
    const mobile = set["hero-mobile"]!
    expect(mobile.commonsUrl).toBe(hero.commonsUrl)
    const html = heroSection(name)
    expect(html).toContain(` src="${hero.src}"`)
    expect(html).toContain(`srcSet="${hero.srcSet}"`)
    expect(html).toContain(
      `<source media="(max-width: 767px)" srcSet="${mobile.src}"/>`
    )
    expect(decode(html)).toContain(`alt="${hero.alt}"`)
    expect(text(html)).toContain(hero.caption)
    expect(text(html)).toContain(`Photo: ${hero.author}, ${hero.licence}`)
    expect(html).toContain('loading="eager"')
    expect(html).toContain('fetchPriority="high"')
    expect(text(html)).not.toContain(LOCATOR)
  })

  it.each(["Circuit de Barcelona-Catalunya", "Indianapolis Motor Speedway"])(
    "keeps the licensed circuit hero for %s",
    name => {
      const html = heroSection(name)
      expect(html).not.toContain("data-indycar-photo")
      expect(html).not.toContain(INDYCAR_VENUE_PHOTOS[slugify(name)]!.hero!.src)
    }
  )

  it("lists each circuit page once under its hero's uses", () => {
    for (const [slug] of VENUES) {
      const hero = INDYCAR_VENUE_PHOTOS[slug]!.hero!
      const entry = IMAGE_CREDIT_PHOTOS.find(
        photo => photo.commonsUrl === hero.commonsUrl
      )
      const uses = entry?.usedOn.filter(use =>
        use.href.startsWith(`/circuits/${slug}`)
      )
      expect(uses, slug).toHaveLength(1)
    }
  })
})

describe("the dated credit on /image-credits", () => {
  const photo =
    INDYCAR_VENUE_PHOTOS["circuit-de-barcelona-catalunya"]!["getting-there"]!
  const line =
    "Photo: Government of Catalonia, Generalitat de Catalunya legal notice, August 31, 2023, via Wikimedia Commons"

  it("reads exactly as the source asks, with both links", () => {
    const html = renderToStaticMarkup(createElement(ImageCreditsPage))
    const entry = html
      .split("<li")
      .find(item => item.includes("August 31, 2023"))!
    expect(entry).toContain(`<span class="min-w-0">${line}</span>`)
    const details = entry.slice(entry.indexOf("race-photo-credit-details"))
    const visible = details.slice(details.indexOf(">") + 1)
    expect(text(visible.slice(0, visible.indexOf("</div>")))).toBe(line)
    expect(visible).toContain(`href="${photo.commonsUrl}"`)
    expect(visible).toContain(`href="${photo.licenceUrl}"`)
    expect(visible).toContain(">Generalitat de Catalunya legal notice</a>")
    expect(text(entry)).not.toMatch(/cropped/i)
  })
})
