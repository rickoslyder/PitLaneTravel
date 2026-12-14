import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { RaceHero } from "@/components/races/hero/RaceHero"
import { raceNightHero, type NightHeroPhoto } from "@/data/circuit-photos"
import type { RaceWithDetails } from "@/types/race"
import { finishedRaceSentence } from "@/lib/replaced-rounds"

function channel(hex: string): [number, number, number] {
  const value = hex.replace("#", "")
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16)
  ]
}

function linearize(channelValue: number): number {
  const srgb = channelValue / 255
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4
}

function luminance(hex: string): number {
  const [r, g, b] = channel(hex).map(linearize)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(foreground: string, background: string): number {
  const lighter = Math.max(luminance(foreground), luminance(background))
  const darker = Math.min(luminance(foreground), luminance(background))
  return (lighter + 0.05) / (darker + 0.05)
}

/** black/70 over a worst-case white photo, then the visible text color. */
function scrimmed(opacity: number, under: string): string {
  const [r, g, b] = channel(under)
  const mix = (channelValue: number) => Math.round(channelValue * (1 - opacity))
  const toHex = (channelValue: number) =>
    mix(channelValue).toString(16).padStart(2, "0")
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

function over(foreground: string, alpha: number, background: string): string {
  const [fr, fg, fb] = channel(foreground)
  const [br, bg, bb] = channel(background)
  const mix = (text: number, base: number) =>
    Math.round(text * alpha + base * (1 - alpha))
  const toHex = (channelValue: number) =>
    channelValue.toString(16).padStart(2, "0")
  return `#${toHex(mix(fr, br))}${toHex(mix(fg, bg))}${toHex(mix(fb, bb))}`
}

describe("race hero fallback contrast", () => {
  it("keeps white hero text at or above 4.5:1 on the dark scrim", () => {
    const worstBackground = scrimmed(0.7, "#ffffff")
    const tileBackground = scrimmed(0.7, "#14161a")
    const copperTile = scrimmed(0.3, "#6f4522")

    for (const background of [worstBackground, tileBackground, copperTile]) {
      expect(contrast("#ffffff", background)).toBeGreaterThanOrEqual(4.5)
      expect(
        contrast(over("#ffffff", 0.9, background), background)
      ).toBeGreaterThanOrEqual(4.5)
      expect(
        contrast(over("#ffffff", 0.8, background), background)
      ).toBeGreaterThanOrEqual(4.5)
    }
  })

  it("keeps white text readable where the circuit outline sits under it", () => {
    // copper-300 at 25% over the lighter end of the tile, then the scrim.
    const outline = over("#d9a273", 0.25, "#6f4522")
    const background = scrimmed(0.3, outline)
    for (const alpha of [1, 0.9, 0.8]) {
      expect(
        contrast(over("#ffffff", alpha, background), background)
      ).toBeGreaterThanOrEqual(4.5)
    }
    const fallback = readFileSync(
      path.join(process.cwd(), "components/races/race-hero-fallback.tsx"),
      "utf8"
    )
    expect(fallback).toContain("text-copper-300")
    expect(fallback).toContain("opacity-25")
  })

  it("uses the designed copper tile with a circuit glyph when the hero has no photo", () => {
    const root = process.cwd()
    const hero = readFileSync(
      path.join(root, "components/races/hero/RaceHero.tsx"),
      "utf8"
    )
    const fallback = readFileSync(
      path.join(root, "components/races/race-hero-fallback.tsx"),
      "utf8"
    )
    const notice = readFileSync(
      path.join(root, "components/races/finished-race-notice.tsx"),
      "utf8"
    )
    const page = readFileSync(
      path.join(root, "app/races/[id]/page.tsx"),
      "utf8"
    )
    const sitemap = readFileSync(path.join(root, "app/sitemap.ts"), "utf8")
    const sitemapRoutes = readFileSync(
      path.join(root, "lib/sitemap-routes.ts"),
      "utf8"
    )

    expect(hero).not.toContain("placeholder.jpg")
    expect(hero).toContain("<RaceHeroFallback")
    expect(hero).not.toContain("RacePhotoComingSoon")
    expect(fallback).toContain("from-copper-800 to-copper-900")
    expect(fallback).toContain("<CircuitTypeGlyph")
    expect(fallback).toContain("bg-black/30")
    expect(fallback).toContain("data-race-hero-fallback")
    expect(fallback).toContain("data-race-hero-scrim")
    expect(fallback).not.toMatch(/coming soon/i)
    expect(hero).toContain(
      "const showPhoto = Boolean(cardImage.src) && !photoFailed"
    )
    expect(hero).toContain("onLoadError={() => setPhotoFailed(true)}")
    expect(hero).not.toContain("fallback={cardImage.fallback}")
    expect(hero).toContain("raceHasFinished")
    expect(notice).toContain("finishedRaceSentence(raceSlug)")
    expect(finishedRaceSentence("a-race")).toBe("This race has finished.")
    expect(notice).toContain("See the next edition, the ${next.name}")
    expect(notice).toContain("circuitGuideLinkLabel(hub.name)")
    expect(notice).toContain(
      "See upcoming ${finishedSeriesLabel(series) || calendar.name} races"
    )
    expect(page).not.toContain("index: false")
    expect(sitemap).toContain("sitemapRaceDetailEntries")
    expect(sitemapRoutes).not.toContain("raceHasFinished")
  })
})

describe("race hero photograph scrim contrast", () => {
  const read = (file: string) =>
    readFileSync(path.join(process.cwd(), file), "utf8")
  const hero = read("components/races/hero/RaceHero.tsx")
  const css = read("styles/race-hero-scrim.css")

  // The weakest the band gets behind text: its two full-strength stops.
  const bandStops = [...css.matchAll(/rgb\(0 0 0 \/ ([\d.]+)\)/g)].map(match =>
    Number(match[1])
  )
  const band = Math.min(...bandStops)
  const wash = 0.3
  // The brightest pixel a photograph can have, under the wash and the band.
  const behindText = over("#000000", band, over("#000000", wash, "#ffffff"))
  // Chips, pills and the countdown add their own solid fill on top.
  const behindChip = over("#000000", 0.55, behindText)
  // The outline buttons lighten it instead.
  const behindButton = over("#ffffff", 0.1, behindText)

  it("uses a fixed black scrim that travels with the text", () => {
    expect(bandStops).toHaveLength(2)
    expect(css).toContain("calc(100% - 5rem)")
    expect(css).toContain("top: -5rem")
    expect(css).toContain("bottom: -5rem")
    expect(css).not.toContain("--background")
    expect(hero).toContain(
      '(showPhoto || night || heroMap || borrowed) && "race-hero-scrim"'
    )
    expect(hero).toContain('<div className="absolute inset-0 bg-black/30" />')
    expect(hero).not.toContain("from-background")
    expect(hero).not.toContain("via-background")
  })

  it("keeps hero text at or above 4.5:1 over a white sky", () => {
    // Heading, series label, finished-race copy, and the softer notes.
    for (const alpha of [1, 0.9, 0.8]) {
      expect(
        contrast(over("#ffffff", alpha, behindText), behindText)
      ).toBeGreaterThanOrEqual(4.5)
    }
    expect(contrast("#ffffff", behindButton)).toBeGreaterThanOrEqual(4.5)
  })

  it("keeps chip, pill and countdown text at or above 4.5:1", () => {
    for (const alpha of [1, 0.9, 0.7]) {
      expect(
        contrast(over("#ffffff", alpha, behindChip), behindChip)
      ).toBeGreaterThanOrEqual(4.5)
    }
    // Location, date, circuit type and countdown.
    expect(hero.match(/bg-black\/55/g)!.length).toBeGreaterThanOrEqual(5)
    expect(hero).not.toContain("bg-white/5 ")
    expect(hero).toContain("tracking-[0.2em] text-white sm:mt-4")
  })
})

describe("race hero scrim on every photograph", () => {
  const render = (slug: string, nightPhoto: NightHeroPhoto | null = null) =>
    renderToStaticMarkup(
      createElement(RaceHero, {
        race: {
          id: "race",
          slug,
          name: "Race",
          date: "2027-06-12T14:00:00.000Z",
          status: "upcoming",
          country: "Country",
          circuit: { name: "Circuit", location: "Town" }
        } as unknown as RaceWithDetails,
        onTabChange: () => {},
        nightPhoto
      })
    )
  const scrim = /class="[^"]*max-w-4xl[^"]* race-hero-scrim"/

  it("scrims the text over a race photograph", () => {
    const html = render("grand-prix-of-qatar-2026-motogp-2026")
    expect(html).toContain("lusail-sunset-floodlights-2021")
    expect(html).toMatch(scrim)
  })

  it("scrims the text over a night photograph", () => {
    const slug = "24-hours-of-le-mans-2027-wec-2027"
    const night = raceNightHero(slug)
    expect(night).not.toBeNull()
    const html = render(slug, night)
    expect(html).toContain("data-night-hero")
    expect(html).toMatch(scrim)
  })

  it("scrims the text over a map illustration", () => {
    const html = render("qatar-1812km-2027-wec-2027")
    expect(html).toContain('data-race-hero-map="lusail-outline"')
    expect(html).toMatch(scrim)
    expect(html).toContain('class="absolute inset-0 bg-black/30"')
  })

  it("leaves the no-photo tile as it was", () => {
    const html = render("a-race-with-no-photograph")
    expect(html).toContain("data-race-hero-fallback")
    expect(html).not.toMatch(scrim)
  })

  it("keeps text at or above 4.5:1 over the night scrim's lightest stop", () => {
    const read = (file: string) =>
      readFileSync(path.join(process.cwd(), file), "utf8")
    const lightest = (file: string) =>
      Math.min(
        ...[...read(file).matchAll(/rgb\(0 0 0 \/ ([\d.]+)\)/g)].map(match =>
          Number(match[1])
        )
      )
    const behindText = over(
      "#000000",
      lightest("styles/race-hero-scrim.css"),
      over("#000000", lightest("styles/night-hero.css"), "#ffffff")
    )
    for (const alpha of [1, 0.9, 0.8]) {
      expect(
        contrast(over("#ffffff", alpha, behindText), behindText)
      ).toBeGreaterThanOrEqual(4.5)
    }
  })
})
