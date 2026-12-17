import { createElement, type ComponentProps } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { CappedItems, MoreDisclosure } from "./more-disclosure"

const items = (count: number) =>
  Array.from({ length: count }, (_, index) =>
    createElement("div", { key: index, "data-item": index }, `Item ${index}`)
  )

describe("MoreDisclosure", () => {
  it("is a closed details element that counts what is inside", () => {
    const html = renderToStaticMarkup(
      createElement(
        MoreDisclosure,
        { label: "seating areas", count: 12 } as ComponentProps<
          typeof MoreDisclosure
        >,
        createElement("p", null, "Inside")
      )
    )
    expect(html).toContain("<details")
    expect(html).not.toMatch(/<details[^>]*\bopen\b/)
    expect(html).toContain("Show all 12 seating areas")
    expect(html).toContain("Inside")
  })

  it("takes a whole summary line when the count form does not fit", () => {
    const html = renderToStaticMarkup(
      createElement(
        MoreDisclosure,
        {
          label: "x",
          summary: "Show the circuit history"
        } as ComponentProps<typeof MoreDisclosure>,
        "Inside"
      )
    )
    expect(html).toContain("Show the circuit history")
  })
})

describe("CappedItems", () => {
  it("keeps three in view and the rest, counted, behind a closed disclosure", () => {
    const html = renderToStaticMarkup(
      createElement(CappedItems, { items: items(7), label: "airports" })
    )
    const [before, after] = html.split("<details")
    expect(before.match(/data-item/g)).toHaveLength(3)
    expect(after.match(/data-item/g)).toHaveLength(4)
    expect(html).toContain("Show all 7 airports")
    // Everything stays in the page.
    expect(html.match(/data-item/g)).toHaveLength(7)
  })

  it("adds no disclosure when the list fits", () => {
    const html = renderToStaticMarkup(
      createElement(CappedItems, { items: items(3), label: "airports" })
    )
    expect(html).not.toContain("<details")
  })
})

describe("long lists on the race page", () => {
  const read = (file: string) =>
    readFileSync(path.join(process.cwd(), file), "utf8")

  it("closes the long blocks of the shared layout", () => {
    const page = read("components/races/RaceDetailsPage.tsx")
    for (const name of ["circuit-history", "how-it-went", "getting-around"]) {
      expect(page).toContain(`name="${name}"`)
    }
    expect(read("components/races/tabs/TravelTab.tsx")).toContain(
      "VISIBLE_ITEMS = 3"
    )
    expect(read("components/races/tabs/RaceInfoTab.tsx")).toContain(
      "CappedItems"
    )
  })

  it("closes the long blocks of the IndyCar layout", () => {
    expect(read("components/indycar/indycar-where-to-watch.tsx")).toContain(
      'label="seating areas"'
    )
    expect(read("components/indycar/indycar-seating.tsx")).toContain(
      'data-more="stand-table"'
    )
    expect(read("components/indycar/indycar-blocks.tsx")).toContain(
      "Show the table"
    )
    expect(read("components/indycar/indycar-race-summary.tsx")).toContain(
      'name="what-to-bring"'
    )
    expect(read("components/indycar/indycar-getting-there.tsx")).toContain(
      "VISIBLE_ITEMS = 3"
    )
  })
})
