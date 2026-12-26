import { normalisedCountryPlugs } from "@/data/companion/country-plugs"
import { plugCrossChecks } from "@/data/companion/country-plug-cross-checks"
import { plugCurations } from "@/data/companion/country-plug-curation"
import {
  US_ITA_ELECTRIC_CURRENT_ABROAD,
  WORLD_PLUGS_REFERENCE
} from "@/data/companion/sources"
import type { CountryPlugs } from "@/lib/companion/schemas"

const VERIFIED_AT = "2026-12-24"
/** Countries read only from the mirror come due again sooner. */
const MIRROR_REVIEW_BY = "2027-03-24"
const CROSS_CHECKED_REVIEW_BY = "2027-12-24"
/** Edition of the Electric Current Abroad tables used for the cross-check. */
const CROSS_CHECK_EDITION_YEAR = 2002

const curationByCode = new Map(plugCurations.map(item => [item.code, item]))
const crossCheckByCode = new Map(plugCrossChecks.map(item => [item.code, item]))

/**
 * One record per country in `world-plugs.csv`, with curated additions applied
 * and, for race-hosting countries, the independent cross-check attached.
 */
export const countryPlugRecords: CountryPlugs[] = normalisedCountryPlugs.map(
  entry => {
    const curation = curationByCode.get(entry.code)
    const crossCheck = crossCheckByCode.get(entry.code)
    const plugTypes = [
      ...new Set([...entry.plug_types, ...(curation?.add_plug_types ?? [])])
    ].sort()
    const sources = [
      WORLD_PLUGS_REFERENCE,
      ...(crossCheck ? [US_ITA_ELECTRIC_CURRENT_ABROAD] : []),
      ...(curation?.sources ?? [])
    ]
    return {
      code: entry.code,
      name: entry.name,
      plug_types: plugTypes,
      voltage: entry.voltage,
      frequency: entry.frequency,
      basis: crossCheck ? "cross_checked" : "world_plugs_mirror",
      ...(crossCheck
        ? {
            cross_check: {
              edition_year: CROSS_CHECK_EDITION_YEAR,
              plug_types: crossCheck.plug_types,
              frequency_hz: crossCheck.frequency_hz,
              ...(crossCheck.note ? { note: crossCheck.note } : {})
            }
          }
        : {}),
      ...(curation ? { curated_additions: curation.add_plug_types } : {}),
      sources,
      verified_at: VERIFIED_AT,
      review_by: crossCheck ? CROSS_CHECKED_REVIEW_BY : MIRROR_REVIEW_BY
    }
  }
)
