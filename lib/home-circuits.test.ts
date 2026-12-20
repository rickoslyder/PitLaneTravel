import { describe, expect, it } from "vitest"
import { buildHomeCircuits } from "@/lib/home-circuits"

const now = new Date("2026-12-20T12:00:00Z")

describe("home circuits", () => {
  it("lists a circuit only when its guide route has a stored circuit", () => {
    expect(buildHomeCircuits([], now, [])).toEqual([])
    const entries = buildHomeCircuits([], now, [{ name: "Circuit de Monaco" }])
    expect(entries.map(entry => entry.slug)).toEqual(["circuit-de-monaco"])
  })

  it("falls back to dated facts when no race record is listed", () => {
    const [monaco] = buildHomeCircuits([], now, [{ name: "Circuit de Monaco" }])
    expect(monaco!.race).toBeNull()
    expect(monaco!.facts.map(fact => fact.label)).toEqual([
      "Next F1 race",
      "Tickets",
      "Nearest airport"
    ])
    expect(monaco!.facts[0]!.value).toBe(
      "June 6, 2027 (checked December 17, 2026)"
    )
    expect(monaco!.facts[2]!.value).toContain("19 miles (30 km)")
  })
})
