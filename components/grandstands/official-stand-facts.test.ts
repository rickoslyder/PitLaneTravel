import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { withGrandstandOverrides } from "@/content/grandstand-card-overrides"
import type { SelectGrandstand } from "@/db/schema/grandstands-schema"
import { circuitVenuePhoto, standPhotoFor } from "@/lib/grandstand-media"
import { GrandstandAtAGlance } from "./grandstand-at-a-glance"
import { GrandstandCard } from "./grandstand-card"
import { GrandstandHero } from "./grandstand-hero"
import { GrandstandHubCard } from "./grandstand-hub-card"

function stand(overrides: Partial<SelectGrandstand> = {}): SelectGrandstand {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    circuitId: "22222222-2222-4222-8222-222222222222",
    name: "Becketts",
    slug: "becketts",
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
    updatedAt: new Date("2026-01-01T00:00:00Z"),
    ...overrides
  }
}

function card(circuitSlug: string, row: SelectGrandstand, photo = false) {
  const [prepared] = withGrandstandOverrides(circuitSlug, [row])
  return renderToStaticMarkup(
    createElement(GrandstandCard, {
      grandstand: prepared,
      photo: photo
        ? standPhotoFor(circuitSlug, row.slug, row.name, "Silverstone Circuit")
        : null
    })
  )
}

describe("withGrandstandOverrides with official facts", () => {
  it("takes roof and screen from the official pages over the stored guess", () => {
    const [prepared] = withGrandstandOverrides("silverstone-circuit", [
      stand({ covered: false, hasBigScreen: false })
    ])
    expect(prepared.roof).toBe("yes")
    expect(prepared.screen).toBe("yes")
    expect(prepared.covered).toBe(true)
    expect(prepared.official?.price?.currency).toBe("GBP")
  })

  it("reads a fact the official pages leave out as not confirmed", () => {
    const [prepared] = withGrandstandOverrides("silverstone-circuit", [
      stand({
        name: "Landostand (Stowe)",
        slug: "landostand-stowe",
        covered: true,
        hasBigScreen: true
      })
    ])
    expect(prepared.roof).toBe("unconfirmed")
    expect(prepared.screen).toBe("unconfirmed")
    expect(prepared.covered).toBe(false)
  })

  it("leaves a circuit without official facts as stored", () => {
    const row = stand({ covered: true })
    expect(
      withGrandstandOverrides("bahrain-international-circuit", [row])
    ).toEqual([row])
  })
})

describe("GrandstandCard official facts", () => {
  it("shows position, cover, screen and the official price with its source", () => {
    const html = card("silverstone-circuit", stand())
    expect(html).toContain('data-official-facts=""')
    expect(html).toContain("Position")
    expect(html).toContain("Maggotts, Becketts and Chapel")
    expect(html).toContain("Covered")
    expect(html).toContain("Big screen")
    expect(html).toContain("From £199")
    expect(html).toContain("Friday · 2027")
    expect(html).toContain("Checked December 15, 2026")
    expect(html).toContain('href="https://www.silverstone.co.uk/')
  })

  it("says a missing fact is not stated, with the check date", () => {
    const html = card(
      "silverstone-circuit",
      stand({ name: "Landostand (Stowe)", slug: "landostand-stowe" })
    )
    expect(html).toContain(
      "Not stated on the official pages (checked December 15, 2026)"
    )
  })

  it("says so when the official seller lists no price", () => {
    const html = card(
      "circuit-zandvoort",
      stand({ name: "Main Grandstand", slug: "main-grandstand" })
    )
    expect(html).toContain(
      "No price listed on the official page (checked December 15, 2026)"
    )
  })

  it("keeps the relative price band apart from the official price", () => {
    const html = card("silverstone-circuit", stand())
    expect(html).toContain('data-fact="price-band"')
    expect(html).toContain("Price band")
  })

  it("shows a credited stand photograph only where one is on file", () => {
    const withPhoto = card("silverstone-circuit", stand(), true)
    expect(withPhoto).toContain('data-grandstand-photo="credited"')
    expect(withPhoto).toContain("/images/circuits/silverstone-circuit/")
    expect(withPhoto).toContain("CC BY-SA")
    const without = card(
      "silverstone-circuit",
      stand({ name: "Landostand (Stowe)", slug: "landostand-stowe" }),
      true
    )
    expect(without).not.toContain("data-grandstand-photo")
  })

  it("keeps the stored card unchanged for circuits without official facts", () => {
    const [prepared] = withGrandstandOverrides(
      "bahrain-international-circuit",
      [stand()]
    )
    const html = renderToStaticMarkup(
      createElement(GrandstandCard, { grandstand: prepared })
    )
    expect(html).not.toContain("data-official-facts")
    expect(html).toContain('data-fact="cover"')
    expect(html).toContain('data-fact="screen"')
  })
})

describe("circuit venue photograph", () => {
  it("is the circuit's own credited photograph", () => {
    const photo = circuitVenuePhoto("circuit-de-monaco", "Circuit de Monaco")
    expect(photo?.src).toContain("/images/circuits/circuit-de-monaco/")
    expect(photo?.creditHtml).toContain("Photo:")
    expect(circuitVenuePhoto("not-a-circuit", "Nowhere")).toBeNull()
  })

  it("is never another circuit's photograph", () => {
    for (const slug of [
      "silverstone-circuit",
      "circuit-de-monaco",
      "las-vegas-strip-circuit"
    ]) {
      expect(circuitVenuePhoto(slug, slug)?.src).toContain(
        `/images/circuits/${slug}/`
      )
    }
  })
})

describe("GrandstandHero", () => {
  it("opens with the venue photograph, one h1 and the credit under it", () => {
    const photo = circuitVenuePhoto(
      "silverstone-circuit",
      "Silverstone Circuit"
    )!
    const html = renderToStaticMarkup(
      createElement(GrandstandHero, {
        title: "Best grandstands at Silverstone Circuit",
        lede: "Silverstone, United Kingdom · 5 stands compared",
        photo
      })
    )
    expect(html.match(/<h1/g)).toHaveLength(1)
    expect(html).toContain('fetchPriority="high"')
    expect(html).toContain("data-grandstand-hero-credit")
    expect(html).toContain("Photo:")
  })
})

describe("GrandstandAtAGlance", () => {
  it("summarises the stands, official map, seller, lowest price, roofs and screens", () => {
    const rows = withGrandstandOverrides("circuit-de-monaco", [
      stand({
        name: "Grandstand B",
        slug: "grandstand-b-casino-square"
      })
    ])
    const html = renderToStaticMarkup(
      createElement(GrandstandAtAGlance, {
        circuitSlug: "circuit-de-monaco",
        grandstands: rows
      })
    )
    for (const fact of [
      "stands",
      "map",
      "seller",
      "lowest-price",
      "covered",
      "screens"
    ]) {
      expect(html).toContain(`data-glance="${fact}"`)
    }
    expect(html).toContain("Automobile Club de Monaco")
    expect(html).toContain("From €40")
  })

  it("shows only the stand count where the official pages were not read", () => {
    const html = renderToStaticMarkup(
      createElement(GrandstandAtAGlance, {
        circuitSlug: "bahrain-international-circuit",
        grandstands: [stand()]
      })
    )
    expect(html).toContain('data-glance="stands"')
    expect(html).not.toContain('data-glance="map"')
  })
})

describe("GrandstandHubCard", () => {
  it("shows the venue photograph, its credit outside the link, and the price", () => {
    const html = renderToStaticMarkup(
      createElement(GrandstandHubCard, {
        href: "/circuits/silverstone-circuit/grandstands",
        name: "Silverstone Circuit",
        place: "Silverstone, United Kingdom",
        standCount: 5,
        circuitSlug: "silverstone-circuit",
        photo: circuitVenuePhoto(
          "silverstone-circuit",
          "Silverstone Circuit",
          768
        )
      })
    )
    expect(html).toContain("/images/circuits/silverstone-circuit/")
    expect(html).toContain("From £149")
    const linkEnd = html.indexOf("</a>")
    expect(html.indexOf("Photo:")).toBeGreaterThan(linkEnd)
  })

  it("has no photograph rather than another circuit's", () => {
    const html = renderToStaticMarkup(
      createElement(GrandstandHubCard, {
        href: "/circuits/x/grandstands",
        name: "X",
        place: "Y",
        standCount: 1,
        circuitSlug: "x",
        photo: null
      })
    )
    expect(html).not.toContain("<img")
  })
})
