import { describe, expect, it } from "vitest"
import { circuitIndexEntries } from "./circuit-index"

function circuit(name: string) {
  return { id: name, name, location: "Town", country: "Country" }
}

describe("circuits index entries", () => {
  it("lists each circuit once with its hub and grandstand links", () => {
    const both = circuit("Yas Marina Circuit")
    const entries = circuitIndexEntries(
      [circuit("Istanbul Park"), both],
      [
        { ...both, grandstands: [{}] },
        { ...circuit("Brands Hatch"), grandstands: [{}] }
      ]
    )
    expect(
      entries.map(entry => [
        entry.name,
        entry.hubPath,
        entry.grandstands?.path ?? null
      ])
    ).toEqual([
      ["Brands Hatch", null, "/circuits/brands-hatch/grandstands"],
      ["Istanbul Park", "/circuits/istanbul-park", null],
      [
        "Yas Marina Circuit",
        "/circuits/yas-marina-circuit",
        "/circuits/yas-marina-circuit/grandstands"
      ]
    ])
  })
})
