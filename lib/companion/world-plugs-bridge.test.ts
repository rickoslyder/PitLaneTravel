import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  deriveAdapterGuidance,
  plugFitsSocket
} from "@/lib/companion/plug-guidance"
import {
  bridgeAllCountryPlugs,
  buildWorldPlugNameLookup,
  bridgeCountryPlugs,
  plugLetterFromWorldPlug,
  type WorldPlugRow
} from "@/lib/companion/world-plugs-bridge"
import { parseCsv, parseWorldPlugsCsv } from "@/lib/companion/world-plugs-csv"

const csvText = readFileSync(
  path.join(process.cwd(), "world-plugs.csv"),
  "utf8"
)
const rows = parseWorldPlugsCsv(csvText)

function row(partial: Partial<WorldPlugRow>): WorldPlugRow {
  return {
    countryCode: "XX",
    frequency: "50 Hz",
    name: "Testland",
    plugType: "Type C",
    voltage: "230 V",
    ...partial
  }
}

describe("world-plugs.csv fixture", () => {
  it("parses every row, including quoted names and lists", () => {
    expect(rows).toHaveLength(504)
    const korea = rows.find(r => r.countryCode === "KP")
    expect(korea?.name).toBe("Korea, Democratic People's Republic of")
    expect(korea?.voltage).toBe("220 V, 110 V")
  })

  it("bridges every country in the file with no unreadable row", () => {
    const result = bridgeAllCountryPlugs(rows)
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.value.length).toBe(218)
  })
})

describe("bridgeCountryPlugs: names the exact-match action misses", () => {
  it.each([
    ["USA", "US", ["A", "B"], [120], [60]],
    ["United States", "US", ["A", "B"], [120], [60]],
    ["UAE", "AE", ["C", "D", "G"], [220], [50]],
    ["UK", "GB", ["G"], [230], [50]],
    ["Czechia", "CZ", ["C", "E"], [230], [50]],
    ["Belgium", "BE", ["C", "E"], [230], [50]]
  ])("%s resolves to %s", (input, code, plugs, volts, hz) => {
    const result = bridgeCountryPlugs(rows, input)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value.code).toBe(code)
    expect(result.value.plugs.plug_types).toEqual(plugs)
    expect(result.value.plugs.voltage.nominal_v).toEqual(volts)
    expect(result.value.plugs.frequency.hz).toEqual(hz)
  })

  it("resolves names that only exist in world_plugs", () => {
    const result = bridgeCountryPlugs(rows, "Korea, Republic of")
    expect(result.ok && result.value.code).toBe("KR")
    const macedonia = bridgeCountryPlugs(rows, "Macedonia")
    expect(macedonia.ok && macedonia.value.code).toBe("MK")
  })

  it("keeps the raw strings, spaces and all", () => {
    const uk = bridgeCountryPlugs(rows, "UK")
    expect(uk.ok && uk.value.plugs.voltage.raw).toEqual(["230 V "])
    const us = bridgeCountryPlugs(rows, "USA")
    expect(us.ok && us.value.plugs.voltage.raw).toEqual(["120\u00a0V"])
    expect(us.ok && us.value.plugs.frequency.raw).toEqual(["60\u00a0Hz"])
  })

  it("parses lists and mixed mains", () => {
    const korea = bridgeCountryPlugs(rows, "KP")
    expect(korea.ok && korea.value.plugs.voltage.nominal_v).toEqual([110, 220])
    expect(korea.ok && korea.value.plugs.frequency.hz).toEqual([50, 60])
  })

  it("derives adapter guidance for UK, US and EU travellers", () => {
    const be = bridgeCountryPlugs(rows, "Belgium")
    expect(be.ok && be.value.adapter_guidance).toEqual({
      UK: {
        adapter_needed: true,
        adapter_plug_types: ["C", "E"],
        voltage: "same",
        frequency: "same"
      },
      US: {
        adapter_needed: true,
        adapter_plug_types: ["C", "E"],
        voltage: "check_device_rating",
        frequency: "check_device_rating"
      },
      EU: {
        adapter_needed: false,
        adapter_plug_types: [],
        voltage: "same",
        frequency: "same"
      }
    })
    const us = bridgeCountryPlugs(rows, "United States")
    expect(us.ok && us.value.adapter_guidance.US.adapter_needed).toBe(false)
    const uk = bridgeCountryPlugs(rows, "UK")
    expect(uk.ok && uk.value.adapter_guidance.UK.adapter_needed).toBe(false)
    expect(uk.ok && uk.value.adapter_guidance.EU.adapter_needed).toBe(true)
  })
})

describe("bridgeCountryPlugs: failures are tagged, never empty", () => {
  it("tags an unresolvable name", () => {
    const result = bridgeCountryPlugs(rows, "Narnia")
    expect(!result.ok && result.error._tag).toBe(
      "CompanionUnresolvedCountryError"
    )
  })

  it("tags a known country with no rows", () => {
    const result = bridgeCountryPlugs(
      [row({ countryCode: "FR", name: "France" })],
      "Belgium"
    )
    expect(!result.ok && result.error._tag).toBe("CompanionNotFoundError")
  })

  it("tags unreadable voltage, frequency and plug values", () => {
    const badVoltage = bridgeCountryPlugs(
      [row({ countryCode: "BE", voltage: "varies" })],
      "BE"
    )
    const badFrequency = bridgeCountryPlugs(
      [row({ countryCode: "BE", frequency: "fast" })],
      "BE"
    )
    const badPlug = bridgeCountryPlugs(
      [row({ countryCode: "BE", plugType: "Type 9" })],
      "BE"
    )
    for (const result of [badVoltage, badFrequency, badPlug]) {
      expect(!result.ok && result.error._tag).toBe("CompanionBridgeError")
    }
  })
})

describe("plugLetterFromWorldPlug", () => {
  it("reads the letter from 'Type X'", () => {
    expect(plugLetterFromWorldPlug("Type C")).toBe("C")
    expect(plugLetterFromWorldPlug("type g")).toBe("G")
    expect(plugLetterFromWorldPlug("N")).toBe("N")
    expect(plugLetterFromWorldPlug("Type Z")).toBeNull()
    expect(plugLetterFromWorldPlug("Schuko")).toBeNull()
  })
})

describe("deriveAdapterGuidance", () => {
  it("treats a Type C plug as fitting an E socket (IEC)", () => {
    const guidance = deriveAdapterGuidance({
      plugTypes: ["E"],
      nominalVoltages: [230],
      frequenciesHz: [50]
    })
    expect(guidance.EU.adapter_needed).toBe(false)
  })
})

describe("plugFitsSocket and name lookup", () => {
  it("is strict: same letter, plus the IEC's Type C fits", () => {
    expect(plugFitsSocket("G", "G")).toBe(true)
    expect(plugFitsSocket("C", "F")).toBe(true)
    expect(plugFitsSocket("G", "C")).toBe(false)
    expect(plugFitsSocket("A", "C")).toBe(false)
  })

  it("maps world_plugs names to their codes", () => {
    const lookup = buildWorldPlugNameLookup(rows)
    expect(lookup.get("united states of america")).toBe("US")
    expect(lookup.get("macedonia")).toBe("MK")
  })
})

describe("parseCsv", () => {
  it("handles quotes, doubled quotes and CRLF", () => {
    expect(parseCsv('a,"b,c","d ""e"""\r\n1,2,3\r\n')).toEqual([
      ["a", "b,c", 'd "e"'],
      ["1", "2", "3"]
    ])
  })
})
