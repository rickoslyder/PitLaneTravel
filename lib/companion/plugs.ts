import { CompanionFailure, companionErrors } from "@/lib/companion/errors"
import { getCompanionDataset } from "@/lib/companion/loader"
import { normalizeCountryCode } from "@/lib/companion/country-normaliser"
import {
  getPlugDiagramPaths,
  parsePlugLetter,
  type PlugDiagramPaths
} from "@/lib/companion/plug-diagrams"
import {
  ADAPTER_ORIGINS,
  deriveAdapterGuidance,
  type AdapterGuidance,
  type AdapterGuidanceByOrigin,
  type AdapterOrigin,
  type PlugLetter
} from "@/lib/companion/plug-guidance"
import type { Source } from "@/lib/companion/provenance"
import type { CountryPlugs, PlugType } from "@/lib/companion/schemas"

/**
 * Public plug read API. The race page, the JSON twin, the API and the MCP
 * tools all read plugs through these three functions, and diagram paths come
 * only from `plug-diagrams.ts`.
 */

export type PlugTypeView = PlugType & { diagrams: PlugDiagramPaths }

export type CountryPlugsView = {
  code: string
  name: string
  plug_types: Array<{
    letter: PlugLetter
    diagrams: PlugDiagramPaths
    /** The reference note for this type, or null when it has none. */
    note: string | null
  }>
  voltage: CountryPlugs["voltage"]
  frequency: CountryPlugs["frequency"]
  adapter_guidance: AdapterGuidanceByOrigin
  verification: {
    basis: CountryPlugs["basis"]
    /** The independent reading, or null when the record has none yet. */
    cross_check: CountryPlugs["cross_check"] | null
    /**
     * Origins whose adapter advice would change if the independent reading of
     * the local sockets were right instead. Show these with a "confirm before
     * you travel" prompt.
     */
    adapter_guidance_disputed_origins: AdapterOrigin[]
    curated_additions: PlugLetter[]
  }
  sources: Source[]
  verified_at: string
  review_by: string
}

export type OriginPracticality = AdapterGuidance & {
  /** One sentence a traveller can act on. */
  headline: string
  /** True when the independent reading disagrees on whether an adapter is needed. */
  disputed: boolean
}

export type RacePlugPracticalities = CountryPlugsView & {
  voltage_text: string
  frequency_text: string
  by_origin: Record<AdapterOrigin, OriginPracticality>
}

const ORIGIN_LABEL: Record<AdapterOrigin, string> = {
  UK: "From the UK",
  US: "From the US",
  EU: "From the EU"
}

function describeSockets(letters: readonly PlugLetter[]): string {
  const list =
    letters.length > 1
      ? `${letters.slice(0, -1).join(", ")} and ${letters[letters.length - 1]}`
      : letters[0]
  return `Type ${list}`
}

function headline(
  origin: AdapterOrigin,
  guidance: AdapterGuidance,
  disputed: boolean
): string {
  const plug = guidance.adapter_needed
    ? `bring an adapter for ${describeSockets(guidance.adapter_plug_types)} sockets.`
    : "your plugs fit the sockets."
  const rating: string[] = []
  if (guidance.voltage === "check_device_rating") rating.push("voltage")
  if (guidance.frequency === "check_device_rating") rating.push("frequency")
  const power =
    rating.length > 0
      ? ` Check that your devices are rated for the local ${rating.join(" and ")}.`
      : ""
  const dispute = disputed
    ? " Sources disagree on the local sockets, so confirm before you travel."
    : ""
  return `${ORIGIN_LABEL[origin]}: ${plug}${power}${dispute}`
}

function disputedOrigins(record: CountryPlugs): AdapterOrigin[] {
  const check = record.cross_check
  if (!check) return []
  const own = deriveAdapterGuidance({
    plugTypes: record.plug_types,
    nominalVoltages: record.voltage.nominal_v,
    frequenciesHz: record.frequency.hz
  })
  const independent = deriveAdapterGuidance({
    plugTypes: check.plug_types,
    nominalVoltages: record.voltage.nominal_v,
    frequenciesHz: check.frequency_hz
  })
  return ADAPTER_ORIGINS.filter(
    origin => own[origin].adapter_needed !== independent[origin].adapter_needed
  )
}

function resolveRecord(codeOrName: string): CountryPlugs {
  const code = normalizeCountryCode(codeOrName)
  if (!code) {
    throw new CompanionFailure(companionErrors.unresolvedCountry(codeOrName))
  }
  const record = getCompanionDataset().country_plugs.find(c => c.code === code)
  if (!record) {
    throw new CompanionFailure(companionErrors.notFound("country plugs", code))
  }
  return record
}

/**
 * Plugs, voltage, frequency and UK, US and EU adapter guidance for a country,
 * given its ISO-2 code or any known spelling ("USA", "UAE", "UK", "Czechia").
 * Throws a tagged `CompanionFailure` when the country cannot be resolved.
 */
export function getCountryPlugs(countryCodeOrName: string): CountryPlugsView {
  const record = resolveRecord(countryCodeOrName)
  const types = new Map(
    getCompanionDataset().plug_types.map(t => [t.letter, t])
  )
  return {
    code: record.code,
    name: record.name,
    plug_types: record.plug_types.map(letter => ({
      letter,
      diagrams: getPlugDiagramPaths(letter),
      note: types.get(letter)?.common_origins.note ?? null
    })),
    voltage: record.voltage,
    frequency: record.frequency,
    adapter_guidance: deriveAdapterGuidance({
      plugTypes: record.plug_types,
      nominalVoltages: record.voltage.nominal_v,
      frequenciesHz: record.frequency.hz
    }),
    verification: {
      basis: record.basis,
      cross_check: record.cross_check ?? null,
      adapter_guidance_disputed_origins: disputedOrigins(record),
      curated_additions: record.curated_additions ?? []
    },
    sources: record.sources,
    verified_at: record.verified_at,
    review_by: record.review_by
  }
}

/** One plug type by letter ("C", "c" or "Type C"), with its diagram paths. */
export function getPlugType(letter: string): PlugTypeView {
  const parsed = parsePlugLetter(letter)
  if (!parsed) {
    throw new CompanionFailure(companionErrors.notFound("plug type", letter))
  }
  const record = getCompanionDataset().plug_types.find(t => t.letter === parsed)
  if (!record) {
    throw new CompanionFailure(companionErrors.notFound("plug type", parsed))
  }
  return { ...record, diagrams: getPlugDiagramPaths(parsed) }
}

/**
 * Everything a race page needs about plugs for the race's country: the sockets
 * with diagrams, the local voltage and frequency as text, and a per-origin
 * sentence for UK, US and EU travellers. Pass `race.country` as stored.
 */
export function getRacePlugPracticalities(
  countryName: string
): RacePlugPracticalities {
  const view = getCountryPlugs(countryName)
  const disputed = new Set(view.verification.adapter_guidance_disputed_origins)
  const by_origin = {} as Record<AdapterOrigin, OriginPracticality>
  for (const origin of ADAPTER_ORIGINS) {
    const guidance = view.adapter_guidance[origin]
    by_origin[origin] = {
      ...guidance,
      disputed: disputed.has(origin),
      headline: headline(origin, guidance, disputed.has(origin))
    }
  }
  return {
    ...view,
    voltage_text: view.voltage.raw.join(" or "),
    frequency_text: view.frequency.raw.join(" or "),
    by_origin
  }
}
