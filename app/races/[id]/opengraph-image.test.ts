import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const root = process.cwd()
const route = readFileSync(
  path.join(root, "app/races/[id]/opengraph-image.tsx"),
  "utf8"
)
const FONTS = [
  "og-Archivo-700.woff",
  "og-Inter-500.woff",
  "og-Inter-600.woff",
  "og-Inter-700.woff"
]

describe("race share card route", () => {
  it("reads its fonts from disk, not through fetch of a file URL", () => {
    expect(route).not.toContain("import.meta.url")
    expect(route).not.toMatch(/fetch\(/)
    for (const file of FONTS) expect(route).toContain(`"${file}"`)
  })

  it("ships the fonts and the track drawings with the route", () => {
    for (const file of FONTS) {
      expect(existsSync(path.join(root, "assets/og-fonts", file)), file).toBe(
        true
      )
    }
    const config = readFileSync(path.join(root, "next.config.mjs"), "utf8")
    expect(config).toContain("./assets/og-fonts/**/*")
    expect(config).toContain("./public/images/track-maps/**/*")
  })

  it("runs on Node and draws a 1200 by 630 PNG", () => {
    expect(route).toContain('export const runtime = "nodejs"')
    expect(route).toContain('export const contentType = "image/png"')
    expect(route).toContain("size = SHARE_CARD_SIZE")
  })

  it("keeps the track drawing on the right, clear of the title and meta", () => {
    expect(route).toMatch(/left:\s*660/)
    expect(route).toContain("copy.metaLines")
    expect(route).toMatch(/season:\s*race\?\.season/)
  })
})
