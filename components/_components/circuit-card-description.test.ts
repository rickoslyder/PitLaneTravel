import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { CircuitCard } from "@/components/_components/circuit-card"
import {
  FEATURED_CIRCUIT_DESCRIPTIONS,
  isProvisionalCalendarNote
} from "@/lib/featured-circuit-description"
import monacoHub from "@/content/circuit-hubs/circuit-de-monaco.json"
import silverstoneHub from "@/content/circuit-hubs/silverstone-circuit.json"
import monzaHub from "@/content/circuit-hubs/autodromo-nazionale-monza.json"
import type { RaceWithCircuitAndSeries } from "@/types/database"

const PROVISIONAL_NOTE =
  "**Provisional.** Dates are from the 2027 Formula 1 calendar published on 16 Sep 2026 and can still change. Session times have not been announced yet."

function renderCard(overrides: Record<string, unknown>): string {
  return renderToStaticMarkup(
    createElement(CircuitCard, {
      race: {
        id: "race-1",
        name: "Grand Prix 2027",
        slug: "grand-prix-2027-f1-2027",
        series: { slug: "f1" },
        circuit: { name: "Somewhere Raceway", track_map_url: null },
        description: null,
        ...overrides
      } as unknown as RaceWithCircuitAndSeries
    })
  ).replace(/&#x27;/g, "'")
}

const featured = [
  ["monaco", "Circuit de Monaco"],
  ["silverstone", "Silverstone Circuit"],
  ["monza", "Autodromo Nazionale Monza"]
] as const

describe("CircuitCard featured circuit descriptions", () => {
  it.each(featured)(
    "shows the sourced %s description instead of the provisional note",
    (id, circuitName) => {
      const html = renderCard({
        circuit: { name: circuitName, track_map_url: null },
        description: PROVISIONAL_NOTE
      })

      expect(html).toContain(FEATURED_CIRCUIT_DESCRIPTIONS[id])
      expect(html).not.toContain("Provisional")
      expect(html).not.toContain("Dates are from")
    }
  )

  it("never shows a provisional note on a non-featured circuit", () => {
    const html = renderCard({ description: PROVISIONAL_NOTE })

    expect(html).not.toContain("Dates are from")
    expect(html).not.toContain("Provisional")
    expect(html).toContain("Experience the thrill of the Grand Prix 2027.")
  })

  it("keeps a normal description on a non-featured circuit unchanged", () => {
    const html = renderCard({
      description: "A classic race at a fast circuit."
    })

    expect(html).toContain("A classic race at a fast circuit.")
  })

  it("detects provisional calendar notes with or without markdown bold", () => {
    expect(isProvisionalCalendarNote(PROVISIONAL_NOTE)).toBe(true)
    expect(
      isProvisionalCalendarNote(
        "Provisional. Dates are from the 2027 calendar and can change."
      )
    ).toBe(true)
    expect(isProvisionalCalendarNote("A classic race.")).toBe(false)
  })

  it.each([
    ["monaco", monacoHub],
    ["silverstone", silverstoneHub],
    ["monza", monzaHub]
  ] as const)(
    "keeps the %s description tied to the circuit hub intro",
    (id, hub) => {
      const gettingThere = hub.sections.find(
        section => section.id === "getting-there"
      )
      expect(gettingThere?.intro).toContain(FEATURED_CIRCUIT_DESCRIPTIONS[id])
    }
  )
})
