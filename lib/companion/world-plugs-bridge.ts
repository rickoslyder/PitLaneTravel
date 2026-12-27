import type { SelectWorldPlug } from "@/db/schema/world-plugs-schema"
import {
  canonicalCountryName,
  normaliseCountryKey,
  normalizeCountryCode
} from "@/lib/companion/country-normaliser"
import {
  parseFrequency,
  parseVoltage
} from "@/lib/companion/electricity-normaliser"
import { type CompanionError, companionErrors } from "@/lib/companion/errors"
import {
  PLUG_LETTERS,
  type AdapterGuidanceByOrigin,
  type PlugLetter,
  deriveAdapterGuidance
} from "@/lib/companion/plug-guidance"

/**
 * Bridge from `world_plugs` to the companion `country` plug contract.
 *
 * `getPlugsByCountryAction` matches the `name` column exactly, so "USA",
 * "United States", "UAE", "UK" and "Czechia" find nothing. This bridge works
 * on the same rows but resolves the country through ISO-2 codes instead. It
 * reads rows and returns values; it never touches the table or its schema.
 */

/** The columns the bridge needs. Matches a `world_plugs` row or a CSV record. */
export type WorldPlugRow = Pick<
  SelectWorldPlug,
  "countryCode" | "frequency" | "name" | "plugType" | "voltage"
>

export type BridgedCountryPlugs = {
  code: string
  /** Canonical English name, falling back to the `world_plugs` name. */
  name: string
  plugs: {
    plug_types: PlugLetter[]
    voltage: {
      raw: string[]
      nominal_v: number[]
      min_v: number
      max_v: number
    }
    frequency: { raw: string[]; hz: Array<50 | 60> }
  }
  adapter_guidance: AdapterGuidanceByOrigin
}

export type BridgeResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: CompanionError }

/** "Type C" -> "C". Null for anything that is not a plug letter. */
export function plugLetterFromWorldPlug(value: string): PlugLetter | null {
  const match = /^\s*(?:type\s+)?([A-Za-z])\s*$/i.exec(value)
  if (!match) return null
  const letter = match[1].toUpperCase()
  return (PLUG_LETTERS as readonly string[]).includes(letter)
    ? (letter as PlugLetter)
    : null
}

/** Names seen in the rows, mapped to their codes, for the normaliser. */
export function buildWorldPlugNameLookup(
  rows: readonly WorldPlugRow[]
): Map<string, string> {
  const lookup = new Map<string, string>()
  for (const row of rows) {
    const code = row.countryCode.trim().toUpperCase()
    if (/^[A-Z]{2}$/.test(code)) {
      lookup.set(normaliseCountryKey(row.name), code)
    }
  }
  return lookup
}

function distinct(values: readonly string[]): string[] {
  return [...new Set(values)]
}

function bridgeGroup(
  code: string,
  rows: readonly WorldPlugRow[]
): BridgeResult<BridgedCountryPlugs> {
  const plugTypes: PlugLetter[] = []
  for (const row of rows) {
    const letter = plugLetterFromWorldPlug(row.plugType)
    if (!letter) {
      return {
        ok: false,
        error: companionErrors.bridge(
          `world_plugs ${code}`,
          `unrecognised plug type ${JSON.stringify(row.plugType)}`
        )
      }
    }
    if (!plugTypes.includes(letter)) plugTypes.push(letter)
  }
  plugTypes.sort()

  const nominal = new Set<number>()
  const hz = new Set<50 | 60>()
  for (const row of rows) {
    const volts = parseVoltage(row.voltage)
    if (!volts) {
      return {
        ok: false,
        error: companionErrors.bridge(
          `world_plugs ${code}`,
          `unparseable voltage ${JSON.stringify(row.voltage)}`
        )
      }
    }
    volts.nominal_v.forEach(value => nominal.add(value))
    const freq = parseFrequency(row.frequency)
    if (!freq) {
      return {
        ok: false,
        error: companionErrors.bridge(
          `world_plugs ${code}`,
          `unparseable frequency ${JSON.stringify(row.frequency)}`
        )
      }
    }
    freq.hz.forEach(value => hz.add(value as 50 | 60))
  }
  const nominalSorted = [...nominal].sort((a, b) => a - b)
  const hzSorted = [...hz].sort((a, b) => a - b)

  return {
    ok: true,
    value: {
      code,
      name: canonicalCountryName(code) ?? rows[0].name.trim(),
      plugs: {
        plug_types: plugTypes,
        voltage: {
          raw: distinct(rows.map(row => row.voltage)),
          nominal_v: nominalSorted,
          min_v: nominalSorted[0],
          max_v: nominalSorted[nominalSorted.length - 1]
        },
        frequency: {
          raw: distinct(rows.map(row => row.frequency)),
          hz: hzSorted
        }
      },
      adapter_guidance: deriveAdapterGuidance({
        plugTypes,
        nominalVoltages: nominalSorted,
        frequenciesHz: hzSorted
      })
    }
  }
}

/**
 * Resolve any country spelling ("USA", "United States", "UAE", "UK",
 * "Czechia", "gb") against `world_plugs` rows and bridge the match.
 */
export function bridgeCountryPlugs(
  rows: readonly WorldPlugRow[],
  countryInput: string
): BridgeResult<BridgedCountryPlugs> {
  const code = normalizeCountryCode(
    countryInput,
    buildWorldPlugNameLookup(rows)
  )
  if (!code) {
    return { ok: false, error: companionErrors.unresolvedCountry(countryInput) }
  }
  const matching = rows.filter(
    row => row.countryCode.trim().toUpperCase() === code
  )
  if (matching.length === 0) {
    return {
      ok: false,
      error: companionErrors.notFound("world_plugs country", code)
    }
  }
  return bridgeGroup(code, matching)
}

/** Bridge every country in the rows. Fails on the first unreadable row. */
export function bridgeAllCountryPlugs(
  rows: readonly WorldPlugRow[]
): BridgeResult<BridgedCountryPlugs[]> {
  const groups = new Map<string, WorldPlugRow[]>()
  for (const row of rows) {
    const code = row.countryCode.trim().toUpperCase()
    groups.set(code, [...(groups.get(code) ?? []), row])
  }
  const bridged: BridgedCountryPlugs[] = []
  for (const [code, group] of groups) {
    const result = bridgeGroup(code, group)
    if (!result.ok) return result
    bridged.push(result.value)
  }
  return { ok: true, value: bridged }
}
