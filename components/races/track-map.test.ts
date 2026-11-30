import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { TrackMap } from "@/components/races/track-map"
import { trackMapForSlug } from "@/data/track-maps"

const ABU_DHABI_MAP =
  "https://vsszkzazjhvlecyryzon.supabase.co/storage/v1/object/public/circuit_maps/abu_dhabi_circuit.png"

describe("TrackMap", () => {
  it("renders nothing without a map url or a licensed drawing", () => {
    expect(
      renderToStaticMarkup(
        createElement(TrackMap, {
          trackMapUrl: null,
          name: "Nowhere",
          circuitName: "Nowhere Circuit"
        })
      )
    ).toBe("")
  })

  it("serves the licensed drawing, lazy, inside the 16:9 frame", () => {
    const local = trackMapForSlug("yas-marina-circuit")
    expect(local).toBeTruthy()
    const html = renderToStaticMarkup(
      createElement(TrackMap, {
        trackMapUrl: ABU_DHABI_MAP,
        circuitName: "Yas Marina Circuit",
        name: "Yas Marina Circuit"
      })
    )

    expect(html).toContain("aspect-[16/9]")
    expect(html).toContain('alt="Yas Marina Circuit track map"')
    expect(html).toContain('loading="lazy"')
    expect(html.toLowerCase()).not.toContain("fetchpriority")
    expect(html).not.toContain('priority="true"')
    expect(html).toContain(local!.src)
    expect(html).toContain("https://www.openstreetmap.org/copyright")
    expect(html).toContain('class="attribution"')
    expect(html).not.toContain("circuit_maps")
    expect(html).not.toContain("formula1.com")
    expect(html).not.toContain(encodeURIComponent(ABU_DHABI_MAP))
  })
})
