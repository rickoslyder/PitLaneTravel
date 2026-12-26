import { existsSync, readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { getPlugsByCountryAction } from "@/actions/db/world-plugs-actions"
import { normalisedCountryPlugs } from "@/data/companion/country-plugs"
import {
  CIRCUIT_HUB_COUNTRY_CODES,
  RACE_HOSTING_COUNTRY_CODES
} from "@/data/companion/circuit-countries"
import { plugCurations } from "@/data/companion/country-plug-curation"
import { plugCrossChecks } from "@/data/companion/country-plug-cross-checks"
import { normalizeCountryCode } from "@/lib/companion/country-normaliser"
import {
  buildNormalisedCountryPlugs,
  renderCountryPlugsModule
} from "@/lib/companion/country-plugs-build"
import {
  parseFrequency,
  parseVoltage
} from "@/lib/companion/electricity-normaliser"
import { CompanionFailure } from "@/lib/companion/errors"
import { rawCompanionDataset } from "@/data/companion"
import {
  getCompanionDataset,
  parseCompanionDataset
} from "@/lib/companion/loader"
import {
  getPlugDiagramPaths,
  parsePlugLetter
} from "@/lib/companion/plug-diagrams"
import {
  ADAPTER_ORIGINS,
  PLUG_LETTERS,
  deriveAdapterGuidance
} from "@/lib/companion/plug-guidance"
import {
  getCountryPlugs,
  getPlugType,
  getRacePlugPracticalities
} from "@/lib/companion/plugs"
import { bridgeAllCountryPlugs } from "@/lib/companion/world-plugs-bridge"
import { parseWorldPlugsCsv } from "@/lib/companion/world-plugs-csv"

const root = process.cwd()
const csvText = readFileSync(path.join(root, "world-plugs.csv"), "utf8")
const rows = parseWorldPlugsCsv(csvText)

/** Every `country` value in the repo's seed calendars, as spelled there. */
function seedCountryNames(): Set<string> {
  const names = new Set<string>()
  const visit = (value: unknown) => {
    if (Array.isArray(value)) value.forEach(visit)
    else if (value && typeof value === "object") {
      for (const [key, inner] of Object.entries(value)) {
        if (key === "country" && typeof inner === "string") names.add(inner)
        else visit(inner)
      }
    }
  }
  const dir = path.join(root, "data", "seeds")
  for (const file of readdirSync(dir)) {
    if (file.endsWith(".json")) {
      visit(JSON.parse(readFileSync(path.join(dir, file), "utf8")))
    }
  }
  return names
}

function circuitHubSlugs(): string[] {
  return readdirSync(path.join(root, "content", "circuit-hubs"))
    .filter(file => file.endsWith(".json"))
    .map(file => file.replace(/\.json$/, ""))
    .sort()
}

describe("canonical world-plugs.csv", () => {
  it("keeps exactly one copy in the repo", () => {
    expect(existsSync(path.join(root, "world-plugs.csv"))).toBe(true)
    expect(existsSync(path.join(root, "data", "world-plugs.csv"))).toBe(false)
  })

  it("has 504 rows across 218 countries", () => {
    expect(rows).toHaveLength(504)
    expect(new Set(rows.map(row => row.countryCode)).size).toBe(218)
  })
})

describe("normalised plug dataset", () => {
  it("parses every voltage and frequency string", () => {
    const voltageFailures = rows.filter(row => !parseVoltage(row.voltage))
    const frequencyFailures = rows.filter(row => !parseFrequency(row.frequency))
    expect(voltageFailures).toEqual([])
    expect(frequencyFailures).toEqual([])
  })

  it("covers all 218 countries with usable voltage and frequency", () => {
    expect(normalisedCountryPlugs).toHaveLength(218)
    for (const entry of normalisedCountryPlugs) {
      expect(entry.voltage.nominal_v.length).toBeGreaterThan(0)
      expect(entry.frequency.hz.length).toBeGreaterThan(0)
      for (const text of [...entry.voltage.raw, ...entry.frequency.raw]) {
        expect(text).toBe(text.trim())
        expect(text).not.toMatch(/\u00a0/)
      }
    }
  })

  it("is exactly what the generator writes from the CSV", () => {
    const generated = renderCountryPlugsModule(
      buildNormalisedCountryPlugs(rows)
    )
    const stored = readFileSync(
      path.join(root, "data", "companion", "country-plugs.ts"),
      "utf8"
    )
    expect(stored).toBe(generated)
  })

  it("matches the bridge for every country, apart from named curations", () => {
    const bridged = bridgeAllCountryPlugs(rows)
    expect(bridged.ok).toBe(true)
    if (!bridged.ok) return
    const records = new Map(
      getCompanionDataset().country_plugs.map(record => [record.code, record])
    )
    expect(records.size).toBe(218)
    for (const country of bridged.value) {
      const record = records.get(country.code)
      expect(record, country.code).toBeDefined()
      const additions =
        plugCurations.find(item => item.code === country.code)
          ?.add_plug_types ?? []
      expect(record!.plug_types).toEqual(
        [...new Set([...country.plugs.plug_types, ...additions])].sort()
      )
      expect(record!.voltage.nominal_v).toEqual(country.plugs.voltage.nominal_v)
      expect(record!.frequency.hz).toEqual(country.plugs.frequency.hz)
    }
  })

  it("only adds plug letters that the mirror lacks, each with a source", () => {
    const bridged = bridgeAllCountryPlugs(rows)
    if (!bridged.ok) throw new Error("bridge failed")
    for (const curation of plugCurations) {
      const mirror = bridged.value.find(item => item.code === curation.code)
      expect(mirror).toBeDefined()
      for (const letter of curation.add_plug_types) {
        expect(mirror!.plugs.plug_types).not.toContain(letter)
      }
      expect(curation.sources.length).toBeGreaterThan(0)
    }
  })
})

describe("plug types A to O", () => {
  const dataset = getCompanionDataset()

  it("has one sourced record per letter", () => {
    expect(dataset.plug_types.map(type => type.letter).sort()).toEqual([
      ...PLUG_LETTERS
    ])
    expect(PLUG_LETTERS).toHaveLength(15)
    for (const type of dataset.plug_types) {
      expect(type.sources.length).toBeGreaterThan(0)
      expect(type.verified_at).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(type.review_by >= type.verified_at).toBe(true)
    }
  })

  it("adds Type O for Thailand from the Thai standards institute", () => {
    const thailand = getCountryPlugs("TH")
    expect(thailand.plug_types.map(plug => plug.letter)).toContain("O")
    expect(thailand.verification.curated_additions).toEqual(["O"])
    const hosts = thailand.sources.map(source => new URL(source.url).hostname)
    expect(hosts).toContain("appdb.tisi.go.th")
    const typeO = getPlugType("O")
    expect(typeO.common_origins.country_codes).toEqual(["TH"])
    expect(typeO.sources.map(source => source.url).join(" ")).toContain(
      "tisi.go.th"
    )
    expect(typeO.diagrams.socket).toBe("/images/plugs/type-o-socket.svg")
  })

  it("never points a type at a plug letter that has no record", () => {
    const letters = new Set(dataset.plug_types.map(type => type.letter))
    for (const record of dataset.country_plugs) {
      for (const letter of record.plug_types)
        expect(letters.has(letter)).toBe(true)
    }
  })
})

describe("diagram asset contract", () => {
  it("resolves the socket and pair file for every letter", () => {
    for (const letter of PLUG_LETTERS) {
      const lower = letter.toLowerCase()
      expect(getPlugDiagramPaths(letter)).toEqual({
        socket: `/images/plugs/type-${lower}-socket.svg`,
        pair: `/images/plugs/type-${lower}-pair.svg`
      })
    }
  })

  it("accepts c, C and Type C, and rejects anything else", () => {
    for (const input of ["c", "C", " Type C ", "type c"]) {
      expect(parsePlugLetter(input)).toBe("C")
    }
    for (const input of ["Z", "CC", "", "Type", "1"]) {
      expect(parsePlugLetter(input)).toBeNull()
    }
    expect(getPlugType("type g").letter).toBe("G")
    expect(() => getPlugType("Z")).toThrow(CompanionFailure)
  })

  it("never serves a third-party plug image anywhere in the companion data", () => {
    const everything = JSON.stringify([
      getCompanionDataset(),
      ...rows.map(() => null),
      getRacePlugPracticalities("USA")
    ])
    expect(everything).not.toMatch(/worldstandards/i)
    for (const entry of getCompanionDataset().country_plugs) {
      const view = getCountryPlugs(entry.code)
      for (const plug of view.plug_types) {
        expect(plug.diagrams.socket.startsWith("/images/plugs/")).toBe(true)
        expect(plug.diagrams.pair.startsWith("/images/plugs/")).toBe(true)
      }
    }
  })

  it("ships the diagram files for any letter Studio has dropped in", () => {
    const directory = path.join(root, "public", "images", "plugs")
    if (!existsSync(directory)) return
    for (const file of readdirSync(directory)) {
      expect(file).toMatch(/^type-[a-o]-(socket|pair)\.svg$/)
    }
  })
})

describe("country resolution", () => {
  it.each([
    ["USA", "US"],
    ["United States", "US"],
    ["UAE", "AE"],
    ["United Arab Emirates", "AE"],
    ["UK", "GB"],
    ["United Kingdom", "GB"],
    ["Czechia", "CZ"],
    ["gb", "GB"]
  ])("resolves %s to %s", (input, code) => {
    expect(getCountryPlugs(input).code).toBe(code)
    expect(getRacePlugPracticalities(input).code).toBe(code)
  })

  it("fails with a tagged error for an unknown country", () => {
    expect(() => getCountryPlugs("Narnia")).toThrow(CompanionFailure)
  })

  it("gives sensible UK, US and EU guidance for known cases", () => {
    const us = getRacePlugPracticalities("USA")
    expect(us.by_origin.US.adapter_needed).toBe(false)
    expect(us.by_origin.UK.adapter_needed).toBe(true)
    expect(us.by_origin.UK.adapter_plug_types).toEqual(["A", "B"])
    expect(us.by_origin.UK.voltage).toBe("check_device_rating")
    const uk = getRacePlugPracticalities("United Kingdom")
    expect(uk.by_origin.UK.adapter_needed).toBe(false)
    expect(uk.by_origin.EU.headline).toMatch(/adapter for Type G/)
  })

  it("flags origins where the independent reading would change the advice", () => {
    const singapore = getRacePlugPracticalities("Singapore")
    expect(singapore.verification.adapter_guidance_disputed_origins).toContain(
      "EU"
    )
    expect(singapore.by_origin.EU.disputed).toBe(true)
    expect(singapore.by_origin.EU.headline).toMatch(/confirm before you travel/)
    expect(
      getRacePlugPracticalities("Belgium").verification
        .adapter_guidance_disputed_origins
    ).toEqual([])
  })
})

describe("race and circuit coverage", () => {
  const names = [...seedCountryNames()].sort()

  it("reads country names from every seed calendar", () => {
    expect(names.length).toBeGreaterThan(25)
    for (const spelling of ["USA", "UAE", "UK", "Czechia"]) {
      expect(names).toContain(spelling)
    }
  })

  it("keeps the circuit map and the hub files in step", () => {
    expect(Object.keys(CIRCUIT_HUB_COUNTRY_CODES).sort()).toEqual(
      circuitHubSlugs()
    )
    expect(circuitHubSlugs()).toHaveLength(72)
  })

  it("lists exactly the countries the seeds and circuit hubs reference", () => {
    const fromSeeds = names.map(name => {
      const code = normalizeCountryCode(name)
      expect(code, `seed country ${name}`).not.toBeNull()
      return code!
    })
    const derived = [
      ...new Set([...fromSeeds, ...Object.values(CIRCUIT_HUB_COUNTRY_CODES)])
    ].sort()
    expect([...RACE_HOSTING_COUNTRY_CODES]).toEqual(derived)
  })

  it("resolves 100% of race countries to plugs and UK, US and EU guidance", () => {
    for (const name of names) {
      const practicalities = getRacePlugPracticalities(name)
      expectCompletePlugAnswer(practicalities, name)
    }
  })

  it("resolves 100% of circuit countries to plugs and UK, US and EU guidance", () => {
    for (const [slug, code] of Object.entries(CIRCUIT_HUB_COUNTRY_CODES)) {
      expectCompletePlugAnswer(getRacePlugPracticalities(code), slug)
    }
  })

  it("serves every race country through the page action", async () => {
    for (const name of names) {
      const result = await getPlugsByCountryAction(name)
      expect(result.isSuccess, name).toBe(true)
      if (!result.isSuccess) continue
      expect(result.data.length).toBeGreaterThan(0)
      for (const plug of result.data) {
        expect(plug.plugType).toMatch(/^Type [A-O]$/)
        expect(plug.imageUrl).toMatch(
          /^\/images\/plugs\/type-[a-o]-socket\.svg$/
        )
        expect(plug.pairImageUrl).toMatch(
          /^\/images\/plugs\/type-[a-o]-pair\.svg$/
        )
      }
    }
    expect((await getPlugsByCountryAction("Narnia")).isSuccess).toBe(false)
  })

  it("verifies every race-hosting country against an independent source", () => {
    expect(plugCrossChecks.map(check => check.code).sort()).toEqual([
      ...RACE_HOSTING_COUNTRY_CODES
    ])
    for (const code of RACE_HOSTING_COUNTRY_CODES) {
      const view = getCountryPlugs(code)
      expect(view.verification.basis, code).toBe("cross_checked")
      expect(view.verification.cross_check, code).not.toBeNull()
      const publishers = new Set(view.sources.map(source => source.publisher))
      expect(publishers.size, code).toBeGreaterThanOrEqual(2)
      expect(view.verified_at).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(view.review_by >= view.verified_at).toBe(true)
    }
  })
})

function expectCompletePlugAnswer(
  practicalities: ReturnType<typeof getRacePlugPracticalities>,
  label: string
) {
  expect(practicalities.plug_types.length, label).toBeGreaterThan(0)
  expect(practicalities.voltage_text, label).not.toBe("")
  expect(practicalities.frequency_text, label).not.toBe("")
  for (const origin of ADAPTER_ORIGINS) {
    const entry = practicalities.by_origin[origin]
    expect(entry, `${label} ${origin}`).toBeDefined()
    expect(entry.headline.length, `${label} ${origin}`).toBeGreaterThan(10)
    expect(entry.adapter_needed ? entry.adapter_plug_types.length : 0).toBe(
      entry.adapter_needed ? practicalities.plug_types.length : 0
    )
  }
  expect(practicalities.adapter_guidance).toEqual(
    deriveAdapterGuidance({
      plugTypes: practicalities.plug_types.map(plug => plug.letter),
      nominalVoltages: practicalities.voltage.nominal_v,
      frequenciesHz: practicalities.frequency.hz
    })
  )
}

describe("the guard rejects bad plug records", () => {
  function rejected(
    mutate: (data: typeof rawCompanionDataset) => void
  ): string {
    const data = structuredClone(rawCompanionDataset)
    mutate(data)
    try {
      parseCompanionDataset(data)
    } catch (error) {
      if (error instanceof CompanionFailure) return error.companion.detail
      throw error
    }
    throw new Error("expected the dataset to be rejected")
  }
  const index = (code: string) =>
    rawCompanionDataset.country_plugs.findIndex(item => item.code === code)

  it("rejects a plug record with no sources", () => {
    expect(
      rejected(data => {
        data.country_plugs[0].sources = []
      })
    ).toContain("country_plugs.0.sources")
  })

  it("rejects a cross-check that disagrees without a note", () => {
    expect(
      rejected(data => {
        delete data.country_plugs[index("AZ")].cross_check!.note
      })
    ).toContain("note is required")
  })

  it("rejects a note on a cross-check that agrees", () => {
    expect(
      rejected(data => {
        data.country_plugs[index("BE")].cross_check!.note = "No difference."
      })
    ).toContain("note must be absent")
  })

  it("rejects cross_checked without a cross_check, and the reverse", () => {
    expect(
      rejected(data => {
        delete data.country_plugs[index("BE")].cross_check
      })
    ).toContain("cross_check is required")
    expect(
      rejected(data => {
        data.country_plugs[0].basis = "cross_checked"
      })
    ).toContain("cross_check is required")
  })

  it("rejects a Belgium record that differs from its plug record", () => {
    expect(
      rejected(data => {
        data.country_plugs[index("BE")].plug_types = ["C", "E", "G"]
        data.country_plugs[index("BE")].cross_check!.note = "x"
      })
    ).toContain("country BE plugs differ")
  })

  it("rejects a plug letter with no plug type record", () => {
    expect(
      rejected(data => {
        data.plug_types = data.plug_types.filter(type => type.letter !== "O")
      })
    ).toContain("uses Type O")
  })
})
