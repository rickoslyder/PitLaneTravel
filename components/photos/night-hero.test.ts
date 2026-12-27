import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import ImageCreditsPage from "@/app/(marketing)/image-credits/page"
import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import { RaceHero } from "@/components/races/hero/RaceHero"
import { raceNightHero } from "@/data/circuit-photos"
import { buildCircuitHub } from "@/lib/circuit-hub-data"
import { IMAGE_CREDIT_PHOTOS } from "@/lib/image-credits"
import type { RaceWithDetails } from "@/types/race"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

const SLUG = "24-hours-of-le-mans-2027-wec-2027"
const FOLDER = "/images/circuits/circuit-de-la-sarthe"
const WIDE = `${FOLDER}/le-mans-esses-night-2014.webp`
const HERO_1800 = `${FOLDER}/le-mans-esses-night-2014-hero-1800.webp`
const MOBILE = `${FOLDER}/le-mans-esses-night-2014-mobile.webp`
const CREDIT =
  "Photo: Nic Redhead, CC BY-SA 2.0 (cropped), via Wikimedia Commons"
const ALT =
  "Light trails tracing an S-bend at the Circuit de la Sarthe during the 24 Hours of Le Mans at night"
const SOURCE =
  "https://commons.wikimedia.org/wiki/File:Le_Mans_Esses_at_night.jpg"

const text = (html: string) => html.replace(/<[^>]+>/g, "")

function creditText(html: string): string {
  const match = /data-night-hero-credit="".*?<p>(.*?)<\/p>/.exec(html)
  return text(match?.[1] ?? "")
}

function expectNightHero(html: string) {
  expect(html).toContain(` src="${WIDE}"`)
  expect(html).toContain(`srcSet="${WIDE} 1600w, ${HERO_1800} 1800w"`)
  expect(html).toContain(`srcSet="${MOBILE}"`)
  expect(html).toContain(`alt="${ALT}"`)
  expect(html).toContain("night-hero-scrim")
  expect(html).toContain(`href="${SOURCE}"`)
  expect(creditText(html)).toBe(CREDIT)
}

function webpSize(src: string) {
  const bytes = readFileSync(path.join(process.cwd(), "public", src))
  expect(bytes.subarray(12, 16).toString("ascii")).toBe("VP8 ")
  return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff]
}

describe("Le Mans night photograph", () => {
  it("ships the three files at their sizes", () => {
    expect(webpSize(WIDE)).toEqual([1600, 900])
    expect(webpSize(HERO_1800)).toEqual([1800, 1012])
    expect(webpSize(MOBILE)).toEqual([960, 1200])
    expect(
      readdirSync(path.join(process.cwd(), "public", FOLDER)).sort()
    ).toEqual([HERO_1800, MOBILE, WIDE].map(file => path.basename(file)).sort())
  })

  it("is the hero of the 2027 race page, with light text and the credit", () => {
    const race = {
      id: "le-mans",
      name: "24 Hours of Le Mans 2027",
      slug: SLUG,
      date: "2027-06-12T14:00:00.000Z",
      season: 2027,
      country: "France",
      status: "upcoming",
      series: { short_name: "WEC", slug: "wec", name: "WEC" },
      circuit: {
        name: "Circuit de la Sarthe",
        location: "Le Mans",
        country: "France",
        image_url: null,
        timezone_id: "Europe/Paris"
      }
    } as unknown as RaceWithDetails
    const html = renderToStaticMarkup(
      createElement(RaceHero, {
        race,
        onTabChange: () => undefined,
        ticketListings: "empty",
        nightPhoto: raceNightHero(SLUG)
      })
    )
    expectNightHero(html)
    expect(html).toMatch(/<h1 class="rg-h1 text-h1/)
    expect(html).not.toContain("from-background/90")
    expect(html).not.toContain("Race photo coming soon.")
    expect(html).toContain("data-race-ticket-chip")
    expect(html).toContain("Tickets on sale")
    expect(text(html)).not.toContain("listed yet")
  })

  it("is only filed for that race", () => {
    expect(raceNightHero("24-hours-of-le-mans-2026-wec-2026")).toBeNull()
    expect(raceNightHero(null)).toBeNull()
  })

  it("is the hero of the circuit page, behind the title", () => {
    const hub = buildCircuitHub({
      circuit: {
        id: "sarthe",
        name: "Circuit de la Sarthe",
        location: "Le Mans",
        country: "France",
        latitude: "47.9500000",
        longitude: "0.2240000",
        imageUrl: null,
        websiteUrl: null,
        series: [{ slug: "wec", name: "WEC", sortOrder: 1 }]
      },
      races: [],
      grandstands: [],
      locations: [],
      transport: [],
      now: new Date("2026-12-07T12:00:00.000Z")
    } as unknown as Parameters<typeof buildCircuitHub>[0])
    const page = renderToStaticMarkup(createElement(CircuitHubView, { hub }))
    const from = page.indexOf('aria-labelledby="hero"')
    const html = page.slice(from, page.indexOf("</section>", from))
    expectNightHero(html)
    expect(html).toMatch(/<header class="[^"]*text-white/)
    expect(html.indexOf("<img")).toBeLessThan(html.indexOf("<h1"))
  })

  it("is listed on the image credits page with every use", () => {
    const listed = IMAGE_CREDIT_PHOTOS.filter(
      entry => entry.commonsUrl === SOURCE
    )
    expect(listed).toHaveLength(1)
    expect(listed[0]).toMatchObject({
      alt: ALT,
      author: "Nic Redhead",
      licence: "CC BY-SA 2.0",
      licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
    })
    // The race page and the hub, then the guides that show it: the
    // first-timer guide opens with it.
    const uses = listed[0]?.usedOn ?? []
    expect(uses.slice(0, 2)).toEqual([
      { href: `/races/${SLUG}`, name: "24 Hours of Le Mans 2027" },
      {
        href: "/circuits/circuit-de-la-sarthe",
        name: "Circuit de la Sarthe"
      }
    ])
    expect(uses).toContainEqual({
      href: "/guides/24-hours-of-le-mans-2027-first-timer-guide",
      name: expect.any(String)
    })
    for (const use of uses.slice(2)) {
      expect(use.href).toMatch(/^\/guides\//)
    }
    const html = renderToStaticMarkup(createElement(ImageCreditsPage))
    expect(html).toContain(`aria-label="Show photograph credit. ${CREDIT}"`)
  })
})
