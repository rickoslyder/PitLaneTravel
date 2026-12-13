import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

describe("marketing home race status filter", () => {
  const source = readFileSync(
    path.join(process.cwd(), "app/(marketing)/page.tsx"),
    "utf8"
  )

  it("does not use startDate as a status cutoff and filters derived active statuses", () => {
    expect(source).not.toMatch(/startDate:\s*new Date\(\)\.toISOString\(\)/)
    expect(source).toMatch(
      /import\s*\{[^}]*isActiveRaceStatus[^}]*\}\s*from\s*["']@\/lib\/race-status["']/
    )
    expect(source).toMatch(/isActiveRaceStatus\(\s*race\.status\s*\)/)
    expect(source).toMatch(
      /getRacesAction\(\s*\{\s*excludeCancelled:\s*true\s*\}\s*\)/
    )
    expect(source).toContain("export const revalidate = 3600")
    expect(source).not.toContain('export const dynamic = "force-dynamic"')
    expect(source).toMatch(/buildHeroCountdownSeed\s*\(/)
    expect(source).toMatch(/buildHomePageCopy\s*\(/)
    expect(source).toMatch(/selectFeaturedCircuitRaces\s*\(/)
    expect(source).toMatch(/circuitHistoryHref\s*\(/)
    expect(source).toMatch(/getRaceIdsWithHistoryAction\s*\(/)
    expect(source).not.toMatch(/endDate:/)
    expect(source).not.toMatch(/year:\s*2026/)
  })
})

describe("home featured circuits", () => {
  it("does not hard-code completed race ids for the circuit explorer", () => {
    const explorer = readFileSync(
      path.join(process.cwd(), "components/CircuitExplorer.tsx"),
      "utf8"
    )
    expect(explorer).not.toMatch(/FEATURED_RACE_IDS/)
    expect(explorer).not.toMatch(/bff9eaa9-fa00-4f9f-89cf-abfe3adcf84a/)
    expect(explorer).not.toMatch(/getRaceByIdAction/)
    expect(explorer).toMatch(/races:\s*RaceWithCircuitAndSeries\[\]/)
  })

  it("points the history button at a resolved href, not the upcoming race slug", () => {
    const card = readFileSync(
      path.join(process.cwd(), "components/_components/circuit-card.tsx"),
      "utf8"
    )
    expect(card).toMatch(/historyHref/)
    expect(card).not.toMatch(/`\/races\/\$\{race\.slug\}\/history`/)
  })
})
