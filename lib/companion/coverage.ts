import type { CompanionDataset } from "@/lib/companion/schemas"

/**
 * Optional country fields that are still unsourced. Reported by
 * `npm run companion:validate` as a to-do list, never as a failure.
 */
const OPTIONAL_COUNTRY_FIELDS = [
  "languages",
  "driving_side",
  "payment_norms"
] as const

export function listCoverageGaps(dataset: CompanionDataset): string[] {
  const gaps: string[] = []
  for (const country of dataset.countries) {
    for (const field of OPTIONAL_COUNTRY_FIELDS) {
      if (country[field] === undefined) {
        gaps.push(`country ${country.code}: ${field} not yet sourced`)
      }
    }
  }
  return gaps
}
