import { readFileSync, statSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { HOME_HERO_PHOTO } from "@/data/site-photos"

const root = process.cwd()

describe("home hero image", () => {
  it("serves a local optimized photo and a designed fallback", () => {
    const source = readFileSync(
      path.join(root, "components/landing/hero-photo.tsx"),
      "utf8"
    )
    const assetPath = path.join(root, "public/images/home-hero.jpg")
    const bytes = statSync(assetPath).size
    const header = readFileSync(assetPath).subarray(0, 3)

    expect(source).toContain('"/images/home-hero.jpg"')
    expect(source).toContain("HOME_HERO_PHOTO.alt")
    expect(HOME_HERO_PHOTO.src).toBe("/images/home-hero.jpg")
    expect(HOME_HERO_PHOTO.alt).not.toMatch(/red shirts/)
    expect(HOME_HERO_PHOTO.commonsUrl).toMatch(
      /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/
    )
    expect(HOME_HERO_PHOTO.licence).toMatch(/^CC BY(?:-SA)? \d/)
    const frame = readFileSync(
      path.join(root, "components/landing/hero-frame.tsx"),
      "utf8"
    )
    expect(frame).toContain("<RacePhotoCredit")
    expect(frame).toContain("HOME_HERO_PHOTO")
    expect(source).not.toContain("Hero Image")
    expect(source).not.toContain("supabaseLoader")
    expect(source).not.toContain("storage/v1/render/image")
    expect(source).toContain("data-hero-fallback")
    expect(source).not.toContain('rel="preload"')
    expect(source).toContain('fetchpriority="high"')
    expect(source).not.toContain('loading="lazy"')
    expect(source).not.toContain('decoding="async"')
    expect(source).toContain("HOME_HERO_MOBILE_AVIF_HREF")

    const preload = readFileSync(
      path.join(root, "lib/home-hero-image.ts"),
      "utf8"
    )
    const home = readFileSync(
      path.join(root, "app/(marketing)/page.tsx"),
      "utf8"
    )
    expect(preload).toContain('"/images/home-hero-828.avif"')
    expect(preload).toContain('as: "image"')
    expect(preload).toContain('fetchPriority: "high"')
    expect(preload).toContain('type: "image/avif"')
    expect(preload).toContain('media: "(max-width: 828px)"')
    expect(home).toContain('rel="preload"')
    expect(home).toContain("href={HOME_HERO_MOBILE_AVIF_HREF}")
    expect(home).toContain(
      "fetchPriority={HOME_HERO_MOBILE_AVIF_PRELOAD.fetchPriority}"
    )
    expect(home).toContain("<HomeHeroPreload />")
    expect(home).toContain("<Suspense fallback={<HeroCountdownFallback />}>")
    const heroAt = home.indexOf("<HeroSection")
    const belowAt = home.indexOf("<HomeBelow")
    const coverageAt = home.indexOf("await getPublicCoverageSummariesAction")
    expect(heroAt).toBeGreaterThan(-1)
    expect(belowAt).toBeGreaterThan(heroAt)
    expect(coverageAt).toBeGreaterThan(belowAt)
    expect([...header]).toEqual([0xff, 0xd8, 0xff])
    expect(bytes).toBeGreaterThan(50_000)
    expect(bytes).toBeLessThan(1_500_000)
  })
})
