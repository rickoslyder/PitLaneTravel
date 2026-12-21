import { describe, expect, it } from "vitest"
import grandstandsSeed from "@/data/seeds/grandstands.json"
import { withMiles } from "@/lib/format-distance"

describe("grandstand copy distances", () => {
  it("adds miles in words to bare km figures in stand prose", () => {
    expect(withMiles("the 1.1km back straight", "long")).toBe(
      "the about 0.7 miles (1.1 km) back straight"
    )
    expect(withMiles("The 1.15 km back straight (DRS zone 1)", "long")).toBe(
      "The about 0.7 miles (1.15 km) back straight (DRS zone 1)"
    )
    expect(withMiles("over 300 km/h", "long")).toBe("over 300 km/h")
  })

  it("keeps miles-first stand copy grammatical", () => {
    expect(
      withMiles("Exit onto the 0.6-mile (1 km) main straight", "long")
    ).toBe("Exit onto the 0.6-mile (1 km) main straight")
    expect(
      withMiles(
        "Positioned at the business end of the 0.7-mile (1.1 km) back straight",
        "long"
      )
    ).toBe(
      "Positioned at the business end of the 0.7-mile (1.1 km) back straight"
    )

    type SeedStand = Record<string, unknown>
    const circuits = grandstandsSeed.circuits as Record<string, SeedStand[]>
    for (const [circuit, stands] of Object.entries(circuits)) {
      for (const stand of stands) {
        for (const value of Object.values(stand)) {
          const texts = Array.isArray(value) ? value : [value]
          for (const text of texts) {
            if (typeof text !== "string") continue
            const rendered = withMiles(text, "long")
            expect(rendered, `${circuit}: ${text}`).not.toMatch(
              /\b(?:a|an|the)\s+about\b/i
            )
          }
        }
      }
    }
  })
})
