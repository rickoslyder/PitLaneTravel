import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import { CIRCUIT_PHOTOS, findCircuitPhoto } from "@/data/circuit-photos"
import { buildCircuitHub } from "@/lib/circuit-hub-data"
import { IMAGE_CREDIT_PHOTOS, photographFileKey } from "@/lib/image-credits"
import type { HubCircuit, HubSeries } from "@/lib/circuit-hubs"
import { houseCreditHtml } from "@/lib/circuit-photo-credit"
import { slugify } from "@/lib/series"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

const LOCATOR = "We don't have a photo of this circuit yet."
const NOW = new Date("2026-12-01T12:00:00.000Z")
const STAMP = new Date("2026-01-01T00:00:00.000Z")

/**
 * Hubs that had no photograph filed for them in the circuit registry until a
 * credited hero was added. The first seven showed only a locator map. Of the
 * last five, ExCeL London did too; the other four borrowed a race-card
 * photograph through the fallback.
 */
const HUBS = [
  ["balaton-park-circuit", "Balaton Park Circuit", "Laszlo Szilagyi"],
  ["brands-hatch", "Brands Hatch", "Matt Buck"],
  ["fuji-speedway", "Fuji Speedway", "MATSUOKA Kohei"],
  ["mobility-resort-motegi", "Mobility Resort Motegi", "Abasaa"],
  ["nashville-superspeedway", "Nashville Superspeedway", "Eddie Maloney"],
  [
    "phillip-island-grand-prix-circuit",
    "Phillip Island Grand Prix Circuit",
    "Tom Reynolds"
  ],
  [
    "streets-of-washington-temporary-circuit-around-the-national-mall",
    "Streets of Washington (temporary circuit around the National Mall)",
    "Sgt. 1st Class Curt Loter"
  ],
  ["adelaide-street-circuit", "Adelaide Street Circuit", "Yu Chu Chin"],
  [
    "autodromo-internacional-ayrton-senna",
    "Autódromo Internacional Ayrton Senna",
    "Boaventuravinicius"
  ],
  ["circuito-del-jarama", "Circuito del Jarama", "Benjamín Núñez González"],
  ["excel-london-circuit", "ExCeL London Circuit", "Matt Buck"],
  ["sao-paulo-street-circuit", "São Paulo Street Circuit", "Deni Williams"]
] as const

/** The day each hub's licence was read on its file page, where recorded. */
const LICENCE_CHECKED_ON: Readonly<Record<string, string>> = {
  "adelaide-street-circuit": "2026-12-15",
  "autodromo-internacional-ayrton-senna": "2026-12-15",
  "circuito-del-jarama": "2026-12-15",
  "excel-london-circuit": "2026-12-15",
  "sao-paulo-street-circuit": "2026-12-15"
}

const SERIES: HubSeries = { slug: "indycar", name: "IndyCar", sortOrder: 3 }

function hubCircuit(name: string): HubCircuit {
  return {
    id: `circuit-${slugify(name)}`,
    name,
    location: "Example City",
    country: "United States",
    latitude: "40.0000000",
    longitude: "-90.0000000",
    imageUrl: null,
    trackMapUrl: null,
    timezoneId: "America/New_York",
    timezoneName: null,
    openf1Key: null,
    openf1ShortName: null,
    websiteUrl: null,
    createdAt: STAMP,
    updatedAt: STAMP,
    series: [SERIES]
  }
}

const decode = (html: string) =>
  html
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
const text = (html: string) => decode(html.replace(/<[^>]+>/g, ""))

describe("hero photographs for the hubs that had none", () => {
  function webpSize(file: string): { width: number; height: number } {
    const bytes = readFileSync(file)
    expect(bytes.subarray(12, 16).toString("ascii")).toBe("VP8 ")
    return {
      width: bytes.readUInt16LE(26) & 0x3fff,
      height: bytes.readUInt16LE(28) & 0x3fff
    }
  }

  it.each(HUBS)(
    "files a credited hero photograph for %s",
    (slug, name, author) => {
      expect(slugify(name)).toBe(slug)
      const photo = findCircuitPhoto(slug, "photo-hero")
      expect(photo).not.toBeNull()
      expect(photo?.author).toBe(author)
      expect(photo?.licence).toMatch(/^(?:CC BY(?:-SA)? \d\.\d|Public domain)$/)
      expect(photo?.licenceUrl).toMatch(/^https:\/\//)
      expect(photo?.licenceCheckedOn).toBe(LICENCE_CHECKED_ON[slug])
      expect(photo?.sourcePageUrl).toMatch(
        /^https:\/\/commons\.wikimedia\.org\/wiki\/File:.+\.(?:jpg|JPG)$/
      )
      expect(photo?.credit).toContain(`Photo: ${author}, `)
      expect(photo?.credit).toContain("via Wikimedia Commons")
      expect(photo?.creditHtml).toContain(`>${author}</a>`)
      expect(photo?.creditHtml).toContain(`href="${photo?.sourcePageUrl}"`)
      expect(photo?.creditHtml).toContain(`href="${photo?.licenceUrl}"`)
      expect(photo?.alt).toMatch(/^[A-Z].+[.!]$/)
      expect(photo?.sizes).toEqual([
        { width: 768, height: 432 },
        { width: 1200, height: 675 },
        { width: 1800, height: 1012 }
      ])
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

      // The photograph is filed for this hub alone and is listed once on /image-credits.
      const key = photographFileKey(photo!.sourcePageUrl)
      expect(
        CIRCUIT_PHOTOS.filter(
          entry => photographFileKey(entry.sourcePageUrl) === key
        )
      ).toEqual([photo])
      const rows = IMAGE_CREDIT_PHOTOS.filter(
        entry => photographFileKey(entry.commonsUrl) === key
      )
      expect(rows).toHaveLength(1)
      expect(rows[0]?.src).toBe(`/images/circuits/${slug}/photo-hero-1200.webp`)
      // The hub is its first use. NASCAR pages, race pages and guides that show
      // the photograph follow.
      expect(rows[0]?.usedOn[0]).toEqual({
        href: `/circuits/${slug}`,
        name: expect.any(String)
      })
      // A circuit that NASCAR races at lists the series and race pages too,
      // and a circuit shown in a guide lists that guide.
      for (const use of rows[0]?.usedOn.slice(1) ?? []) {
        expect(
          /^\/guides\//.test(use.href) ||
            /^\/(series\/nascar|races\/.+-nascar-2027)$/.test(use.href) ||
            /^\/races\/.+-2027$/.test(use.href)
        ).toBe(true)
      }

      // The hub opens with the photograph in place of the locator map.
      const hub = buildCircuitHub({
        circuit: hubCircuit(name),
        races: [],
        grandstands: [],
        locations: [],
        transport: [],
        now: NOW
      })
      expect(hub.hero.image).toMatchObject({
        kind: "licensed",
        src: `/images/circuits/${slug}/photo-hero-1200.webp`,
        width: 1200,
        height: 675,
        alt: photo?.alt,
        author,
        sourcePageUrl: photo?.sourcePageUrl
      })
      const html = renderToStaticMarkup(createElement(CircuitHubView, { hub }))
      expect(html).toContain(
        ` src="/images/circuits/${slug}/photo-hero-1200.webp"`
      )
      expect(decode(html)).toContain(`alt="${photo?.alt}"`)
      expect(html).toContain(houseCreditHtml(photo!.creditHtml))
      if (photo?.caption) expect(text(html)).toContain(photo.caption)
      expect(html).not.toContain(LOCATOR)
    }
  )
})
