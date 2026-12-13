import {
  CircuitPicker,
  type CircuitPickerOption
} from "@/components/circuits/circuit-picker"
import { INDYCAR_VENUES } from "@/content/indycar-venues"
import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { indyCarSectionHref } from "./indycar-format"

/** Every registered IndyCar venue, built or not, by name. */
export function indyCarPickerOptions(
  venues: readonly IndyCarVenue[] = INDYCAR_VENUES
): CircuitPickerOption[] {
  return venues
    .map(venue => ({
      name: venue.name,
      slug: venue.slug,
      // A built venue opens at its IndyCar block; the rest open the circuit page.
      path:
        venue.status === "built"
          ? indyCarSectionHref(venue.slug)
          : `/circuits/${venue.slug}`
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "en-US"))
}

/** The IndyCar venue picker. Reuses the circuit picker. */
export function IndyCarVenuePicker({
  currentSlug,
  venues
}: {
  currentSlug: string
  venues?: readonly IndyCarVenue[]
}) {
  return (
    <CircuitPicker
      circuits={indyCarPickerOptions(venues)}
      currentSlug={currentSlug}
      id="indycar-venue-picker"
      label="Choose an IndyCar venue"
      triggerClassName="min-h-11"
    />
  )
}
