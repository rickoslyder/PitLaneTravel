import { readFileSync, readdirSync, statSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { containerWidths, fontScale, typeScale } from "@/config/design-tokens"
import {
  adminOnlyModules,
  emailModules,
  unreferencedModules
} from "@/config/tailwind-content"

const root = process.cwd()

function walk(dir: string): string[] {
  return readdirSync(path.join(root, dir)).flatMap(name => {
    const rel = path.posix.join(dir, name)
    return statSync(path.join(root, rel)).isDirectory() ? walk(rel) : [rel]
  })
}

const skipped = new Set(
  [...adminOnlyModules, ...unreferencedModules].map(p => p.replace(/^\.\//, ""))
)
const emailDir = emailModules[0].replace(/^\.\//, "").split("/**")[0]

/** Source that ships on public pages. shadcn primitives are left as-is. */
const publicSources = [...walk("app"), ...walk("components")].filter(
  file =>
    file.endsWith(".tsx") &&
    !/\.(test|spec)\.tsx$/.test(file) &&
    !file.startsWith("app/admin/") &&
    !file.startsWith("components/ui/") &&
    !file.startsWith(`${emailDir}/`) &&
    !skipped.has(file)
)

const read = (file: string) => readFileSync(path.join(root, file), "utf8")

/**
 * Raw hex colours that predate the design tokens (photo overlays, map pins,
 * series accents, third-party marks). The count per file may only go down.
 */
const hexBaseline: Record<string, number> = {
  "app/packages/page.tsx": 2,
  "app/trips/[id]/_components/trip-header.tsx": 3,
  "components/affiliate-ad-tag.tsx": 9,
  "components/grandstands/grandstand-comparison.tsx": 1,
  "components/landing/hero-photo.tsx": 11,
  "components/maps/circuit-seating-map.tsx": 9,
  "components/maps/locator-frame.tsx": 1,
  "components/maps/seating-sync.tsx": 1,
  "components/races/WorldMap.tsx": 1,
  "components/races/hero/HeroTicketCta.tsx": 2,
  "components/races/hero/RaceHero.tsx": 4,
  "components/races/race-image-fallback.tsx": 7,
  "components/races/race-photo-credit.tsx": 2,
  "components/races/travel/AirportSearch.tsx": 1,
  "components/races/travel/Map.tsx": 2,
  "components/series/series-badge.tsx": 1
}

describe("design system", () => {
  it("has six text sizes and maps every Tailwind size onto them", () => {
    const sizes = new Set(Object.values(fontScale).map(([size]) => size))
    expect(sizes.size).toBe(6)
    expect(Object.keys(typeScale)).toHaveLength(6)
    expect(fontScale.xs[0]).toBe(typeScale.small[0])
    for (const key of ["4xl", "5xl", "6xl", "7xl"]) {
      expect(fontScale[key][0], key).toBe(typeScale.h1[0])
    }
  })

  it("keeps the display size to the home hero", () => {
    const users = publicSources.filter(file =>
      /\btext-display\b/.test(read(file))
    )
    expect(users).toEqual(["components/landing/hero.tsx"])
  })

  it("has three container widths", () => {
    expect(Object.keys(containerWidths)).toEqual(["page", "reading", "measure"])
    const config = read("tailwind.config.ts")
    expect(config).toContain("fontSize: { ...fontScale, ...displayScale }")
    expect(config).toContain('"screen-2xl": containerWidths.page')
  })

  it("uses tokens instead of the cool gray palette on public pages", () => {
    const gray =
      /\b(?:text|bg|border|from|to|via|ring|divide|placeholder|fill|stroke)-(?:gray|slate|zinc|neutral|stone)-\d+/
    for (const file of publicSources) {
      expect(read(file), file).not.toMatch(gray)
    }
  })

  it("uses the type scale, not one-off pixel sizes", () => {
    // Seating-map pins scale with the map, so they keep their own sizes.
    // The first-visit consent bar must stay one compact strip on 360px phones.
    // The affiliate Ad tag uses the brand guide's 11px size.
    const allowed = new Set([
      "components/maps/circuit-seating-map.tsx",
      "components/privacy/consent-banner.tsx",
      "components/affiliate-ad-tag.tsx"
    ])
    for (const file of publicSources) {
      if (allowed.has(file)) continue
      expect(read(file), file).not.toMatch(/\btext-\[\d+(?:\.\d+)?(?:px|rem)\]/)
    }
  })

  it("gives every public h1 the one title style", () => {
    // PageIntro covers most pages. A raw h1 is only for a heading inside its
    // own layout (hero, article header), at the same size and weight.
    const override =
      /[\s":](?:text-(?:xs|sm|base|lg|xl|\dxl|small|body|lead|h2|h3)|font-(?:medium|semibold|extrabold|black)|tracking-[a-z]+)(?=[\s"])/
    let headings = 0
    for (const file of publicSources) {
      const tags = read(file).match(/<(?:motion\.)?h1\b[^>]*>/g) ?? []
      for (const tag of tags) {
        headings += 1
        const size =
          file === "components/landing/hero.tsx"
            ? /className="[^"]*\btext-display\b/
            : /className="[^"]*\btext-h1\b/
        expect(tag, file).toMatch(size)
        expect(tag, file).toMatch(/className="[^"]*\bfont-bold\b/)
        expect(tag, file).not.toMatch(override)
      }
    }
    expect(headings).toBeGreaterThan(0)
  })

  it("keeps markdown content from adding a second h1", () => {
    for (const file of publicSources) {
      const source = read(file)
      if (!source.includes("<ReactMarkdown")) continue
      expect(source, file).toMatch(
        /(?:\.\.\.|components=\{)demotedMarkdownHeadings/
      )
    }
  })

  it("adds no new raw hex colours", () => {
    const hex = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g
    for (const file of publicSources) {
      const count = (read(file).match(hex) ?? []).length
      expect(count, file).toBeLessThanOrEqual(hexBaseline[file] ?? 0)
    }
  })
})
