import { describe, expect, it } from "vitest"
import { withGrandstandOverrides } from "@/content/grandstand-card-overrides"
import type { SelectCircuit } from "@/db/schema/circuits-schema"
import type { SelectGrandstand } from "@/db/schema/grandstands-schema"
import { withMiles } from "@/lib/format-distance"
import { mergeSeedGrandstands } from "@/lib/grandstand-seed-fallback"

function circuit(id: string, name: string): SelectCircuit {
  return {
    id,
    name,
    location: "Test",
    country: "Test",
    latitude: "0",
    longitude: "0",
    imageUrl: null,
    trackMapUrl: null,
    timezoneId: null,
    timezoneName: null,
    openf1Key: null,
    openf1ShortName: null,
    websiteUrl: null,
    createdAt: new Date(0),
    updatedAt: new Date(0)
  }
}

function storedStand(
  name: string,
  slug: string,
  fields: {
    description: string
    viewsOf: string[]
  }
): SelectGrandstand {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    circuitId: "22222222-2222-4222-8222-222222222222",
    name,
    slug,
    description: fields.description,
    viewRating: 4,
    covered: false,
    hasBigScreen: false,
    priceTier: "mid",
    typicalPrice: null,
    priceCurrency: "GBP",
    bestFor: null,
    pros: null,
    cons: null,
    viewsOf: fields.viewsOf,
    sunExposure: null,
    imageUrl: null,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z")
  }
}

function pageData(
  circuitSlug: string,
  circuitName: string,
  stand: SelectGrandstand
): SelectGrandstand {
  const dbCircuit = {
    ...circuit("circuit-test", circuitName),
    grandstands: [stand]
  }
  const merged = mergeSeedGrandstands([dbCircuit], [dbCircuit])
  expect(merged).toHaveLength(1)
  const prepared = withGrandstandOverrides(circuitSlug, merged[0].grandstands)
  const result = prepared.find(entry => entry.slug === stand.slug)
  expect(result).toBeDefined()
  return result!
}

describe("render-time stand copy overrides", () => {
  it("shows the updated distance copy for the stored Lusail T16 row", () => {
    const stand = pageData(
      "lusail-international-circuit",
      "Lusail International Circuit",
      storedStand("T16 Grandstand (Turn 16)", "t16-grandstand-turn-16", {
        description:
          "At the final corner before the main straight, it shows the heavy braking as cars decelerate from high speed into Turn 16 and then fire onto the 1km straight — the second-best action corner after Turn 1.",
        viewsOf: [
          "Turn 16 (the final corner)",
          "The final heavy braking zone",
          "Exit onto the 1km main straight"
        ]
      })
    )
    const views = (stand.viewsOf ?? []).map(view => withMiles(view, "long"))
    const description = withMiles(stand.description ?? "", "long")
    expect(views[2]).toBe("Exit onto the 0.6-mile (1 km) main straight")
    expect(description).toContain("0.6-mile (1 km) straight")
    expect([...views, description].join(" ")).not.toContain("about 0.6 miles")
  })

  it("shows the updated distance copy for the stored Shanghai Grandstand H row", () => {
    const stand = pageData(
      "shanghai-international-circuit",
      "Shanghai International Circuit",
      storedStand(
        "Grandstand H — End of the back straight / Turn 14 hairpin",
        "grandstand-h-end-of-the-back-straight-turn-14-hairpin",
        {
          description:
            "Positioned at the business end of the 1.1km back straight where cars brake hard for the Turn 14 hairpin, this is the prime overtaking theatre and the page's smartest spend for a racing fan.",
          viewsOf: [
            "The 1.1km back straight and slipstreaming approach",
            "Turn 14 hairpin braking zone and apex",
            "DRS-2 zone",
            "Final corners from the upper rows"
          ]
        }
      )
    )
    const views = (stand.viewsOf ?? []).map(view => withMiles(view, "long"))
    const description = withMiles(stand.description ?? "", "long")
    expect(views[0]).toBe(
      "The 0.7-mile (1.1 km) back straight and slipstreaming approach"
    )
    expect(description).toContain("0.7-mile (1.1 km) back straight")
    expect([...views, description].join(" ")).not.toContain("about 0.7 miles")
  })

  it("shows the updated distance copy for the stored Yas Marina West row", () => {
    const stand = pageData(
      "yas-marina-circuit",
      "Yas Marina Circuit",
      storedStand("West Grandstand (Turn 6)", "west-grandstand-turn-6", {
        description:
          "Sits outside Turn 6 at the end of the long back straight and wraps round so you see the braking zone, the approach straight and across the infield to Turns 15-16 — one seat, most of the lap.",
        viewsOf: [
          "Turn 6 braking zone",
          "The 1.15 km back straight (DRS zone 1)",
          "Turns 15-16 across the infield",
          "Start/finish straight action from Sections 6-8"
        ]
      })
    )
    const views = (stand.viewsOf ?? []).map(view => withMiles(view, "long"))
    expect(views[1]).toBe("The 0.7-mile (1.15 km) back straight (DRS zone 1)")
    expect(views.join(" ")).not.toContain("about 0.7 miles")
  })

  it("leaves an unrelated stand's stored copy untouched", () => {
    const original = storedStand(
      "T2 Grandstand (Turn 2)",
      "t2-grandstand-turn-2",
      {
        description: "The 1km straight out of Turn 1.",
        viewsOf: ["Turn 1 braking zone"]
      }
    )
    const stand = pageData(
      "lusail-international-circuit",
      "Lusail International Circuit",
      original
    )
    expect(stand.description).toBe(original.description)
    expect(stand.viewsOf).toEqual(original.viewsOf)
  })

  it("keeps already-updated copy unchanged", () => {
    const updated = storedStand(
      "T16 Grandstand (Turn 16)",
      "t16-grandstand-turn-16",
      {
        description:
          "At the final corner before the main straight, it shows the heavy braking as cars decelerate from high speed into Turn 16 and then fire onto the 0.6-mile (1 km) straight — the second-best action corner after Turn 1.",
        viewsOf: [
          "Turn 16 (the final corner)",
          "The final heavy braking zone",
          "Exit onto the 0.6-mile (1 km) main straight"
        ]
      }
    )
    const stand = pageData(
      "lusail-international-circuit",
      "Lusail International Circuit",
      updated
    )
    expect(stand.description).toBe(updated.description)
    expect(stand.viewsOf).toEqual(updated.viewsOf)
  })
})
