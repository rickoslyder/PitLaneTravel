import { formatDisplayDates } from "@/lib/brand-format"
import { replacedRoundDescription } from "@/lib/replaced-rounds"

/** A stored race description as it should read on a card. */
export function raceDescriptionForDisplay(
  slug: string | null | undefined,
  description: string | null | undefined
): string {
  return formatDisplayDates(
    replacedRoundDescription(slug, description?.trim()) ?? ""
  )
}
