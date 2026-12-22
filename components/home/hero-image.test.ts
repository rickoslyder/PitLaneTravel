import { readFileSync, statSync } from "node:fs"
import path from "node:path"
import { createElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { HeroFrame } from "@/components/home/hero"
import { HOME_HERO_ALT, HOME_HERO_PRELOADS } from "@/lib/home-hero-image"

const root = process.cwd()

function bytes(file: string): number {
  return statSync(path.join(root, "public", file)).size
}

describe("home hero image", () => {
  const markup = renderToStaticMarkup(
    createElement(HeroFrame, {} as { children: ReactNode }, "")
  )

  it("is a sized, high priority picture that is not lazy loaded", () => {
    expect(markup).toContain('fetchpriority="high"')
    expect(markup).toContain('width="2400"')
    expect(markup).toContain('height="1346"')
    expect(markup).toContain('src="/images/home-hero.jpg"')
    expect(markup).toContain(HOME_HERO_ALT)
    expect(markup).not.toContain('loading="lazy"')
    expect(markup).not.toContain("storage/v1/render/image")
  })

  it("preloads the same candidates the picture uses", () => {
    expect(HOME_HERO_PRELOADS.map(preload => preload.media)).toEqual([
      "(max-width: 639px)",
      "(min-width: 640px)"
    ])
    for (const preload of HOME_HERO_PRELOADS) {
      expect(markup).toContain(`srcset="${preload.imageSrcSet}"`)
    }
    const home = readFileSync(
      path.join(root, "app/(marketing)/page.tsx"),
      "utf8"
    )
    expect(home).toContain('rel="preload"')
    expect(home).toContain("imageSrcSet={preload.imageSrcSet}")
    expect(home.indexOf("<HeroFrame")).toBeLessThan(home.indexOf("<HomeBelow"))
  })

  it("keeps each served size inside its weight budget", () => {
    for (const type of ["avif", "webp"]) {
      for (const width of [640, 960, 1200]) {
        expect(bytes(`images/home-hero-${width}.${type}`)).toBeLessThan(250_000)
      }
      for (const width of [1600, 2400]) {
        expect(bytes(`images/home-hero-${width}.${type}`)).toBeLessThan(450_000)
      }
    }
  })
})
