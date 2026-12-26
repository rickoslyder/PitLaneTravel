import { describe, expect, it } from "vitest"
import nextConfig from "../next.config.mjs"
import {
  getGuidePresentation,
  guidePhotoRefs,
  guidePresentationSlugs
} from "@/lib/guide-presentation"
import { resolveGuideHero } from "@/components/guides/guide-hero"
import { resolveGuidePhoto } from "@/lib/guide-photos"
import { getGuide, listGuides } from "@/lib/guides"
import {
  IMAGE_CREDIT_PHOTOS,
  imageCreditMaps,
  photographFileKey
} from "@/lib/image-credits"
import { RACE_CARD_MAPS } from "@/data/race-card-photos"
import { guideFigurePhotoCredits } from "@/components/guides/guide-figures"

function rowsFor(sourcePageUrl: string) {
  return IMAGE_CREDIT_PHOTOS.filter(row => row.commonsUrl === sourcePageUrl)
}

describe("the credits list names the guides that show a photograph", () => {
  it("lists once every photograph a guide shows, with that guide as a use", () => {
    expect(guidePresentationSlugs().length).toBeGreaterThan(0)
    for (const slug of guidePresentationSlugs()) {
      const presentation = getGuidePresentation(slug)
      expect(presentation, slug).not.toBeNull()
      const use = { href: `/guides/${slug}`, name: getGuide(slug)!.title }
      const refs = guidePhotoRefs(presentation!)
      // A guide whose article draws its own hero figure lists no
      // presentation photograph here.
      if (refs.length === 0) {
        expect(resolveGuideHero(slug)?.kind, slug).toBe("figure")
        continue
      }
      for (const ref of refs) {
        const photo = resolveGuidePhoto(ref)
        expect(photo, `${slug}: ${ref.alt}`).not.toBeNull()
        const rows = rowsFor(photo!.sourcePageUrl)
        expect(rows, `${slug}: ${photo!.sourcePageUrl}`).toHaveLength(1)
        expect(rows[0].usedOn).toContainEqual(use)
      }
    }
  })

  it("names a guide once on each photograph it shows", () => {
    // The trip-cost guide opens with six venue cards and photographs every
    // race card, so the same file appears on the page more than once.
    const href = "/guides/indycar-race-trip-cost-2027"
    const listed = IMAGE_CREDIT_PHOTOS.filter(row =>
      row.usedOn.some(use => use.href === href)
    )
    expect(listed.length).toBeGreaterThan(10)
    for (const row of listed) {
      expect(row.usedOn.filter(use => use.href === href)).toHaveLength(1)
    }
  })

  it("lists the two photographs filed for the where-to-stay guide", () => {
    const href = "/guides/where-to-stay-f1-race-weekend"
    const rows = IMAGE_CREDIT_PHOTOS.filter(row =>
      row.usedOn.some(use => use.href === href)
    )
    const camping = rowsFor(
      "https://commons.wikimedia.org/wiki/File:Litchlake_Farm_Camping_Grounds_at_Silverstone_-_geograph.org.uk_-_4611847.jpg"
    )
    const town = rowsFor(
      "https://commons.wikimedia.org/wiki/File:Hohenstein-Ernstthal,_der_Neumarkt.jpg"
    )
    expect(camping).toHaveLength(1)
    expect(town).toHaveLength(1)
    expect(camping[0].usedOn).toEqual([{ href, name: expect.any(String) }])
    expect(town[0].usedOn).toEqual([{ href, name: expect.any(String) }])
    for (const row of [camping[0], town[0]]) {
      expect(row.author.length).toBeGreaterThan(1)
      expect(row.licence).toMatch(/^CC BY/)
      expect(row.licenceUrl).toMatch(/^https:\/\/creativecommons\.org\//)
      expect(row.alt.length).toBeGreaterThan(20)
    }
    expect(rows.length).toBeGreaterThan(2)
  })

  it("lists every photograph a guide figure credits in its caption", () => {
    const credits = guideFigurePhotoCredits()
    expect(credits.length).toBeGreaterThan(3)
    for (const figure of credits) {
      const row = IMAGE_CREDIT_PHOTOS.find(
        entry =>
          photographFileKey(entry.commonsUrl) ===
          photographFileKey(figure.commonsUrl)
      )
      // A photograph another page already lists gains this page as a use.
      expect(row, `${figure.routeKey}: ${figure.id}`).toBeDefined()
      expect(row!.usedOn, `${figure.routeKey}: ${figure.id}`).toContainEqual({
        href: `/guides/${figure.routeKey}`,
        name: getGuide(figure.routeKey.split("/")[0])!.title
      })
    }
    // These three are listed for their guide alone: no other page had them.
    for (const id of [
      "hero-yas-sunset",
      "hero-maiden-tower",
      "b3-bulvar-night"
    ]) {
      const figure = credits.find(entry => entry.id === id)
      expect(figure, id).toBeDefined()
      const row = IMAGE_CREDIT_PHOTOS.find(
        entry => entry.commonsUrl === figure!.commonsUrl
      )!
      expect(row.src, id).toBe(figure!.src)
      expect(row.alt, id).toBe(figure!.alt)
      expect(row.author, id).toBe(figure!.author)
      expect(row.licence, id).toBe(figure!.licence)
      expect(row.licenceUrl, id).toBe(figure!.licenceUrl)
      expect(row.usedOn, id).toHaveLength(1)
    }
  })

  it("has no file listed twice", () => {
    const files = IMAGE_CREDIT_PHOTOS.map(row => row.commonsUrl)
    expect(new Set(files).size).toBe(files.length)
  })
})

describe("the credits list can be built where the credits page runs", () => {
  it("reads the guide files, so the credits page keeps them in its server trace", () => {
    // Every guide file is read to name the guides on the credits page. A
    // serverless function only receives the files traced for its route, so
    // without this entry the credits page would fail when it next renders.
    const includes = nextConfig.outputFileTracingIncludes as Record<
      string,
      readonly string[]
    >
    expect(includes["/image-credits"]).toContain("./content/guides/**/*")
  })

  it("names each guide by its published title", () => {
    const titles = new Set(listGuides().map(guide => guide.title))
    const guideUses = IMAGE_CREDIT_PHOTOS.flatMap(row => row.usedOn).filter(
      use => use.href.startsWith("/guides/")
    )
    expect(guideUses.length).toBeGreaterThan(10)
    for (const use of guideUses) {
      expect(titles.has(use.name), `${use.href}: ${use.name}`).toBe(true)
    }
  })
})

describe("the credits list names every locator map and where it appears", () => {
  const maps = imageCreditMaps()

  it("lists the seven maps, each as OpenStreetMap map data under ODbL", () => {
    expect(maps.map(map => map.id)).toEqual([
      "lusail-outline",
      "madrid-ifema-map",
      "arlington-street-map",
      "detroit-street-map",
      "markham-street-map",
      "sanya-haitang-map",
      "jeddah-corniche-map"
    ])
    for (const map of maps) {
      expect(map.credit, map.id).toEqual({
        holder: "OpenStreetMap contributors",
        holderUrl: "https://www.openstreetmap.org/copyright",
        licence: "ODbL",
        licenceUrl: "https://opendatacommons.org/licenses/odbl/"
      })
      expect(map.creditsLine, map.id).toMatch(/OpenStreetMap data\.$/)
    }
  })

  it("links every race card that wears a map to the map's credit", () => {
    for (const card of RACE_CARD_MAPS) {
      const row = maps.find(map => map.id === card.mapId)!
      for (const race of card.races) {
        expect(row.usedOn, race.slug).toContainEqual({
          href: `/races/${race.slug}`,
          name: race.name
        })
      }
    }
  })

  it("keeps maps out of the photograph list and off the photo wording", () => {
    for (const photo of IMAGE_CREDIT_PHOTOS) {
      expect(photo.src).not.toMatch(/^\/images\/race-heroes\//)
    }
  })

  it("credits the shared Interlagos aerial to both São Paulo races, and Baku to Pexels", () => {
    const interlagos = rowsFor(
      "https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_del_Aut%C3%B3dromo_Jos%C3%A9_Carlos_Pace_02.jpg"
    )
    expect(interlagos).toHaveLength(1)
    const uses = interlagos[0].usedOn.map(use => use.href)
    expect(uses).toContain("/races/brazilian-grand-prix-2027-f1-2027")
    expect(uses).toContain("/races/rolex-6-hours-of-sao-paulo-2027-wec-2027")
    expect(
      IMAGE_CREDIT_PHOTOS.some(row => row.src.includes("interlagos-skysat"))
    ).toBe(false)

    const baku = IMAGE_CREDIT_PHOTOS.filter(row =>
      row.usedOn.some(
        use => use.href === "/races/azerbaijan-grand-prix-2027-f1-2027"
      )
    )
    expect(
      baku.some(
        row =>
          row.author === "Seljan Salimova" &&
          row.sourceName === "Pexels" &&
          row.licence === "Pexels License"
      )
    ).toBe(true)
  })
})
