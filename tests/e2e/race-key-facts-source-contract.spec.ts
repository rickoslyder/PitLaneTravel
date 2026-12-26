import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const ROOT = process.cwd()

function read(rel: string): string {
  const filePath = path.join(ROOT, rel)
  expect(existsSync(filePath), `missing ${rel}`).toBe(true)
  return readFileSync(filePath, "utf8")
}

describe("race key facts source contract", () => {
  it("renders RaceKeyFacts inside the race details page", () => {
    const page = read("components/races/RaceDetailsPage.tsx")

    expect(page).toMatch(
      /import\s*\{\s*RaceKeyFacts\s*\}\s*from\s*"@\/components\/races\/race-key-facts"/
    )
    expect(page).toMatch(
      /<RaceKeyFacts\s+race=\{race\}\s+variant="glance"\s*\/>/
    )
  })

  it("keeps breathing room between the race summary and the glance strip", () => {
    const page = read("components/races/RaceDetailsPage.tsx")
    const summaries = page.match(/<p\s+data-race-summary=""[^>]*>/g) ?? []

    // Both placements (IndyCar disclosure + default glance section).
    expect(summaries).toHaveLength(2)
    for (const tag of summaries) {
      const classes = /className="([^"]*)"/.exec(tag)?.[1].split(/\s+/) ?? []
      expect(classes).toContain("max-w-measure")
      // .rg-glance resets margin-top: 0, so the summary owns the gap...
      expect(classes).toContain("mb-6")
      // ...but must not leave a trailing gap when it is the last child.
      expect(classes).toContain("last:mb-0")
    }

    const css = read("styles/race-guide.css")
    const glanceRule = /\.rg-glance\s*\{[^}]*\}/.exec(css)?.[0] ?? ""
    expect(glanceRule).toMatch(/margin:\s*0\s*;/)
  })

  it("keeps the key facts block free of redirect links", () => {
    const block = read("components/races/race-key-facts.tsx")

    expect(block).not.toContain("/go/")
    expect(block).not.toContain("/api/redirect")
  })
})
