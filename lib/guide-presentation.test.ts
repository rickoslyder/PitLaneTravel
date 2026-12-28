import { existsSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { GuideBlocks } from "@/components/guides/guide-blocks"
import {
  resolveGuideHero,
  venueGridCreditHtml
} from "@/components/guides/guide-hero"
import { GuideMarkdown } from "@/components/guides/guide-markdown"
import { findCircuitPhoto } from "@/data/circuit-photos"
import { resolveGuidePhoto, type ResolvedGuidePhoto } from "@/lib/guide-photos"
import {
  getGuidePresentation,
  guidePresentationSlugs,
  type GuideBlock,
  type GuidePresentation
} from "@/lib/guide-presentation"
import { extractGuideHeadings } from "@/lib/guide-toc"
import { getGuide } from "@/lib/guides"
import { IMAGE_CREDIT_PHOTOS } from "@/lib/image-credits"

function bodyOf(slug: string): string {
  const guide = getGuide(slug)
  if (!guide) throw new Error(`no guide ${slug}`)
  return guide.body
}

function squash(text: string): string {
  return text.replace(/\s+/g, " ")
}

/** Every string in the presentation data, so numbers can be checked. */
function stringsIn(value: unknown): string[] {
  if (typeof value === "string") return [value]
  if (Array.isArray(value)) return value.flatMap(stringsIn)
  if (value && typeof value === "object") {
    return Object.values(value).flatMap(stringsIn)
  }
  return []
}

const NUMBER = /\d[\d,]*(?:\.\d+)?/g

function blocksOf(presentation: GuidePresentation): GuideBlock[] {
  return Object.values(presentation.afterHeading ?? {}).flatMap(list => [
    ...list
  ])
}

/** Every photograph a presentation shows, as the page resolves it. */
function photosOf(slug: string, presentation: GuidePresentation) {
  const photos: ResolvedGuidePhoto[] = []
  const hero = resolveGuideHero(slug)
  if (hero?.kind === "venue") photos.push(hero.photo)
  if (hero?.kind === "venues") {
    photos.push(...hero.venues.map(venue => venue.photo))
  }
  const refs = blocksOf(presentation).flatMap(block =>
    block.type === "cards"
      ? block.cards.flatMap(card => (card.photo ? [card.photo] : []))
      : []
  )
  for (const ref of refs) {
    const photo = resolveGuidePhoto(ref)
    if (photo) photos.push(photo)
  }
  return photos
}

describe("guide presentation data", () => {
  const slugs = guidePresentationSlugs()

  it("covers the guides named in the brief", () => {
    expect(slugs).toEqual(
      expect.arrayContaining([
        "f1-which-day-to-go",
        "f1-race-trip-cost-2027",
        "2027-ticket-on-sale-dates-motogp-wec-formula-e",
        "24-hours-of-le-mans-2027-first-timer-guide",
        "6-hours-of-spa-2027-tickets-planner",
        "f1-hospitality-vs-grandstand-2027",
        "f1-tickets-after-you-buy-refunds-transfers-resale",
        "motogp-2027-first-timer-guide",
        "where-to-stay-f1-race-weekend",
        "honda-indy-200-mid-ohio-2027-planner",
        "indycar-phoenix-2027-planner",
        "kansas-speedway-2027-indycar-nascar-weekend-guide",
        "long-beach-grand-prix-2027-tickets-travel-guide",
        "barber-indycar-2027-tickets-travel-planner",
        "detroit-grand-prix-2027-tickets-travel-guide",
        "motogp-sachsenring-2027-tickets-travel-guide",
        "british-motogp-silverstone-2027-tickets-travel-guide",
        "monaco-grand-prix-2027-tickets-travel-guide"
      ])
    )
  })

  for (const slug of slugs) {
    const presentation = getGuidePresentation(slug)!

    describe(slug, () => {
      it("belongs to a real guide", () => {
        expect(getGuide(slug)).not.toBeNull()
      })

      it("fills the hero image slot", () => {
        // A guide may leave the hero to its own figure in the article.
        if (presentation.hero === undefined) {
          expect(resolveGuideHero(slug)?.kind, slug).toBe("figure")
          return
        }
        expect(presentation.hero).toBeDefined()
        expect(resolveGuideHero(slug)).not.toBeNull()
      })

      it("takes every fact from the guide's own copy", () => {
        const body = squash(bodyOf(slug))
        for (const fact of presentation.facts ?? []) {
          expect(fact.sources.length, fact.label).toBeGreaterThan(0)
          for (const source of fact.sources) {
            expect(body, `${fact.label}: ${source}`).toContain(source)
          }
        }
      })

      it("places each block after a real H2 or H3 heading", () => {
        const headings = new Set(
          extractGuideHeadings(bodyOf(slug)).map(heading => heading.id)
        )
        for (const id of Object.keys(presentation.afterHeading ?? {})) {
          expect(headings.has(id), id).toBe(true)
        }
      })

      it("shows no number that is not in the guide's copy", () => {
        const body = bodyOf(slug).replace(/,/g, "")
        const missing: string[] = []
        for (const text of stringsIn(presentation)) {
          for (const found of text.match(NUMBER) ?? []) {
            const plain = found.replace(/,/g, "")
            if (!body.includes(plain)) missing.push(`${found} in "${text}"`)
          }
        }
        expect(missing).toEqual([])
      })

      it("uses only photographs listed on the credits page", () => {
        const listed = new Set(IMAGE_CREDIT_PHOTOS.map(p => p.commonsUrl))
        const photos = photosOf(slug, presentation)
        // Only guides that show a photograph from the presentation data.
        if (resolveGuideHero(slug)?.kind === "figure") return
        expect(photos.length).toBeGreaterThan(0)
        const files = new Set<string>()
        for (const photo of photos) {
          expect(listed.has(photo.sourcePageUrl), photo.sourcePageUrl).toBe(
            true
          )
          expect(photo.licence).toBeTruthy()
          expect(photo.licenceUrl).toMatch(/^https:\/\//)
          expect(photo.author.length).toBeGreaterThan(1)
          expect(photo.alt.length).toBeGreaterThan(20)
          expect(photo.creditHtml).toContain(photo.licence)
          expect(photo.creditHtml).toContain(photo.sourcePageUrl)
          expect(
            existsSync(path.join(process.cwd(), "public", photo.src)),
            photo.src
          ).toBe(true)
          files.add(photo.sourcePageUrl)
        }
        // One file is one photograph: it is not shown twice on a page.
        expect(files.size).toBe(photos.length)
      })
    })
  }

  it("gives the guides on the shared template an at-a-glance strip", () => {
    for (const slug of slugs) {
      const ownTemplate = [
        "indycar-2027-ticket-on-sale-dates",
        "indycar-race-trip-cost-2027"
      ].includes(slug)
      if (ownTemplate) continue
      expect(
        getGuidePresentation(slug)!.facts?.length ?? 0,
        slug
      ).toBeGreaterThanOrEqual(5)
    }
  })

  it("adds up the worked example subtotals", () => {
    const presentation = getGuidePresentation("f1-race-trip-cost-2027")!
    const stack = blocksOf(presentation).find(block => block.type === "stack")
    expect(stack?.type).toBe("stack")
    if (stack?.type !== "stack") return
    for (const example of stack.examples) {
      const sum = example.lines.reduce((total, line) => total + line.value, 0)
      const shown = Number(example.totalDisplay.replace(/[^0-9.]/g, ""))
      expect(sum).toBeCloseTo(shown, 2)
    }
  })

  it("keeps the per-day figures equal to the weekend price over three days", () => {
    const presentation = getGuidePresentation("f1-which-day-to-go")!
    const bars = blocksOf(presentation).find(block => block.type === "bars")
    if (bars?.type !== "bars") throw new Error("missing bars")
    for (const group of bars.groups) {
      const weekend = group.bars.find(bar => bar.label.includes("3 days"))!
      const perDay = group.bars.find(bar => bar.label.includes("per day"))!
      expect(perDay.value).toBeCloseTo(weekend.value / 3, 2)
    }
  })
})

describe("guide copy is untouched by the visual blocks", () => {
  for (const slug of guidePresentationSlugs()) {
    it(`${slug}: the section text renders exactly as before, blocks added between`, () => {
      const presentation = getGuidePresentation(slug)!
      const ids = Object.keys(presentation.afterHeading ?? {})
      if (ids.length === 0) return
      const source = bodyOf(slug).replace(/^# .+\n+/, "")
      const afterHeading = Object.fromEntries(
        Object.entries(presentation.afterHeading ?? {}).map(([id, blocks]) => [
          id,
          createElement(GuideBlocks, { key: id, blocks })
        ])
      )
      const plain = renderToStaticMarkup(
        createElement(GuideMarkdown, { source })
      )
      const withBlocks = renderToStaticMarkup(
        createElement(GuideMarkdown, { source, afterHeading })
      )

      // Cut the plain markup after each placed heading; the blocks-added
      // markup must contain every piece, in order, with nothing removed.
      const cuts: number[] = []
      for (const id of ids) {
        const h2 = plain.indexOf(`<h2 id="${id}"`)
        const h3 = plain.indexOf(`<h3 id="${id}"`)
        const start = h2 >= 0 ? h2 : h3
        expect(start, id).toBeGreaterThanOrEqual(0)
        const tag = h2 >= 0 ? "</h2>" : "</h3>"
        cuts.push(plain.indexOf(tag, start) + tag.length)
      }
      cuts.sort((a, b) => a - b)
      const pieces: string[] = []
      let from = 0
      for (const cut of cuts) {
        pieces.push(plain.slice(from, cut))
        from = cut
      }
      pieces.push(plain.slice(from))

      let at = 0
      for (const piece of pieces) {
        const found = withBlocks.indexOf(piece, at)
        expect(found, piece.slice(0, 80)).toBeGreaterThanOrEqual(0)
        at = found + piece.length
      }
      expect(withBlocks.length).toBeGreaterThan(plain.length)
    })
  }
})

describe("guide hero slot", () => {
  it("requires a hero for every guide with presentation data", () => {
    // Exercised route by route in guide-hero.test.ts; here, guard the data.
    for (const slug of guidePresentationSlugs()) {
      expect(resolveGuideHero(slug), slug).not.toBeNull()
    }
  })

  it("credits each photograph of a venue grid once, in card order", () => {
    const hero = resolveGuideHero("motogp-2027-first-timer-guide")
    expect(hero?.kind).toBe("venues")
    if (hero?.kind !== "venues") return
    const credit = venueGridCreditHtml(hero.venues)
    const authors = hero.venues.map(({ photo }) => photo.author)
    for (const author of new Set(authors)) {
      expect(credit).toContain(author)
    }
    expect(credit).toContain("via Wikimedia Commons")
    for (const { photo } of hero.venues) {
      expect(credit).toContain(photo.sourcePageUrl)
      expect(credit).toContain(photo.licenceUrl)
    }
  })
})

// The old card lookup still resolves a named hub slot.
it("resolves a circuit slot photograph for a card", () => {
  const photo = resolveGuidePhoto({
    circuitSlug: "circuit-de-spa-francorchamps",
    slot: "photo-stand-gold-3-eau-rouge-raidillon",
    alt: "fallback"
  })
  expect(photo?.alt).toBe(
    findCircuitPhoto(
      "circuit-de-spa-francorchamps",
      "photo-stand-gold-3-eau-rouge-raidillon"
    )?.alt
  )
})
