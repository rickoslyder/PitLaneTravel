import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

describe("seed-nascar-2027-calendar source contract", () => {
  const source = readFileSync(
    path.join(process.cwd(), "scripts/seed-nascar-2027-calendar.ts"),
    "utf8"
  )

  it("shares the calendar validation and the circuit resolver with the other seeds", () => {
    expect(source).toMatch(
      /loadNascar2027Calendar\s*\(/
    )
    expect(source).toMatch(
      /validateNascar2027Calendar\s*\(/
    )
    expect(source).toMatch(/from ["']\.\/_circuits["']/)
    expect(source).toMatch(/findExistingCircuitId\s*\(/)
    expect(source).toMatch(/findOrCreateCircuit\s*\(/)
  })

  it("derives status from the shared helper and keeps cancelled rows excluded from the upsert", () => {
    expect(source).toMatch(
      /import\s*\{\s*deriveRaceStatus\s*\}\s*from\s*["']@\/lib\/race-status["']/
    )
    expect(source).toMatch(/deriveRaceStatus\s*\(/)
    expect(source).not.toMatch(/function\s+deriveStatus\s*\(/)
    expect(source).toMatch(/ne\(\s*racesTable\.status\s*,\s*["']cancelled["']\s*\)/)
    expect(source).toMatch(/weekendStart:\s*racesTable\.weekendStart/)
    expect(source).toMatch(/weekendEnd:\s*racesTable\.weekendEnd/)
  })

  it("refuses to create a circuit without real coordinates", () => {
    expect(source).toMatch(/has no coordinates in the seed file/)
  })

  it("seeds the Duels as supporting_series rows of the Daytona 500, not as rounds", () => {
    expect(source).toMatch(/supportingSeriesTable/)
    expect(source).toMatch(/supporting events of the Daytona 500/)
    expect(source).toMatch(/calendar\.supportingEvents/)
  })

  it("stores the official website on circuits it creates", () => {
    expect(source).toMatch(/websiteUrl/)
  })
})
