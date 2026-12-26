import type { ApiDeps } from "@/lib/api/v1/endpoint"
import type { CircuitWithGrandstands } from "@/lib/grandstand-seed-fallback"

export const TEST_SECRET = "test-signing-secret-0123456789abcdef"
export const NOW = new Date("2026-12-26T12:00:00.000Z")
export const RACE = "bahrain-grand-prix-2027-f1-2027"

const stand = (
  slug: string,
  name: string,
  viewRating: number,
  priceTier: string
) => ({
  id: slug,
  circuitId: "circuit-1",
  name,
  slug,
  description: null,
  viewRating,
  covered: true,
  hasBigScreen: false,
  priceTier,
  typicalPrice: null,
  priceCurrency: null,
  bestFor: "Overtaking",
  pros: null,
  cons: null,
  viewsOf: ["Turn 1"],
  sunExposure: "shaded",
  imageUrl: null,
  createdAt: new Date(0),
  updatedAt: new Date(0)
})

export const CIRCUIT: CircuitWithGrandstands = {
  id: "circuit-1",
  name: "Test Circuit",
  location: "Testville",
  country: "United Kingdom",
  grandstands: [
    stand("cheap-stand", "Cheap Stand", 3, "budget"),
    stand("best-stand", "Best Stand", 5, "premium")
  ]
} as unknown as CircuitWithGrandstands

export function testDeps(overrides: Partial<ApiDeps> = {}): ApiDeps {
  return {
    getWeatherStore: async () => ({ readForecastRows: async () => [] }),
    getFxStore: async () => ({
      readRates: async () => [
        {
          id: "GBP-EUR",
          rate: "1.15",
          fetchedAt: new Date(NOW.getTime() - 3_600_000)
        }
      ]
    }),
    lookupRaceId: async () => "race-id",
    findGrandstandCircuit: async slug =>
      slug === "test-circuit" ? CIRCUIT : null,
    ...overrides
  }
}
