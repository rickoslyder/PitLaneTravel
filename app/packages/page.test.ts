import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { siteCopy } from "@/config/site-copy"
import { pageSeo } from "@/lib/site-metadata"

describe("packages page metadata", () => {
  const source = readFileSync(
    path.join(process.cwd(), "app/packages/page.tsx"),
    "utf8"
  )
  const copy = siteCopy(false)
  const seo = pageSeo("/packages")

  it("publishes a unique title, description, canonical, and Open Graph tags", () => {
    expect(copy.packagesTitle).toBe(
      "Official F1 Packages 2027 | PitLane Travel"
    )
    expect(copy.packagesDescription).toBe(
      "Official 2027 Formula 1 travel packages for every race, from F1 Experiences, the circuits and the official F1 store, with each seller's from-price."
    )
    expect(seo.alternates.canonical).toBe(
      "https://www.pitlanetravel.com/packages"
    )

    expect(source).toContain("title,")
    expect(source).toContain("description,")
    expect(source).toContain("alternates: seo.alternates")
    expect(source).toContain('pageSeo("/packages")')
    expect(source).toContain("openGraph:")
    expect(source).toContain("url: seo.openGraph.url")
    expect(source).toContain("images: seo.openGraph.images")
    expect(source).toContain('type: "website"')
    expect(source).toContain("twitter:")
  })

  it("is indexable now that packages are listed", () => {
    expect(source).not.toContain("index: false")
  })

  it("keeps race titles below the sticky header after an in-page jump", () => {
    const component = readFileSync(
      path.join(process.cwd(), "components/packages/official-packages.tsx"),
      "utf8"
    )
    expect(component).toMatch(/<h2[^>]*\bid=\{id\}[^>]*\bscroll-mt-24/)
  })
})
