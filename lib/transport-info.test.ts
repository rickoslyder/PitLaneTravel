import { describe, expect, it } from "vitest"
import {
  normalizeTransportInfo,
  normalizeTransportList,
  transportModeLabel
} from "./transport-info"

const collect = (value: unknown): string[] => {
  if (typeof value === "string") return [value]
  if (Array.isArray(value)) return value.flatMap(collect)
  if (value && typeof value === "object")
    return Object.values(value as Record<string, unknown>).flatMap(collect)
  return []
}

describe("normalizeTransportInfo", () => {
  it("reads the {options, description} JSON shape", () => {
    const result = normalizeTransportInfo({
      id: "1",
      type: "public",
      name: "public_transport",
      description: JSON.stringify({
        options: ["Tram service", "Special event buses"],
        description: "Extensive public transport options"
      }),
      options: null
    })

    expect(result).not.toBeNull()
    expect(result!.label).toBe("Public transport")
    expect(result!.summary).toBe("Extensive public transport options")
    expect(result!.options).toEqual([
      "Tram service",
      "Special event buses"
    ])
  })

  it("merges and dedupes row.options with JSON options", () => {
    const result = normalizeTransportInfo({
      id: "2",
      type: "shuttle",
      name: "Shuttle bus",
      description: JSON.stringify({
        options: ["Race weekend shuttle"],
        description: ""
      }),
      options: ["Race weekend shuttle", "  ", "Park and ride"]
    })

    expect(result!.options).toEqual(["Race weekend shuttle", "Park and ride"])
  })

  it("returns null for the empty {options, description} shape", () => {
    const result = normalizeTransportInfo({
      id: "3",
      type: "public",
      name: "public",
      description: JSON.stringify({ options: [], description: "" }),
      options: []
    })

    expect(result).toBeNull()
  })

  it("turns a mode -> text JSON map into labeled details", () => {
    const result = normalizeTransportInfo({
      id: "4",
      type: "train",
      name: "train",
      description: JSON.stringify({
        bus: "Special race weekend shuttle services",
        train: "Verviers-Central is the nearest major station"
      }),
      options: null
    })

    expect(result).not.toBeNull()
    expect(result!.summary).toBeNull()
    expect(result!.details).toEqual([
      { label: "Bus", text: "Special race weekend shuttle services" },
      {
        label: "Train",
        text: "Verviers-Central is the nearest major station"
      }
    ])
  })

  it("passes plain text descriptions through as the summary", () => {
    const result = normalizeTransportInfo({
      id: "5",
      type: "parking",
      name: "Trackside parking",
      description: "On-site parking opens at 6am.",
      options: null
    })

    expect(result!.summary).toBe("On-site parking opens at 6am.")
    expect(result!.label).toBe("Trackside parking")
  })

  it("never returns unparseable JSON-looking description text", () => {
    const result = normalizeTransportInfo({
      id: "6",
      type: "public",
      name: "public",
      description: "{ this is not valid json",
      options: ["Bus"]
    })

    expect(result).not.toBeNull()
    expect(result!.summary).toBeNull()
    expect(result!.options).toEqual(["Bus"])
  })

  it("returns null when valid JSON has no usable content", () => {
    expect(
      normalizeTransportInfo({
        id: "7",
        type: "public",
        name: "public",
        description: JSON.stringify({ unrelated: 42 }),
        options: []
      })
    ).toBeNull()
  })

  it("normalizes raw key names to human labels", () => {
    expect(
      normalizeTransportInfo({
        id: "8",
        type: "public_transport",
        name: "public_transport",
        description: "Bus and tram",
        options: null
      })!.label
    ).toBe("Public transport")
  })
})

describe("transportModeLabel", () => {
  it("maps known keys and sentence-cases unknown ones without underscores", () => {
    expect(transportModeLabel("public_transport")).toBe("Public transport")
    expect(transportModeLabel("mrt")).toBe("MRT (metro)")
    expect(transportModeLabel("water_taxi")).toBe("Water taxi")
    expect(transportModeLabel("some_new_mode")).toBe("Some new mode")
    expect(transportModeLabel("unknown-mode")).not.toContain("_")
    expect(transportModeLabel("unknown-mode")).not.toContain("-")
  })
})

describe("normalizeTransportList", () => {
  it("drops rows that normalize to null", () => {
    const rows = normalizeTransportList([
      {
        id: "a",
        type: "bus",
        name: "bus",
        description: "Regional buses every 15 minutes",
        options: null
      },
      {
        id: "b",
        type: "public",
        name: "public",
        description: JSON.stringify({ options: [], description: "" }),
        options: []
      }
    ])

    expect(rows).toHaveLength(1)
    expect(rows[0].id).toBe("a")
  })

  it("never emits raw JSON or raw underscores in any rendered string", () => {
    const rows = normalizeTransportList([
      {
        id: "a",
        type: "public",
        name: "public_transport",
        description: JSON.stringify({
          options: ["Tram service"],
          description: "Extensive public transport options"
        }),
        options: null
      },
      {
        id: "b",
        type: "train",
        name: "train",
        description: JSON.stringify({ bus: "Race weekend shuttles" }),
        options: null
      }
    ])

    for (const row of rows) {
      for (const text of collect(row)) {
        expect(text).not.toContain('{"')
        expect(text).not.toContain('{"options"')
        expect(text).not.toContain("_")
      }
    }
  })
})
