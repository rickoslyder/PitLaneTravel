/**
 * Validate every companion data file against the strict schemas.
 * Exits 1 on the first invalid, unsourced or mislinked record.
 *
 *   npm run companion:validate
 */
import { listCoverageGaps } from "@/lib/companion/coverage"
import { CompanionFailure } from "@/lib/companion/errors"
import { getCompanionDataset } from "@/lib/companion/loader"

try {
  const dataset = getCompanionDataset()
  console.log(
    `Companion data valid: ${dataset.countries.length} countries, ` +
      `${dataset.country_plugs.length} country plug records, ` +
      `${dataset.plug_types.length} plug types, ${dataset.circuits.length} circuits, ` +
      `${dataset.practicality_notes.length} notes, ${dataset.packing_lists.length} packing lists, ` +
      `${dataset.race_companions.length} race overlays.`
  )
  const gaps = listCoverageGaps(dataset)
  if (gaps.length > 0) {
    console.log("\nStill to source (not a failure):")
    for (const gap of gaps) console.log(`  - ${gap}`)
  }
} catch (error) {
  if (error instanceof CompanionFailure) {
    console.error(`Companion data invalid: ${error.companion.detail}`)
  } else {
    console.error(error)
  }
  process.exit(1)
}
