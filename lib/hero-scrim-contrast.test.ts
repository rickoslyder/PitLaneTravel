import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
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
