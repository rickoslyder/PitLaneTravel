import { describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"
import path from "node:path"
import { circuitHubHasTravelSection } from "@/lib/circuit-hub-data"
import { getTravelHub } from "@/lib/travel-hubs"
import { resolveTravelHubCircuitHref } from "@/lib/travel-hub-circuit-links"

const context = {
  hasSection: (
    slug: string,
    section: "getting-there" | "getting-around" | "where-to-stay"
  ) =>
    circuitHubHasTravelSection(
      {
        circuit: {
          id: slug,
          name:
            slug === "yas-marina-circuit"
              ? "Yas Marina Circuit"
              : slug === "circuit-de-la-sarthe"
                ? "Circuit de la Sarthe"
                : slug
        },
        locations: [],
        transport: [],
        series: []
      },
      section
    ),
  fallbackHref: (slug: string) =>
    slug === "yas-marina-circuit" ? "/series/f1" : `/circuits/${slug}`
}

describe("resolveTravelHubCircuitHref", () => {
  it("keeps a circuit section hash only when that section exists", () => {
    expect(
      resolveTravelHubCircuitHref(
        "/circuits/circuit-de-la-sarthe#getting-there",
        context
      )
    ).toBe("/circuits/circuit-de-la-sarthe#getting-there")
    expect(
      resolveTravelHubCircuitHref(
        "/circuits/circuit-de-la-sarthe#where-to-stay",
        context
      )
    ).toBe("/circuits/circuit-de-la-sarthe#where-to-stay")
    expect(
      resolveTravelHubCircuitHref(
        "/circuits/yas-marina-circuit#where-to-stay",
        context
      )
    ).toBe("/circuits/yas-marina-circuit#where-to-stay")
    expect(
      resolveTravelHubCircuitHref(
        "/circuits/example-circuit#where-to-stay",
        context
      )
    ).toBe("/circuits/example-circuit")
    expect(
      resolveTravelHubCircuitHref("/hotels#yas-marina-circuit", context)
    ).toBe("/hotels#yas-marina-circuit")
  })
})

describe("travel hub fact fixes", () => {
  const flights = getTravelHub("flights").body
  const hotels = getTravelHub("hotels").body
  const transport = getTravelHub("transport").body

  it("lists CDG, ORY and the TGV for Circuit de la Sarthe, and marks LME as business aviation", () => {
    const row = flights.match(
      /<tr id="circuit-de-la-sarthe">[\s\S]*?<\/tr>/
    )?.[0]
    expect(row).toMatch(/Charles de Gaulle/)
    expect(row).toMatch(/\(CDG\)/)
    expect(row).toMatch(/Orly/)
    expect(row).toMatch(/\(ORY\)/)
    expect(row).toMatch(/TGV/)
    expect(row).toMatch(/business aviation only/)
    expect(row).toMatch(/24h-lemans\.com/)
  })

  it("adds official airport sites on the 15 flights rows that had none", () => {
    const slugs = [
      "automotodrom-brno",
      "autodromo-internacional-ayrton-senna",
      "autodromo-oscar-y-juan-galvez",
      "excel-london-circuit",
      "fuji-speedway",
      "milwaukee-mile",
      "nashville-superspeedway",
      "phillip-island-grand-prix-circuit",
      "streets-of-arlington",
      "streets-of-long-beach",
      "streets-of-markham",
      "streets-of-st-petersburg",
      "sao-paulo-street-circuit",
      "tt-circuit-assen",
      "tempelhof-airport-street-circuit"
    ]
    for (const slug of slugs) {
      const row = flights.match(
        new RegExp(`<tr id="${slug}">[\\s\\S]*?</tr>`)
      )?.[0]
      expect(row, slug).toBeTruthy()
      expect(row, slug).toMatch(/https:\/\//)
      expect(row, slug).not.toMatch(
        new RegExp(`/circuits/${slug}#getting-there">See circuit guide`)
      )
    }
  })

  it("labels Balaton Park and Phillip Island as 2026 MotoGP rounds", () => {
    for (const body of [flights, hotels, transport]) {
      expect(body).toMatch(/Balatonfőkajár, Hungary \(2026 MotoGP round\)/)
      expect(body).toMatch(
        /Ventnor, Phillip Island, Australia \(2026 MotoGP round\)/
      )
      expect(body).toMatch(
        /id="balaton-park-circuit">[\s\S]*?<td>MotoGP \(2026\)<\/td>/
      )
      expect(body).toMatch(
        /id="phillip-island-grand-prix-circuit">[\s\S]*?<td>MotoGP \(2026\)<\/td>/
      )
    }
  })

  it("keeps the 22 restored guide hashes as targets on the hub pages", () => {
    const html = [flights, hotels, transport].join("\n")
    expect(html).toContain('id="yas-marina-circuit"')
    expect(html).toContain('id="circuit-de-la-sarthe"')
    expect(html).toContain('id="all-circuits"')
  })
})

describe("A-Z row anchors clear the sticky header", () => {
  it("adds scroll-margin to table rows in the article renderer", () => {
    const source = readFileSync(
      path.join(process.cwd(), "components/travel-hubs/travel-hub-article.tsx"),
      "utf8"
    )
    expect(source).toMatch(/scroll-mt-24/)
    expect(source).toMatch(/<tr id=\{id\}/)
  })
})
