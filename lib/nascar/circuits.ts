/**
 * How a NASCAR venue is named and placed in the `circuits` table. The feed's
 * track names are used as written, except where the site already names the
 * venue differently: its circuit page slug is the slug of the circuit name,
 * so the name has to slugify to the page slug.
 */

import type { NascarVenue } from "@/lib/nascar/types"

/** Circuit names that differ from the feed's track name, by page slug. */
const CIRCUIT_NAME_BY_SLUG: Record<string, string> = {
  "world-wide-technology-raceway-gateway":
    "World Wide Technology Raceway (Gateway)",
  "san-diego-street-course": "San Diego Street Course"
}

export const NASCAR_STATE_NAMES: Record<string, string> = {
  AL: "Alabama",
  AZ: "Arizona",
  CA: "California",
  DE: "Delaware",
  FL: "Florida",
  GA: "Georgia",
  IA: "Iowa",
  IL: "Illinois",
  IN: "Indiana",
  KS: "Kansas",
  MI: "Michigan",
  NC: "North Carolina",
  NH: "New Hampshire",
  NV: "Nevada",
  NY: "New York",
  PA: "Pennsylvania",
  SC: "South Carolina",
  TN: "Tennessee",
  TX: "Texas",
  VA: "Virginia"
}

/** Name of the venue's row in the `circuits` table. */
export function nascarCircuitName(venue: NascarVenue): string {
  return CIRCUIT_NAME_BY_SLUG[venue.slug] ?? venue.track.name
}

/** "Daytona Beach, Florida": the venue's city and state as the feed gives them. */
export function nascarCircuitLocation(venue: NascarVenue): string {
  const state = NASCAR_STATE_NAMES[venue.track.state] ?? venue.track.state
  return `${venue.track.city}, ${state}`
}
