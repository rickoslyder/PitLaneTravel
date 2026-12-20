import { describe, expect, it } from "vitest"
import grandstandsSeed from "@/data/seeds/grandstands.json"
import { leaksInText } from "@/lib/public-content-hygiene"
import { slugify } from "@/lib/series"
import {
  OFFICIAL_FACTS_CHECKED,
  formatCheckedDate,
  formatOfficialAmount,
  formatOfficialPrice,
  lowestListedPrice,
  officialCircuitFacts,
  officialPriceContext,
  officialStandFacts,
  type OfficialFact,
  type OfficialPrice
} from "./grandstand-official-facts"

const FORMULA_ONE_GUIDES = [
  "albert-park-circuit",
  "autodromo-hermanos-rodriguez",
  "autodromo-jose-carlos-pace",
  "autodromo-nazionale-monza",
  "baku-city-circuit",
  "circuit-de-barcelona-catalunya",
  "circuit-de-monaco",
  "circuit-de-spa-francorchamps",
  "circuit-gilles-villeneuve",
  "circuit-of-the-americas",
  "circuit-zandvoort",
  "hungaroring",
  "jeddah-corniche-circuit",
  "las-vegas-strip-circuit",
  "marina-bay-street-circuit",
  "miami-international-autodrome",
  "red-bull-ring",
  "shanghai-international-circuit",
  "silverstone-circuit",
  "suzuka-international-racing-course",
  "yas-marina-circuit"
]

const seedStands = new Map(
  Object.entries(
    grandstandsSeed.circuits as Record<
      string,
      { name: string; slug?: string }[]
    >
  ).map(([circuitName, stands]) => [
    slugify(circuitName),
    stands.map(stand => stand.slug ?? slugify(stand.name))
  ])
)

function sourcedFacts(circuitSlug: string): OfficialFact<string>[] {
  const circuit = officialCircuitFacts(circuitSlug)
  if (!circuit) return []
  return Object.values(circuit.stands).flatMap(stand =>
    [stand.location, stand.cover, stand.screen].filter(
      (fact): fact is OfficialFact<string> => fact != null
    )
  )
}

describe("official grandstand facts", () => {
  it("was checked on one valid date", () => {
    expect(OFFICIAL_FACTS_CHECKED).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(formatCheckedDate(OFFICIAL_FACTS_CHECKED)).toBe("December 15, 2026")
  })

  it("covers every Formula 1 grandstand guide", () => {
    for (const slug of FORMULA_ONE_GUIDES) {
      expect(officialCircuitFacts(slug), slug).not.toBeNull()
    }
  })

  it.each(FORMULA_ONE_GUIDES)(
    "%s lists exactly its seeded stands, each with a valid source",
    slug => {
      const circuit = officialCircuitFacts(slug)!
      expect(Object.keys(circuit.stands).sort()).toEqual(
        [...(seedStands.get(slug) ?? [])].sort()
      )
      if (circuit.seatingMap) {
        expect(circuit.seatingMap.url).toMatch(/^https:\/\//)
      }
      if (circuit.seller) {
        expect(circuit.seller.url).toMatch(/^https:\/\//)
        expect(circuit.seller.name.length).toBeGreaterThan(3)
      }
      for (const fact of sourcedFacts(slug)) {
        expect(fact.sourceUrl).toMatch(/^https:\/\//)
        expect(fact.sourceLabel.length).toBeGreaterThan(3)
        expect(fact.value.length).toBeGreaterThan(0)
      }
      for (const stand of Object.values(circuit.stands)) {
        if (stand.cover) {
          expect(["covered", "partly", "uncovered"]).toContain(
            stand.cover.value
          )
        }
        if (stand.screen) expect(stand.screen.value).toBe("yes")
        if (stand.price) {
          expect(stand.price.sourceUrl).toMatch(/^https:\/\//)
          expect(stand.price.amount).toBeGreaterThan(0)
          expect(stand.price.currency).toMatch(/^[A-Z]{3}$/)
          expect(stand.price.ticket.length).toBeGreaterThan(2)
          expect([2026, 2027]).toContain(stand.price.year)
          // A price that is not for the next race says so.
          if (stand.price.year !== 2027) {
            expect(stand.price.editionNote).toBeTruthy()
          }
        }
      }
    }
  )

  it("holds no internal or tool wording in any public string", () => {
    const text = JSON.stringify(officialCircuitFacts("silverstone-circuit"))
    for (const slug of FORMULA_ONE_GUIDES) {
      const all = JSON.stringify(officialCircuitFacts(slug))
      expect(leaksInText(`${slug}.json`, all), slug).toEqual([])
    }
    expect(text).not.toMatch(/priceNote|quote/)
  })

  it("returns nothing for a circuit whose official pages were not read", () => {
    expect(officialCircuitFacts("bahrain-international-circuit")).toBeNull()
    expect(
      officialStandFacts("bahrain-international-circuit", "main-grandstand")
    ).toBeNull()
  })

  it("returns an empty record for a stand the official pages do not list", () => {
    expect(
      officialStandFacts("silverstone-circuit", "not-a-real-stand")
    ).toEqual({})
  })
})

describe("official price wording", () => {
  const price: OfficialPrice = {
    amount: 209,
    currency: "GBP",
    ticket: "Friday",
    year: 2027,
    from: true,
    sourceUrl: "https://example.org/tickets",
    sourceLabel: "Official tickets"
  }

  it("keeps each price in its own currency and never converts", () => {
    expect(formatOfficialAmount(209, "GBP")).toBe("£209")
    expect(formatOfficialAmount(40, "EUR")).toBe("€40")
    expect(formatOfficialAmount(661.5, "USD")).toBe("$661.50")
    expect(formatOfficialAmount(14500, "MXN")).toBe("$14,500")
    expect(formatOfficialPrice(price)).toBe("From £209")
    expect(formatOfficialPrice({ ...price, from: false })).toBe("£209")
  })

  it("names the ticket and the race year", () => {
    expect(officialPriceContext(price)).toBe("Friday · 2027")
    expect(officialPriceContext({ ...price, year: null })).toBe("Friday")
    // A price for an earlier race carries its note in place of the year.
    expect(
      officialPriceContext({ ...price, year: 2026, editionNote: "2026 price" })
    ).toBe("Friday · 2026 price")
  })

  it("finds the lowest listed price in one currency", () => {
    const lowest = lowestListedPrice("silverstone-circuit")
    expect(lowest?.price.currency).toBe("GBP")
    expect(lowest?.price.amount).toBe(149)
    expect(lowestListedPrice("bahrain-international-circuit")).toBeNull()
  })
})
