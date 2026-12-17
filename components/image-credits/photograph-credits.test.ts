import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import ImageCreditsPage from "@/app/(marketing)/image-credits/page"
import {
  EAGER_CARDS,
  PHOTOGRAPH_CARD_SIZES,
  PhotographCreditSummary,
  PhotographCreditUses,
  photographerKey
} from "@/components/image-credits/photograph-credits"
import { IMAGE_CREDIT_PHOTOS } from "@/lib/image-credits"
import { FORBIDDEN_PUBLIC_COPY } from "@/lib/public-content-hygiene"
import { creditNotesCrop } from "@/lib/race-series-image"

const CARD_MARKER = 'data-photograph-credit-card=""'
const stylesheet = path.join(
  process.cwd(),
  "styles",
  "photograph-credit-grid.css"
)
const photographers = (photos: readonly { author: string }[]) =>
  new Set(photos.map(photo => photographerKey(photo.author))).size

const decode = (html: string) =>
  html
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, "/")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")

const text = (html: string) =>
  decode(html.replace(/<!--.*?-->/g, "")).replace(/<[^>]+>/g, "")

const page = () => renderToStaticMarkup(createElement(ImageCreditsPage))

/** One decoded string per card, in page order, holding that card's markup
 * from its photograph through its caption. */
const cards = (html: string) =>
  html
    .split(CARD_MARKER)
    .slice(1)
    .map(part => {
      const end = part.indexOf("</figure>")
      return decode(part.slice(0, end))
    })

const uses = [
  { href: "/races/a", name: "Race A" },
  { href: "/circuits/b", name: "Circuit B" }
]

describe("photograph credits page", () => {
  it("lists every credited photograph once, in registry order", () => {
    const html = page()
    const list = cards(html)
    expect(list).toHaveLength(IMAGE_CREDIT_PHOTOS.length)
    IMAGE_CREDIT_PHOTOS.forEach((photo, index) => {
      expect(list[index], photo.src).toContain(encodeURIComponent(photo.src))
    })
  })

  it("gives each card its author, its licence link and its file page link", () => {
    cards(page()).forEach((card, index) => {
      const photo = IMAGE_CREDIT_PHOTOS[index]
      expect(card, photo.src).toContain(photo.author)
      expect(card, photo.src).toContain(`href="${photo.licenceUrl}"`)
      expect(card, photo.src).toContain(`href="${photo.commonsUrl}"`)
      expect(card, photo.src).toContain('rel="license noopener noreferrer"')
      expect(card, photo.src).toContain(`alt="${photo.alt}"`)
      expect(card, photo.src).toContain(photo.licence)
    })
  })

  it("keeps the crop note and every place the photograph is used, worded as before", () => {
    cards(page()).forEach((card, index) => {
      const photo = IMAGE_CREDIT_PHOTOS[index]
      const expected = `${creditNotesCrop(photo) ? "Cropped from the original. " : ""}Used on ${photo.usedOn
        .map(use => use.name)
        .join(", ")}.`
      expect(text(card), photo.src).toContain(expected)
      for (const use of photo.usedOn) {
        expect(card, photo.src).toContain(
          `<a class="photograph-credit-use-link underline underline-offset-2" href="${use.href}">${use.name}</a>`
        )
      }
    })
  })

  it("tells the browser the card width and loads only the first row eagerly", () => {
    const list = cards(page())
    list.forEach((card, index) => {
      expect(card).toContain(`sizes="${PHOTOGRAPH_CARD_SIZES}"`)
      expect(card).toContain("&q=65")
      expect(card).toContain('class="object-cover"')
      if (index < EAGER_CARDS) {
        expect(card, `card ${index}`).not.toContain('loading="lazy"')
      } else {
        expect(card, `card ${index}`).toContain('loading="lazy"')
      }
    })
    expect(PHOTOGRAPH_CARD_SIZES).toBe(
      "(min-width: 1280px) 18.5rem, (min-width: 1024px) calc((100vw - 5rem) / 3), (min-width: 640px) calc((100vw - 4rem) / 2), calc(100vw - 2rem)"
    )
  })

  it("has one h1, no skipped heading level and no heading inside the grid", () => {
    const html = page()
    expect(html.match(/<h1/g)).toHaveLength(1)
    const levels = [...html.matchAll(/<h([1-6])/g)].map(match =>
      Number(match[1])
    )
    for (let index = 1; index < levels.length; index += 1) {
      expect(levels[index] - levels[index - 1]).toBeLessThanOrEqual(1)
    }
    cards(html).forEach(card => expect(card).not.toMatch(/<h[1-6]/))
  })

  it("counts the photographs and photographers on the page from the registry", () => {
    const html = page()
    expect(html).toContain('data-photograph-credit-grid=""')
    const summary = text(html).match(/\d+ photographs from \d+ photographers/)
    expect(summary?.[0]).toBe(
      `${IMAGE_CREDIT_PHOTOS.length} photographs from ${photographers(IMAGE_CREDIT_PHOTOS)} photographers`
    )
  })

  it("stacks the open credit above the pill's phone tap area", () => {
    expect(readFileSync(stylesheet, "utf8")).toMatch(
      /\[data-photograph-credit-card\] \.race-photo-credit-details\s*\{\s*position: relative;\s*z-index: 1;/
    )
  })

  it("gives every link in the open credit a 24px touch box and the same focus ring as the used-on links", () => {
    const css = readFileSync(stylesheet, "utf8")
    expect(css).toMatch(
      /@media \(pointer: coarse\)\s*\{\s*\[data-photograph-credit-card\] \.race-photo-credit-details a\s*\{[^}]*min-height: 1\.5rem;[^}]*margin-block: 0\.125rem;/
    )
    expect(css).toMatch(
      /\.race-photo-credit-pill:focus-visible,\s*\[data-photograph-credit-card\] \.race-photo-credit-details a:focus-visible\s*\{\s*outline: 2px solid currentColor;\s*outline-offset: 2px;/
    )
  })

  it("credits the Jeddah photograph as photographer, licence, then source", () => {
    const index = IMAGE_CREDIT_PHOTOS.findIndex(photo =>
      photo.src.endsWith("/jeddah-formula-1.webp")
    )
    const card = cards(page())[index]
    const photo = IMAGE_CREDIT_PHOTOS[index]
    expect(text(card)).toContain(
      "Photo: Irfan Rahat, Pexels License, via Pexels"
    )
    expect(card).toContain(`href="${photo.licenceUrl}"`)
    expect(card).toContain(`href="${photo.commonsUrl}"`)
  })

  it("describes what the Hungaroring and Madring photographs show", () => {
    for (const [slug, name] of [
      ["hungaroring", "Hungaroring"],
      ["madring", "Madring"]
    ]) {
      const photo = IMAGE_CREDIT_PHOTOS.find(item =>
        item.src.includes(`/${slug}/photo-hero-`)
      )
      expect(photo, slug).toBeDefined()
      expect(photo!.alt, slug).not.toBe(name)
      expect(photo!.alt.split(/\s+/).length, slug).toBeGreaterThan(8)
    }
  })

  it("renders public copy only", () => {
    const copy = text(page())
    for (const { label, pattern } of FORBIDDEN_PUBLIC_COPY) {
      expect(copy, label).not.toMatch(pattern)
    }
  })
})

describe("PhotographCreditSummary", () => {
  const summary = (photos: readonly { author: string }[]) =>
    text(
      renderToStaticMarkup(createElement(PhotographCreditSummary, { photos }))
    )

  it("counts photographs and distinct photographers", () => {
    expect(
      summary([{ author: "Morio" }, { author: "pedrik" }, { author: "Morio" }])
    ).toBe("3 photographs from 2 photographers")
    expect(summary([{ author: "Morio" }])).toBe(
      "1 photograph from 1 photographer"
    )
  })

  it("counts one photographer whose name is spelled two ways once", () => {
    expect(summary([{ author: "Royalbroil" }, { author: "Royal Broil" }])).toBe(
      "2 photographs from 1 photographer"
    )
    expect(photographerKey("菅野崇")).toBe("菅野崇")
    expect(photographerKey("Dietmar Rabich")).not.toBe(photographerKey("Morio"))
  })

  it("matches the full registry", () => {
    expect(summary(IMAGE_CREDIT_PHOTOS)).toBe(
      `${IMAGE_CREDIT_PHOTOS.length} photographs from ${photographers(IMAGE_CREDIT_PHOTOS)} photographers`
    )
  })
})

describe("PhotographCreditUses", () => {
  const render = () =>
    renderToStaticMarkup(createElement(PhotographCreditUses, { uses }))

  it("ends the sentence with every link, comma separated and in order", () => {
    const html = render()
    expect(text(html)).toBe("Race A, Circuit B.")
    const link =
      'class="photograph-credit-use-link underline underline-offset-2"'
    expect(decode(html)).toContain(
      `<span class="photograph-credit-use"><a ${link} href="/races/a">Race A</a></span><span class="photograph-credit-use"><span class="photograph-credit-use-sep">, </span><a ${link} href="/circuits/b">Circuit B</a></span><span class="photograph-credit-use-end">.</span>`
    )
  })

  it("starts with the link when there is one place", () => {
    const html = renderToStaticMarkup(
      createElement(PhotographCreditUses, { uses: uses.slice(0, 1) })
    )
    expect(text(html)).toBe("Race A.")
    expect(html).not.toContain("photograph-credit-use-sep")
  })
})
