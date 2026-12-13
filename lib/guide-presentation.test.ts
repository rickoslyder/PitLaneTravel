import { existsSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { GuideBlocks } from "@/components/guides/guide-blocks"
import { GuideMarkdown } from "@/components/guides/guide-markdown"
import { findCircuitPhoto } from "@/data/circuit-photos"
import { resolveGuidePhoto } from "@/lib/guide-photos"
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

describe("guide presentation data", () => {
  const slugs = guidePresentationSlugs()

  it("covers the two named guides", () => {
    expect(slugs).toEqual(
      expect.arrayContaining(["f1-which-day-to-go", "f1-race-trip-cost-2027"])
    )
  })

  for (const slug of slugs) {
    const presentation = getGuidePresentation(slug)!

    describe(slug, () => {
      it("belongs to a real guide", () => {
        expect(getGuide(slug)).not.toBeNull()
      })

      it("takes every fact from the guide's own copy", () => {
        const body = squash(bodyOf(slug))
        expect(presentation.facts?.length ?? 0).toBeGreaterThan(0)
        for (const fact of presentation.facts ?? []) {
          expect(fact.sources.length, fact.label).toBeGreaterThan(0)
          for (const source of fact.sources) {
            expect(body, `${fact.label}: ${source}`).toContain(source)
          }
        }
      })

      it("places each block after a real H2 heading", () => {
        const h2 = new Set(
          extractGuideHeadings(bodyOf(slug))
            .filter(heading => heading.level === 2)
            .map(heading => heading.id)
        )
        for (const id of Object.keys(presentation.afterHeading ?? {})) {
          expect(h2.has(id), id).toBe(true)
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
        const refs = blocksOf(presentation).flatMap(block =>
          block.type === "cards"
            ? block.cards.flatMap(card => (card.photo ? [card.photo] : []))
            : []
        )
        expect(refs.length).toBeGreaterThan(0)
        for (const ref of refs) {
          const photo = findCircuitPhoto(ref.circuitSlug, ref.slot)
          expect(photo, ref.circuitSlug).not.toBeNull()
          expect(listed.has(photo!.sourcePageUrl), ref.circuitSlug).toBe(true)
          expect(photo!.licence).toBeTruthy()
          const resolved = resolveGuidePhoto(ref)
          expect(resolved?.alt.length ?? 0).toBeGreaterThan(20)
          expect(resolved?.creditHtml).toContain(photo!.licence)
          expect(
            existsSync(path.join(process.cwd(), "public", resolved!.src))
          ).toBe(true)
        }
      })
    })
  }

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
      for (const id of Object.keys(presentation.afterHeading ?? {})) {
        const start = plain.indexOf(`<h2 id="${id}"`)
        expect(start, id).toBeGreaterThanOrEqual(0)
        cuts.push(plain.indexOf("</h2>", start) + "</h2>".length)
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
