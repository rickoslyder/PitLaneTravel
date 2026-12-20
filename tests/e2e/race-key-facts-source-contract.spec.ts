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

  it("keeps the key facts block free of redirect links", () => {
    const block = read("components/races/race-key-facts.tsx")

    expect(block).not.toContain("/go/")
    expect(block).not.toContain("/api/redirect")
  })
})
