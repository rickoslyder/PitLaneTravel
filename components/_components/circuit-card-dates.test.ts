import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
  CircuitCard,
  TrackMapDialogBody
} from "@/components/_components/circuit-card"
import { Dialog } from "@/components/ui/dialog"
import { raceTrackMap } from "@/lib/race-track-map"
import type { RaceWithCircuitAndSeries } from "@/types/database"

const BUCKET =
  "https://vsszkzazjhvlecyryzon.supabase.co/storage/v1/object/public/circuit_maps"

function card(overrides: Record<string, unknown>): string {
  return renderToStaticMarkup(
    createElement(CircuitCard, {
      race: {
        id: "race-1",
        name: "Grand Prix of Austria 2027",
        slug: "grand-prix-of-austria-2027-motogp-2027",
        series: { slug: "motogp" },
        circuit: { name: "Red Bull Ring", track_map_url: null },
        ...overrides
      } as unknown as RaceWithCircuitAndSeries
    })
  )
}

describe("CircuitCard", () => {
  it("formats the stored description for display, month first", () => {
    const html = card({ description: "Calendar published on 25 Sep 2026." })

    expect(html).toContain("September 25, 2026")
    expect(html).not.toContain("25 Sep 2026")
  })

  it("offers a track map only when there is a diagram to show", () => {
    expect(card({})).toContain("View Track Map")
    expect(card({ series: { slug: "f1" } })).toContain("View Track Map")
    expect(
      card({
        series: { slug: "f1" },
        circuit: { name: "Nowhere Circuit", track_map_url: null }
      })
    ).not.toContain("View Track Map")
  })

  it.each([
    ["motogp", "licensed"],
    ["f1", "stored"]
  ])("shows the %s card the %s diagram", (seriesSlug, kind) => {
    const diagram = raceTrackMap({
      seriesSlug,
      circuitName: "Red Bull Ring",
      storedUrl: `${BUCKET}/austria_circuit.png`
    })!
    const html = renderToStaticMarkup(
      createElement(
        Dialog,
        null,
        createElement(TrackMapDialogBody, {
          circuitName: "Red Bull Ring",
          diagram
        })
      )
    )

    expect(diagram.kind).toBe(kind)
    if (kind === "licensed") {
      expect(html).toContain('src="/images/track-maps/red-bull-ring.svg"')
      expect(html).toContain("data-track-map-credit")
      expect(html).not.toContain("circuit_maps")
    } else {
      expect(html).toContain("austria_circuit")
      expect(html).not.toContain("data-track-map-credit")
    }
  })
})
