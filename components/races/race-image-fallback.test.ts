import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { countryFlagEmoji } from "@/lib/country-flag"
import { isMissingRaceImage } from "@/lib/race-image"
import { firstRaceIdWithImage } from "@/lib/race-series-image"
import { SERIES } from "@/config/series"
import { contrastRatio, readableTextOn } from "@/lib/color-contrast"
import { RaceCircuitImage } from "@/components/races/race-circuit-image"
import {
  RACE_FALLBACK_INK,
  RACE_FALLBACK_MUTED,
  RACE_FALLBACK_PAPER,
  RACE_FALLBACK_BRAND,
  RaceImageFallback
} from "@/components/races/race-image-fallback"

describe("country flag", () => {
  it("maps stored country names and ignores unknown ones", () => {
    expect(countryFlagEmoji("Portugal")).toBe("🇵🇹")
    expect(countryFlagEmoji("USA")).toBe(countryFlagEmoji("United States"))
    expect(countryFlagEmoji(" UK ")).toBe("🇬🇧")
    expect(countryFlagEmoji("Fixtureland")).toBeNull()
    expect(countryFlagEmoji(null)).toBeNull()
    expect(countryFlagEmoji("")).toBeNull()
  })
})

describe("missing race image", () => {
  it("treats empty and the generic stock photo as missing", () => {
    expect(isMissingRaceImage(null)).toBe(true)
    expect(isMissingRaceImage(undefined)).toBe(true)
    expect(isMissingRaceImage("")).toBe(true)
    expect(isMissingRaceImage("  ")).toBe(true)
    expect(isMissingRaceImage("/assets/placeholder.jpg")).toBe(true)
    expect(
      isMissingRaceImage("https://cdn.example/assets/placeholder.jpg?w=10")
    ).toBe(true)
    expect(isMissingRaceImage("/android-chrome-512x512.png")).toBe(false)
  })

  it("prioritises the first F1 card that has a photo, not a shared venue photo", () => {
    const races = [
      {
        id: "portugal",
        series: { slug: "f1", short_name: "F1" },
        circuit: { image_url: null }
      },
      {
        id: "placeholder",
        series: { slug: "f1", short_name: "F1" },
        circuit: { image_url: "/assets/placeholder.jpg" }
      },
      {
        id: "motogp-spain",
        series: { slug: "motogp", short_name: "MotoGP" },
        circuit: { image_url: "/images/barcelona.jpg" }
      },
      {
        id: "spain",
        series: { slug: "f1", short_name: "F1" },
        circuit: { image_url: "/images/barcelona.jpg" }
      }
    ]

    expect(firstRaceIdWithImage(races)).toBe("spain")
    expect(firstRaceIdWithImage([])).toBeUndefined()
    expect(
      firstRaceIdWithImage([{ id: "empty", circuit: { image_url: "  " } }])
    ).toBeUndefined()
  })
})

describe("race image fallback", () => {
  it("keeps tile type on copper in both modes, and badge text, at or above 4.5:1", () => {
    // Light: white on the copper gradient (copper-700 to copper-900).
    expect(contrastRatio("#ffffff", "#8b5a2e")).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio("#ffffff", "#4a2f17")).toBeGreaterThanOrEqual(4.5)
    // Dark: the page foreground on the dark copper gradient.
    expect(contrastRatio("#f5e9dc", "#4a2f17")).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio("#f5e9dc", "#2a2622")).toBeGreaterThanOrEqual(4.5)
    expect(
      contrastRatio(RACE_FALLBACK_INK, RACE_FALLBACK_PAPER)
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrastRatio(RACE_FALLBACK_MUTED, RACE_FALLBACK_PAPER)
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrastRatio("#ffffff", RACE_FALLBACK_BRAND)
    ).toBeGreaterThanOrEqual(4.5)
    for (const series of SERIES) {
      const text = readableTextOn(series.accentColor)
      expect(contrastRatio(text, series.accentColor)).toBeGreaterThanOrEqual(
        4.5
      )
    }
  })

  it("renders the race, circuit, series, country, and date on paper", () => {
    const html = renderToStaticMarkup(
      createElement(RaceImageFallback, {
        title: "Portuguese Grand Prix",
        circuitName: "Portimão Circuit",
        series: "MotoGP",
        country: "Portugal",
        dateLabel: "Mar 22, 2027",
        alt: "MotoGP Portuguese Grand Prix at Portimão Circuit, Portugal, Mar 22, 2027"
      })
    )

    expect(html).toContain("data-race-image-fallback")
    expect(html).toContain("from-copper-700 to-copper-900")
    expect(html).toContain("dark:from-brand-halo dark:to-brand-tint")
    expect(html).not.toContain(`background-color:${RACE_FALLBACK_INK}`)
    expect(html).toContain("Portuguese Grand Prix")
    expect(html).toContain("Portimão Circuit")
    expect(html).toContain("MotoGP")
    expect(html).toContain("🇵🇹")
    expect(html).toContain("Portugal")
    expect(html).toContain("Mar 22, 2027")
    expect(html).toContain(
      "MotoGP Portuguese Grand Prix at Portimão Circuit, Portugal, Mar 22, 2027"
    )
    expect(html).toContain("data-race-fallback-mark")
    expect(html).not.toContain("placeholder.jpg")
    expect(html).not.toContain("<img")
    expect(html).not.toMatch(/PitLane|Pit Lane/i)
    expect(html).not.toMatch(/ferrari|mclaren|mercedes/i)
  })

  it("fills the frame as a flex item and still grows for a long name", () => {
    const html = renderToStaticMarkup(
      createElement(RaceImageFallback, {
        title:
          "One two three four five six seven eight nine ten eleven twelve thirteen",
        circuitName: "Portimão Circuit",
        series: "MotoGP",
        country: "Portugal",
        dateLabel: "Mar 22, 2027"
      })
    )

    // The fallback is no longer an absolute, clipped layer over the frame.
    const rootTag = html.slice(0, html.indexOf(">") + 1)
    expect(rootTag).not.toContain("position:absolute")
    expect(rootTag).not.toContain("overflow:hidden")
    // It is a growing flex item, so it fills the frame and can make it taller.
    expect(rootTag).toContain("flex:1 1 auto")
    expect(rootTag).toContain("min-height:100%")
    expect(html).toContain("data-race-fallback-copy")
    expect(html).toContain("flex:1 1 auto")
    // No fixed 100% height; only the minimum lets the copy fill then grow.
    expect(html).not.toContain(";height:100%")

    const fallback = readFileSync(
      path.join(process.cwd(), "components/races/race-image-fallback.tsx"),
      "utf8"
    )
    expect(fallback).not.toContain('"absolute inset-0 overflow-hidden"')
    expect(fallback).toContain('flex: "1 1 auto"')
    expect(fallback).toContain('minHeight: "100%"')

    // The listing frame is a flex column for the fallback so it fills the
    // aspect ratio, and only clips when a real photo is shown.
    const listing = readFileSync(
      path.join(process.cwd(), "components/races/race-listing-card-view.tsx"),
      "utf8"
    )
    expect(listing).toContain('"flex flex-col"')
    expect(listing).toContain('model.image ? "overflow-hidden"')
    expect(listing).toContain('!model.image && "contents"')
    expect(listing).not.toMatch(
      /race-listing-photo relative aspect-\[16\/9\] overflow-hidden/
    )
    expect(listing).toContain("[data-race-photo-failed]{display:flex")
  })

  it("omits a flag when the country is not already known", () => {
    const html = renderToStaticMarkup(
      createElement(RaceImageFallback, {
        title: "Synthetic E2E Circuit",
        series: "F1",
        country: "Fixtureland"
      })
    )
    expect(html).not.toContain("data-country-flag")
    expect(html).toContain("Fixtureland")
  })

  it("uses the fallback for a missing photo and next/image only for a real src", () => {
    const missing = renderToStaticMarkup(
      createElement(RaceCircuitImage, {
        src: null,
        alt: "Portimão Circuit",
        fallback: {
          title: "Portimão Circuit",
          series: "MotoGP",
          country: "Portugal"
        }
      })
    )
    expect(missing).toContain("data-race-image-fallback")
    expect(missing).not.toContain("<img")
    expect(missing).not.toContain("placeholder.jpg")

    const generic = renderToStaticMarkup(
      createElement(RaceCircuitImage, {
        src: "/assets/placeholder.jpg",
        alt: "Portimão Circuit",
        fallback: { title: "Portimão Circuit", series: "MotoGP" }
      })
    )
    expect(generic).toContain("data-race-image-fallback")
    expect(generic).not.toContain("<img")

    const photo = renderToStaticMarkup(
      createElement(RaceCircuitImage, {
        src: "/android-chrome-512x512.png",
        alt: "Synthetic E2E Circuit"
      })
    )
    expect(photo).toContain("<img")
    expect(photo).toContain("/android-chrome-512x512.png")
    expect(photo).toContain('loading="lazy"')
    expect(photo.toLowerCase()).not.toContain("fetchpriority")
    expect(photo).not.toContain("data-race-image-fallback")
  })

  it("omits fetchpriority on ordinary next/image photos and sets high without lazy", () => {
    const ordinary = renderToStaticMarkup(
      createElement(RaceCircuitImage, {
        src: "/android-chrome-512x512.png",
        alt: "Synthetic E2E Circuit",
        fill: true
      })
    )
    expect(ordinary.toLowerCase()).not.toContain("fetchpriority")
    expect(ordinary).not.toContain('fetchpriority="auto"')
    expect(ordinary).toContain('loading="lazy"')

    const priority = renderToStaticMarkup(
      createElement(RaceCircuitImage, {
        src: "/android-chrome-512x512.png",
        alt: "Synthetic E2E Circuit",
        fill: true,
        priority: true
      })
    )
    expect(priority.toLowerCase()).toContain('fetchpriority="high"')
    expect(priority).not.toContain('loading="lazy"')
  })

  it("shares the first-photo priority with every RaceGrid, including series pages", () => {
    const root = process.cwd()
    const grid = readFileSync(
      path.join(root, "components/races/RaceGrid.tsx"),
      "utf8"
    )
    const series = readFileSync(
      path.join(root, "app/series/[slug]/page.tsx"),
      "utf8"
    )
    const races = readFileSync(
      path.join(root, "components/races/RacesPage.tsx"),
      "utf8"
    )

    expect(grid).toContain("firstRaceIdWithImage")
    expect(grid).not.toContain("index === 0")
    expect(grid).not.toContain('fetchPriority="auto"')
    expect(series).toContain("<RaceGrid")
    // The calendar LCP element is the h1, so its cards stay lazy and are
    // server-rendered. Series pages still prioritise their first photo.
    const listing = readFileSync(
      path.join(root, "components/races/race-listing-card.tsx"),
      "utf8"
    )
    expect(races).not.toMatch(/^\s*["']use client["']/m)
    expect(races).toContain("<ListingCardView")
    expect(listing).not.toMatch(/priority\s*:/)
    expect(listing).not.toContain('fetchPriority="high"')
    expect(listing).not.toContain('fetchpriority="high"')
    const cardFrame =
      "(max-width: 640px) calc(100vw - 8rem), (max-width: 1024px) 50vw, 33vw"
    expect(listing).toContain(cardFrame)
    expect(listing).not.toContain("(max-width: 640px) 100vw")

    const card = readFileSync(
      path.join(root, "components/races/RaceCard.tsx"),
      "utf8"
    )
    expect(card).toContain(cardFrame)
    expect(card).not.toContain("(max-width: 640px) 100vw")
    expect(races).not.toContain("RaceGrid")
    expect(races).not.toContain("RaceCard")

    const controls = readFileSync(
      path.join(root, "components/races/race-calendar-controls.tsx"),
      "utf8"
    )
    expect(controls.match(/data-races-series-filters=""/g)).toEqual([
      'data-races-series-filters=""'
    ])
    expect(races).not.toContain("data-races-series-filters")
    expect(grid).not.toContain("data-races-series-filters")
  })
})

describe("designed race tile", () => {
  const tile = renderToStaticMarkup(
    createElement(RaceImageFallback, {
      title: "Grand Prix of Long Beach 2027",
      circuitName: "Streets of Long Beach",
      series: null,
      accentColor: "#0033a0",
      country: "United States",
      dateLabel: "Apr 16–18, 2027",
      circuitType: "street",
      ticketLabel: "Tickets not listed yet"
    })
  )

  it("draws the circuit-type glyph, label, flag, venue, date and ticket chip", () => {
    expect(tile).toContain('data-circuit-glyph="street"')
    expect(tile).toContain("Street circuit")
    expect(tile).toContain("🇺🇸")
    expect(tile).toContain("Streets of Long Beach")
    expect(tile).toContain("United States · Apr 16–18, 2027")
    expect(tile).toContain("Tickets not listed yet")
    expect(tile).toContain("border-left:4px solid #0033a0")
  })

  it("hides the decorative glyph and keeps one accessible name", () => {
    expect(tile).toMatch(/<svg[^>]*aria-hidden="true"[^>]*data-circuit-glyph/)
    expect(tile.match(/role="img"/g)).toHaveLength(1)
    expect(tile).toContain("data-race-fallback-copy")
    expect(tile).not.toMatch(/animate|transition|@keyframes/)
  })

  it("falls back to the generic racing line with no type label", () => {
    const unknown = renderToStaticMarkup(
      createElement(RaceImageFallback, {
        title: "Fixture Grand Prix",
        series: "IndyCar",
        country: "Fixtureland"
      })
    )
    expect(unknown).toContain('data-circuit-glyph="generic"')
    expect(unknown).not.toContain("Street circuit")
    expect(unknown).not.toContain("Road course")
    expect(unknown).not.toContain("Oval")
  })

  it("draws a distinct glyph for each circuit type", () => {
    const paths = new Set(
      (["oval", "road", "street"] as const).map(circuitType => {
        const html = renderToStaticMarkup(
          createElement(RaceImageFallback, { title: "Race", circuitType })
        )
        return html.match(/<path d="([^"]+)" stroke-width="6"/)?.[1]
      })
    )
    expect(paths.size).toBe(3)
    expect(paths.has(undefined)).toBe(false)
  })

  it("leaves compact list thumbnails without the glyph and chips", () => {
    const compact = renderToStaticMarkup(
      createElement(RaceImageFallback, {
        title: "Race",
        circuitType: "oval",
        ticketLabel: "Tickets on sale",
        compact: true
      })
    )
    expect(compact).not.toContain("data-circuit-glyph")
    expect(compact).not.toContain("Tickets on sale")
  })
})
