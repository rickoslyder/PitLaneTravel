import { describe, expect, it } from "vitest"
import { withGrandstandOverrides } from "@/content/grandstand-card-overrides"
import type { SelectGrandstand } from "@/db/schema/grandstands-schema"

function stand(name: string, slug: string): SelectGrandstand {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    circuitId: "22222222-2222-4222-8222-222222222222",
    name,
    slug,
    description: null,
    viewRating: 4,
    covered: false,
    hasBigScreen: false,
    priceTier: "mid",
    typicalPrice: null,
    priceCurrency: "GBP",
    bestFor: null,
    pros: null,
    cons: null,
    viewsOf: null,
    sunExposure: null,
    imageUrl: null,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z")
  }
}

describe("withGrandstandOverrides stand names", () => {
  it("shows and instead of an ampersand without changing the slug", () => {
    const [prepared] = withGrandstandOverrides("test-circuit-no-facts", [
      stand(
        "Main Grandstand 1 & 2 (Green Zone / Zona Verde)",
        "main-grandstand-1-2-green-zone-zona-verde"
      )
    ])
    expect(prepared.name).toBe(
      "Main Grandstand 1 and 2 (Green Zone / Zona Verde)"
    )
    expect(prepared.slug).toBe("main-grandstand-1-2-green-zone-zona-verde")
  })
})
