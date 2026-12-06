import { describe, expect, it } from "vitest"
import type { HubSeries } from "@/lib/circuit-hubs"
import {
  circuitIndexEntries,
  circuitIndexHref,
  circuitIndexPendingGuidesCopy,
  circuitIndexSeo,
  circuitIndexView
} from "./circuit-index"

const F1: HubSeries = { slug: "f1", name: "Formula 1", sortOrder: 5 }
const FE: HubSeries = { slug: "formula-e", name: "Formula E", sortOrder: 1 }
const MOTOGP: HubSeries = { slug: "motogp", name: "MotoGP", sortOrder: 2 }
const WEC: HubSeries = { slug: "wec", name: "WEC", sortOrder: 4 }
const INDYCAR: HubSeries = {
  slug: "indycar",
  name: "IndyCar",
  sortOrder: 3
}

function circuit(name: string) {
  return { id: name, name, location: "Town", country: "Country" }
}

function hub(name: string, ...series: HubSeries[]) {
  return { ...circuit(name), series }
}

function guide(name: string) {
  return { ...circuit(name), grandstands: [{}] }
}

const ENTRIES = circuitIndexEntries(
  [
    hub("Sachsenring", MOTOGP),
    hub("Yas Marina Circuit", WEC, F1),
    hub("Tokyo Street Circuit", FE)
  ],
  [guide("Yas Marina Circuit"), guide("Brands Hatch")]
)

const names = (entries: ReadonlyArray<{ name: string }>) =>
  entries.map(entry => entry.name)

describe("circuits index entries", () => {
  it("lists each circuit once with its series and links", () => {
    expect(
      ENTRIES.map(entry => [
        entry.name,
        entry.hubPath,
        entry.series.map(series => series.slug),
        entry.grandstands?.path ?? null
      ])
    ).toEqual([
      ["Brands Hatch", null, [], "/circuits/brands-hatch/grandstands"],
      ["Sachsenring", "/circuits/sachsenring", ["motogp"], null],
      [
        "Tokyo Street Circuit",
        "/circuits/tokyo-street-circuit",
        ["formula-e"],
        null
      ],
      [
        "Yas Marina Circuit",
        "/circuits/yas-marina-circuit",
        ["f1", "wec"],
        "/circuits/yas-marina-circuit/grandstands"
      ]
    ])
  })
})

describe("circuits index series filter", () => {
  it("orders Formula 1 first, then the series sort order", () => {
    const view = circuitIndexView(ENTRIES)
    expect(view.filters.map(series => series.slug)).toEqual([
      "f1",
      "formula-e",
      "motogp",
      "wec"
    ])
    expect(view.selected).toBeNull()
    expect(view.entries).toHaveLength(4)
    expect(circuitIndexHref(null)).toBe("/circuits")
    expect(circuitIndexHref("formula-e")).toBe("/circuits?series=formula-e")
  })

  it("keeps the circuits where the chosen series races", () => {
    expect(names(circuitIndexView(ENTRIES, "motogp").entries)).toEqual([
      "Sachsenring"
    ])
    expect(names(circuitIndexView(ENTRIES, ["wec", "f1"]).entries)).toEqual([
      "Yas Marina Circuit"
    ])
  })

  it("shows Formula 1 grandstand links only outside other series' lists", () => {
    expect(
      circuitIndexView(ENTRIES, "f1").entries[0].grandstands
    ).not.toBeNull()
    expect(circuitIndexView(ENTRIES, "wec").entries[0].grandstands).toBeNull()
    expect(ENTRIES.at(-1)!.grandstands).not.toBeNull()
  })

  it("shows every circuit for an unknown series", () => {
    const view = circuitIndexView(ENTRIES, "nascar")
    expect(view.selected).toBeNull()
    expect(view.entries).toHaveLength(4)
  })

  it("keeps a series chip when every hub for that series is hidden", () => {
    const hidden = circuitIndexEntries(
      [hub("Indianapolis Motor Speedway", INDYCAR)],
      []
    )
    const allEntries = [...ENTRIES, ...hidden]
    const view = circuitIndexView(ENTRIES, undefined, allEntries)
    expect(view.filters.map(series => series.slug)).toEqual([
      "f1",
      "formula-e",
      "motogp",
      "indycar",
      "wec"
    ])
    expect(names(view.entries)).toEqual(names(ENTRIES))
  })

  it("shows an empty list for a known series with no listed hubs", () => {
    const hidden = circuitIndexEntries(
      [hub("Indianapolis Motor Speedway", INDYCAR)],
      []
    )
    const view = circuitIndexView(ENTRIES, "indycar", [...ENTRIES, ...hidden])
    expect(view.selected).toEqual(INDYCAR)
    expect(view.entries).toEqual([])
    expect(
      names(
        circuitIndexView(ENTRIES, "motogp", [...ENTRIES, ...hidden]).entries
      )
    ).toEqual(["Sachsenring"])
  })
})

describe("circuits index metadata", () => {
  it("names the series and the number of circuit pages listed", () => {
    expect(circuitIndexSeo(circuitIndexView(ENTRIES))).toEqual({
      title: "Circuits | PitLane Travel",
      description:
        "3 circuits with Formula 1, Formula E, MotoGP and WEC races from the 2026 season: race dates and how to plan the trip. Formula 1 grandstand guides included."
    })
    expect(circuitIndexSeo(circuitIndexView(ENTRIES, "motogp"))).toEqual({
      title: "MotoGP circuits | PitLane Travel",
      description:
        "1 circuit with MotoGP races from the 2026 season: race dates and how to plan the trip."
    })
  })

  it("claims nothing when the list is empty", () => {
    expect(circuitIndexSeo(circuitIndexView([])).description).toBe(
      "Circuit guides from PitLane Travel."
    )
  })

  it("keeps the series in the title when its listed hubs are empty", () => {
    const hidden = circuitIndexEntries(
      [hub("Indianapolis Motor Speedway", INDYCAR)],
      []
    )
    expect(
      circuitIndexSeo(
        circuitIndexView(ENTRIES, "indycar", [...ENTRIES, ...hidden])
      )
    ).toEqual({
      title: "IndyCar circuits | PitLane Travel",
      description: "Circuit guides from PitLane Travel."
    })
  })
})

describe("pending circuit guides copy", () => {
  it("names the series and points at its race calendar", () => {
    expect(circuitIndexPendingGuidesCopy(INDYCAR)).toEqual({
      message: "IndyCar circuit guides are being written.",
      calendarHref: "/series/indycar",
      calendarLabel: "See the IndyCar race calendar"
    })
  })
})
