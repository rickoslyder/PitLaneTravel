import { existsSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { rawCompanionDataset } from "@/data/companion"
import * as companionSources from "@/data/companion/sources"
import {
  getCompanionCircuit,
  getCompanionCountry,
  getCompanionDataset,
  parseCompanionDataset,
  tryCompanion
} from "@/lib/companion/loader"
import { CompanionFailure } from "@/lib/companion/errors"
import { isRealIsoDate } from "@/lib/companion/dates"
import type { CompanionDataset } from "@/lib/companion/schemas"
import { listCompanionRecords } from "@/lib/companion/stale-report"

function clone(): CompanionDataset {
  return structuredClone(rawCompanionDataset)
}

function failureOf(dataset: unknown): CompanionFailure {
  try {
    parseCompanionDataset(dataset)
  } catch (error) {
    if (error instanceof CompanionFailure) return error
    throw error
  }
  throw new Error("expected the dataset to be rejected")
}

describe("companion data files (the CI gate)", () => {
  const dataset = getCompanionDataset()

  it("validates against the strict schemas", () => {
    expect(() => parseCompanionDataset(rawCompanionDataset)).not.toThrow()
  })

  it("gives every factual record sources, verified_at and review_by", () => {
    const factual = [
      ...dataset.countries,
      ...dataset.country_plugs,
      ...dataset.plug_types,
      ...dataset.circuits,
      ...dataset.practicality_notes,
      ...dataset.packing_lists,
      ...dataset.race_companions,
      ...dataset.circuit_climates,
      ...dataset.circuit_notes,
      ...dataset.race_calendar,
      ...dataset.universal_packing_lists
    ]
    expect(factual.length).toBeGreaterThan(0)
    for (const record of factual) {
      expect(record.sources.length).toBeGreaterThan(0)
      for (const source of record.sources) {
        expect(source.url.startsWith("https://")).toBe(true)
        expect(source.publisher).not.toBe("")
        expect(source.licence).not.toBe("")
      }
      expect(isRealIsoDate(record.verified_at)).toBe(true)
      expect(isRealIsoDate(record.review_by)).toBe(true)
      expect(record.review_by >= record.verified_at).toBe(true)
    }
    const bagPolicies = dataset.circuit_notes.filter(n => n.bag_policy).length
    expect(listCompanionRecords(dataset)).toHaveLength(
      factual.length + bagPolicies
    )
  })

  it("keeps public copy free of internal references", () => {
    const text = JSON.stringify(dataset)
    expect(text).not.toMatch(/\/workspace|audit|\bbot\b|\bagent\b/i)
  })
})

describe("reference country and circuit", () => {
  it("loads Belgium by code and by name", () => {
    for (const input of ["BE", "be", "Belgium", "België"]) {
      expect(getCompanionCountry(input).code).toBe("BE")
    }
    const belgium = getCompanionCountry("BE")
    expect(belgium.plugs.plug_types).toEqual(["C", "E"])
    expect(belgium.emergency.general).toBe("112")
    expect(belgium.adapter_guidance.UK.adapter_needed).toBe(true)
    expect(belgium.adapter_guidance.EU.adapter_needed).toBe(false)
  })

  it("loads Spa-Francorchamps and links to a real circuit hub", () => {
    const spa = getCompanionCircuit("circuit-de-spa-francorchamps")
    expect(spa.country_code).toBe("BE")
    expect(spa.climate.months).toHaveLength(12)
    expect(spa.bag_policy.size_limit.status).toBe("none_published")
    expect(
      existsSync(
        path.join(process.cwd(), "content", "circuit-hubs", `${spa.slug}.json`)
      )
    ).toBe(true)
    expect(getCompanionCountry(spa.country_code).code).toBe("BE")
  })

  it("matches the Belgium rows in world-plugs.csv", async () => {
    const { readFileSync } = await import("node:fs")
    const { parseWorldPlugsCsv } = await import(
      "@/lib/companion/world-plugs-csv"
    )
    const { bridgeCountryPlugs } = await import(
      "@/lib/companion/world-plugs-bridge"
    )
    const rows = parseWorldPlugsCsv(
      readFileSync(path.join(process.cwd(), "world-plugs.csv"), "utf8")
    )
    const bridged = bridgeCountryPlugs(rows, "Belgium")
    expect(bridged.ok).toBe(true)
    if (!bridged.ok) return
    const belgium = getCompanionCountry("BE")
    expect(belgium.plugs).toEqual(bridged.value.plugs)
    expect(belgium.adapter_guidance).toEqual(bridged.value.adapter_guidance)
  })

  it("fails loudly with tagged errors for unknown input", () => {
    expect(() => getCompanionCountry("Narnia")).toThrow(CompanionFailure)
    expect(tryCompanion(() => getCompanionCountry("Narnia"))).toMatchObject({
      ok: false,
      error: { _tag: "CompanionUnresolvedCountryError" }
    })
    expect(
      tryCompanion(() => getCompanionCountry("New Zealand"))
    ).toMatchObject({
      ok: false,
      error: { _tag: "CompanionNotFoundError" }
    })
    expect(tryCompanion(() => getCompanionCircuit("nowhere"))).toMatchObject({
      ok: false,
      error: { _tag: "CompanionNotFoundError" }
    })
  })
})

describe("reader-facing source copy", () => {
  it("names no internal table or column", () => {
    for (const source of Object.values(companionSources)) {
      expect(`${source.publisher} ${source.licence}`).not.toMatch(
        /world_plugs|\btable\b/i
      )
    }
  })
})

describe("the guard rejects bad records", () => {
  it("rejects a country with no sources", () => {
    const data = clone()
    data.countries[0].sources = []
    expect(failureOf(data).companion._tag).toBe("CompanionValidationError")
  })

  it("rejects a record with a missing source field", () => {
    const data = clone()
    // @ts-expect-error deliberately dropping a required field
    delete data.circuits[0].sources
    expect(failureOf(data).companion.detail).toContain("circuits.0.sources")
  })

  it("rejects a non-https or malformed source url", () => {
    const data = clone()
    data.circuits[0].sources[0].url = "http://insecure.example.org"
    expect(failureOf(data).companion.detail).toContain(
      "circuits.0.sources.0.url"
    )
    const data2 = clone()
    data2.circuits[0].sources[0].url = "not-a-url"
    expect(failureOf(data2).companion._tag).toBe("CompanionValidationError")
  })

  it("rejects malformed and impossible dates", () => {
    for (const bad of [
      "2026-02-30",
      "24/12/2026",
      "2026-12-24T10:00:00Z",
      ""
    ]) {
      const data = clone()
      data.practicality_notes[0].verified_at = bad
      expect(failureOf(data).companion.detail).toContain(
        "practicality_notes.0.verified_at"
      )
    }
    const data = clone()
    data.packing_lists[0].review_by = "2027-13-01"
    expect(failureOf(data).companion.detail).toContain(
      "packing_lists.0.review_by"
    )
  })

  it("rejects review_by earlier than verified_at", () => {
    const data = clone()
    data.plug_types[0].verified_at = "2026-12-24"
    data.plug_types[0].review_by = "2026-12-23"
    expect(failureOf(data).companion.detail).toContain("review_by")
  })

  it("rejects unknown keys on any record", () => {
    const data = clone()
    // @ts-expect-error deliberately adding an unknown key
    data.countries[0].population = 11
    expect(failureOf(data).companion._tag).toBe("CompanionValidationError")
  })

  it("rejects adapter guidance that disagrees with the plugs", () => {
    const data = clone()
    data.countries[0].adapter_guidance.UK.adapter_needed = false
    expect(failureOf(data).companion.detail).toContain("adapter_guidance")
  })

  it("rejects a circuit with a country that has no record", () => {
    const data = clone()
    data.circuits[0].country_code = "NZ"
    expect(failureOf(data).companion.detail).toContain("no record")
  })

  it("rejects duplicates and dangling links", () => {
    const dup = clone()
    dup.practicality_notes.push(structuredClone(dup.practicality_notes[0]))
    expect(failureOf(dup).companion.detail).toContain(
      "duplicate practicality note"
    )
    const dangling = clone()
    dangling.packing_lists[0].scope = {
      type: "circuit_month",
      circuit_slug: "no-such-circuit",
      month: 7
    }
    expect(failureOf(dangling).companion.detail).toContain("unknown circuit")
  })

  it("rejects a country name that the normaliser does not know", () => {
    const data = clone()
    data.countries[0].aliases = ["Belgica-Prime"]
    expect(failureOf(data).companion.detail).toContain("unknown name")
  })

  it("keeps the failure message safe to log and the human message safe to show", () => {
    const data = clone()
    data.countries[0].sources = []
    const { companion } = failureOf(data)
    expect(companion.humanMessage).not.toContain("sources")
  })
})
