import { describe, expect, it } from "vitest"
import { getCompanionDataset } from "@/lib/companion/loader"
import {
  circuitSchema,
  countrySchema,
  packingListSchema,
  plugTypeSchema,
  practicalityNoteSchema,
  raceCompanionSchema
} from "@/lib/companion/schemas"

const dataset = getCompanionDataset()
const country = dataset.countries[0]
const circuit = dataset.circuits[0]
const note = dataset.practicality_notes[0]
const list = dataset.packing_lists[0]
const plug = dataset.plug_types[0]

describe("strict schemas", () => {
  it("accept the reference records", () => {
    expect(countrySchema.safeParse(country).success).toBe(true)
    expect(circuitSchema.safeParse(circuit).success).toBe(true)
    expect(practicalityNoteSchema.safeParse(note).success).toBe(true)
    expect(packingListSchema.safeParse(list).success).toBe(true)
    expect(plugTypeSchema.safeParse(plug).success).toBe(true)
  })

  it("reject unknown keys at every level", () => {
    expect(countrySchema.safeParse({ ...country, extra: 1 }).success).toBe(
      false
    )
    expect(
      countrySchema.safeParse({
        ...country,
        plugs: { ...country.plugs, extra: 1 }
      }).success
    ).toBe(false)
    expect(circuitSchema.safeParse({ ...circuit, extra: 1 }).success).toBe(
      false
    )
    expect(
      circuitSchema.safeParse({
        ...circuit,
        coordinates: { ...circuit.coordinates, alt: 1 }
      }).success
    ).toBe(false)
    expect(plugTypeSchema.safeParse({ ...plug, extra: 1 }).success).toBe(false)
  })
})

describe("country", () => {
  it("requires a 2-letter upper-case code and real IANA zones", () => {
    expect(countrySchema.safeParse({ ...country, code: "be" }).success).toBe(
      false
    )
    expect(countrySchema.safeParse({ ...country, code: "BEL" }).success).toBe(
      false
    )
    expect(
      countrySchema.safeParse({ ...country, time_zones: ["Mars/Olympus"] })
        .success
    ).toBe(false)
    expect(
      countrySchema.safeParse({ ...country, time_zones: [] }).success
    ).toBe(false)
  })

  it("requires a numeric emergency number", () => {
    expect(
      countrySchema.safeParse({
        ...country,
        emergency: { general: "one-one-two" }
      }).success
    ).toBe(false)
  })

  it("rejects voltage bounds that disagree with nominal values", () => {
    const bad = {
      ...country,
      plugs: {
        ...country.plugs,
        voltage: { ...country.plugs.voltage, max_v: 240 }
      }
    }
    expect(countrySchema.safeParse(bad).success).toBe(false)
  })

  it("accepts the optional fields once present", () => {
    const withExtras = {
      ...country,
      languages: ["Dutch", "French", "German"],
      driving_side: "right",
      payment_norms: ["Cards are widely accepted."]
    }
    expect(countrySchema.safeParse(withExtras).success).toBe(true)
    expect(
      countrySchema.safeParse({ ...withExtras, driving_side: "centre" }).success
    ).toBe(false)
  })
})

describe("circuit", () => {
  it("needs twelve months in order with sane values", () => {
    expect(
      circuitSchema.safeParse({
        ...circuit,
        climate: { ...circuit.climate, months: circuit.climate.months.slice(1) }
      }).success
    ).toBe(false)
    const shuffled = [...circuit.climate.months].reverse()
    expect(
      circuitSchema.safeParse({
        ...circuit,
        climate: { ...circuit.climate, months: shuffled }
      }).success
    ).toBe(false)
    const impossible = circuit.climate.months.map((m, i) =>
      i === 0 ? { ...m, mean_min_c: 30 } : m
    )
    expect(
      circuitSchema.safeParse({
        ...circuit,
        climate: { ...circuit.climate, months: impossible }
      }).success
    ).toBe(false)
  })

  it("bounds coordinates", () => {
    expect(
      circuitSchema.safeParse({ ...circuit, coordinates: { lat: 91, lng: 5 } })
        .success
    ).toBe(false)
  })

  it("only lets a bag size limit carry dimensions when one is published", () => {
    const withLimit = {
      ...circuit,
      bag_policy: {
        ...circuit.bag_policy,
        size_limit: {
          status: "limit",
          max_length_cm: 40,
          max_width_cm: 30,
          max_height_cm: 20
        }
      }
    }
    expect(circuitSchema.safeParse(withLimit).success).toBe(true)
    const incomplete = {
      ...circuit,
      bag_policy: {
        ...circuit.bag_policy,
        size_limit: { status: "limit", max_length_cm: 40 }
      }
    }
    expect(circuitSchema.safeParse(incomplete).success).toBe(false)
  })
})

describe("practicality note, packing list and race overlay", () => {
  it("scopes notes and rejects an expiry before verification", () => {
    expect(
      practicalityNoteSchema.safeParse({ ...note, scope: { type: "galaxy" } })
        .success
    ).toBe(false)
    expect(
      practicalityNoteSchema.safeParse({ ...note, expires_on: "2020-01-01" })
        .success
    ).toBe(false)
    expect(
      practicalityNoteSchema.safeParse({ ...note, kind: "gossip" }).success
    ).toBe(false)
  })

  it("requires packing items with a reason", () => {
    expect(packingListSchema.safeParse({ ...list, items: [] }).success).toBe(
      false
    )
    expect(
      packingListSchema.safeParse({
        ...list,
        items: [{ category: "clothing", name: "Hat", reason: "" }]
      }).success
    ).toBe(false)
    expect(
      packingListSchema.safeParse({ ...list, review_status: "published" })
        .success
    ).toBe(false)
  })

  it("accepts a race overlay and still demands provenance", () => {
    const overlay = {
      race_slug: "belgian-grand-prix-2027-f1-2027",
      circuit_slug: "circuit-de-spa-francorchamps",
      country_code: "BE",
      practicality_note_ids: ["belgium-112-app"],
      sources: note.sources,
      verified_at: "2026-12-24",
      review_by: "2027-05-01"
    }
    expect(raceCompanionSchema.safeParse(overlay).success).toBe(true)
    expect(
      raceCompanionSchema.safeParse({ ...overlay, sources: [] }).success
    ).toBe(false)
  })
})
