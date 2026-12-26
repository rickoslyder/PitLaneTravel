import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
  CIRCUIT_THUMB_SIZES,
  CIRCUIT_THUMB_SMALL_WIDTHS,
  CircuitsFeature
} from "@/components/home/circuits-feature"
import { NextRaceLine } from "@/components/home/next-race-line"
import { RaceShelf } from "@/components/home/race-shelf"
import {
  SEAT_PHOTO_SIZES,
  SEAT_PHOTO_SMALL_WIDTHS,
  SeatFeature
} from "@/components/home/seat-feature"
import { HOME_SEAT_FEATURE } from "@/content/home-seat-feature"
import { buildHomeCircuits } from "@/lib/home-circuits"
import type { HomeShelf } from "@/lib/home-race-shelf"
import {
  optimizedImageSrcSet,
  optimizedImageUrl,
  withSmallCandidates
} from "@/lib/optimized-image-srcset"

const css = (file: string) =>
  readFileSync(path.join(process.cwd(), "styles", file), "utf8")

/** The text between a selector's opening brace and the matching close. */
function rule(source: string, selector: string): string {
  const start = source.indexOf(`${selector} {`)
  expect(start, `${selector} is in the stylesheet`).toBeGreaterThanOrEqual(0)
  return source.slice(start, source.indexOf("}", start))
}

const SERIES = [
  ["all", "All"],
  ["f1", "F1"],
  ["motogp", "MotoGP"],
  ["formula-e", "Formula E"],
  ["indycar", "IndyCar"],
  ["wec", "WEC"]
] as const

const shelf: HomeShelf = {
  lead: "The next races.",
  tabs: SERIES.map(([slug, label]) => ({
    slug,
    label,
    caption: "Next races",
    cards: []
  }))
}

describe("series tabs on phones", () => {
  it("renders all six tabs, in order, as one tablist", () => {
    const markup = renderToStaticMarkup(createElement(RaceShelf, { shelf }))
    expect(markup).toContain('role="tablist"')
    expect(markup).toContain('aria-label="Race series"')
    const labels = [...markup.matchAll(/role="tab"[^>]*>([^<]+)</g)].map(
      match => match[1]
    )
    expect(labels).toEqual([
      "All",
      "F1",
      "MotoGP",
      "Formula E",
      "IndyCar",
      "WEC"
    ])
    expect(markup).not.toContain(">FE<")
  })

  it("lets the strip share the row or wrap, and never scroll sideways", () => {
    const home = css("home.css")
    const phones = home.slice(
      home.indexOf("Phones: all six series fit in the strip")
    )
    expect(phones).toMatch(/\.hp-tabs:not\(\[data-end\]\)\s*\{/)
    expect(phones).toContain("flex-wrap: wrap;")
    expect(phones).toContain("overflow: visible;")
    expect(phones).toContain("mask-image: none;")
    // The tab keeps its 48px height and its tab semantics.
    expect(rule(home, '.hp-tabs [role="tab"]')).toContain("height: 48px;")
  })
})

describe("next race line", () => {
  const race = {
    href: "/races/mexico-city-e-prix-2027",
    name: "Mexico City E-Prix 2027",
    dateLabel: "March 27, 2027",
    statusLabel: "Tickets on sale",
    tone: "green" as const
  }
  const markup = renderToStaticMarkup(createElement(NextRaceLine, { race }))

  it("keeps the text and order", () => {
    const text = markup
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim()
    expect(text).toBe(
      "Next race Mexico City E-Prix 2027 · March 27, 2027 · Tickets on sale"
    )
  })

  it("groups the separator, the date and the status so none can dangle", () => {
    const detail = markup.slice(markup.indexOf('class="hp-next-detail"'))
    expect(detail).toContain("March 27, 2027")
    expect(detail).toContain("Tickets on sale")
    // The name is outside the group and no separator sits outside it.
    const before = markup.slice(0, markup.indexOf('class="hp-next-detail"'))
    expect(before).toContain("Mexico City E-Prix 2027")
    expect(before).not.toContain("·")
  })

  it("drops the first separator and breaks before the group on phones", () => {
    const home = css("home.css")
    expect(rule(home, ".hp-next-detail")).toContain("white-space: nowrap;")
    const phones = home.slice(home.indexOf("The detail group takes its own"))
    expect(phones).toContain("flex-basis: 100%;")
    expect(rule(phones, ".hp-next-sep")).toContain("display: none;")
  })
})

describe("homepage image delivery", () => {
  const widthsIn = (srcSet: string) =>
    [...srcSet.matchAll(/ (\d+)w/g)].map(match => Number(match[1]))

  it("builds optimiser candidates in front of the stored srcset", () => {
    const src = "/images/circuits/a b/photo.webp"
    expect(optimizedImageUrl(src, 256)).toBe(
      "/_next/image?url=%2Fimages%2Fcircuits%2Fa%20b%2Fphoto.webp&w=256&q=75"
    )
    expect(optimizedImageSrcSet(src, [256, 384])).toBe(
      `${optimizedImageUrl(src, 256)} 256w, ${optimizedImageUrl(src, 384)} 384w`
    )
    expect(withSmallCandidates(src, "/stored.webp 768w", [256])).toBe(
      `${optimizedImageUrl(src, 256)} 256w, /stored.webp 768w`
    )
  })

  it("only asks the optimiser for widths it serves by default", () => {
    const served = new Set([
      16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048,
      3840
    ])
    for (const width of [
      ...SEAT_PHOTO_SMALL_WIDTHS,
      ...CIRCUIT_THUMB_SMALL_WIDTHS
    ]) {
      expect(served.has(width), `${width}w`).toBe(true)
    }
  })

  it("gives the seats figure candidates up to 1200px for 3x phones", () => {
    const markup = renderToStaticMarkup(
      createElement(SeatFeature, {
        races: [{ slug: HOME_SEAT_FEATURE.raceSlug }],
        now: new Date("2026-12-23T12:00:00Z")
      })
    )
    const srcSet = /srcSet="([^"]+)"/
      .exec(markup)?.[1]
      ?.replaceAll("&amp;", "&")
    expect(srcSet, "seats figure has a srcset").toBeTruthy()
    expect(widthsIn(srcSet!)).toEqual(
      expect.arrayContaining([384, 640, 750, 828, 1080, 1200, 1600, 1800])
    )
    // The stored files are still offered for wide screens.
    expect(srcSet).toContain("ims-race-day-fans-2011.webp 1600w")
    expect(srcSet).toContain("ims-race-day-fans-2011-hero-1800.webp 1800w")
    expect(markup).toContain(`sizes="${SEAT_PHOTO_SIZES}"`)
    expect(SEAT_PHOTO_SIZES).toBe("(min-width: 1024px) 592px, 100vw")
    expect(markup).toContain('loading="lazy"')
    expect(markup).toContain('width="1800"')
    expect(markup).toContain('height="1012"')
  })

  it("names the Indianapolis 500 before the seats photo and stands", () => {
    const markup = renderToStaticMarkup(
      createElement(SeatFeature, {
        races: [{ slug: HOME_SEAT_FEATURE.raceSlug }],
        now: new Date("2026-12-23T12:00:00Z")
      })
    )
    const head = markup.slice(0, markup.indexOf("<figure"))
    expect(head).toContain("Example · Indianapolis 500")
    expect(head).toContain("Indianapolis Motor Speedway")
  })

  it("gives each circuit thumbnail a small candidate for the 104px box", () => {
    const stored = [
      "Circuit de Monaco",
      "Silverstone Circuit",
      "Autodromo Nazionale Monza"
    ].map(name => ({ name }))
    const circuits = buildHomeCircuits(
      [],
      new Date("2026-12-20T12:00:00Z"),
      stored
    )
    expect(circuits.length).toBe(3)
    const markup = renderToStaticMarkup(
      createElement(CircuitsFeature, { circuits })
    )
    const srcSets = [...markup.matchAll(/srcSet="([^"]+)"/g)].map(match =>
      match[1]!.replaceAll("&amp;", "&")
    )
    expect(srcSets.length).toBe(3)
    for (const srcSet of srcSets) {
      expect(widthsIn(srcSet)).toEqual(
        expect.arrayContaining([256, 384, 768, 1200, 1800])
      )
    }
    expect(CIRCUIT_THUMB_SIZES).toBe(
      "(min-width: 1024px) 395px, (min-width: 640px) 100vw, 104px"
    )
    expect(markup).toContain(`sizes="${CIRCUIT_THUMB_SIZES}"`)
    expect(markup).toContain('loading="lazy"')
    expect(markup).toContain('width="768"')
    expect(markup).toContain('height="432"')
  })
})

describe("homepage credit links, consent bar and dark band", () => {
  const home = css("home.css")

  it("gives credit links in #seats and #circuits a tall, unobstructed hit area", () => {
    const block = rule(
      home,
      ".hp-seats figcaption .rg-credit a,\n.hp-circuit-text .rg-credit a"
    )
    expect(block).toContain("display: inline-block;")
    const padding = Number(/padding-block: (\d+)px;/.exec(block)?.[1])
    // A 11px credit with a 1.4 line height is about 15px tall.
    expect(15.4 + 2 * padding).toBeGreaterThanOrEqual(28)
    // No negative margin: the padding is layout, so nothing can overlap it.
    expect(block).not.toMatch(/margin[^:]*:\s*-/)
    expect(home).not.toMatch(/\.rg-credit a[^{]*\{[^}]*margin-block: -/)
    // The shared race page credit is not touched.
    expect(css("race-guide.css")).not.toMatch(/\.rg-credit a/)
  })

  it("trims the space above the rail on phones only while the bar is open", () => {
    const start = home.indexOf("First visit on a phone")
    const block = home.slice(start, home.indexOf(".hp-rail {", start))
    expect(block).toContain("@media (max-width: 639px)")
    const selectors = [...block.matchAll(/^\s*(html:has[^{]+)\{/gm)].map(
      match => match[1]
    )
    expect(selectors.length).toBeGreaterThanOrEqual(4)
    for (const selector of selectors) {
      expect(selector).toContain("html:has([data-analytics-consent-bar])")
      expect(selector).toContain(".hp-page")
    }
  })

  it("lifts the Start here band in dark mode and leaves light mode alone", () => {
    const dark = rule(home, ".dark .hp-stone")
    expect(dark).toContain("background: #2b2621;")
    expect(dark).toContain("border-top-color:")
    // The base rule still reads the shared tokens.
    expect(rule(home, ".hp-stone")).toContain("var(--rg-stone)")
    // The text on it stays at WCAG AA: foreground #f4efe7 and muted #d0c8bc.
    const luminance = (hex: string) => {
      const channels = [1, 3, 5].map(index => {
        const value = parseInt(hex.slice(index, index + 2), 16) / 255
        return value <= 0.03928
          ? value / 12.92
          : ((value + 0.055) / 1.055) ** 2.4
      })
      return (
        0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!
      )
    }
    const ratio = (a: string, b: string) => {
      const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
      return (hi! + 0.05) / (lo! + 0.05)
    }
    expect(ratio("#f4efe7", "#2b2621")).toBeGreaterThan(4.5)
    expect(ratio("#d0c8bc", "#2b2621")).toBeGreaterThan(4.5)
    // The band reads as lighter than the page (#141210) and the ink band.
    expect(ratio("#2b2621", "#141210")).toBeGreaterThan(
      ratio("#24201c", "#141210")
    )
  })
})
