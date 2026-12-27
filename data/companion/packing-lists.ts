import { circuitClimates } from "@/data/companion/circuit-climate"
import { circuitNotes } from "@/data/companion/circuit-notes"
import { countries } from "@/data/companion/countries"
import {
  PACKING_VERIFIED_AT,
  UNIVERSAL_LIST_REVIEW_BY
} from "@/data/companion/packing-sources"
import { raceCalendar } from "@/data/companion/race-calendar"
import { universalPackingLists } from "@/data/companion/universal-packing-list"
import { composePackingList } from "@/lib/companion/packing-compose"
import type { PackingList } from "@/lib/companion/schemas"

/**
 * One composed list per race on the 2027 calendar: the universal base list,
 * the race month's climate rules, the circuit's notes and the organiser's bag
 * policy (lib/companion/packing-compose.ts). Races in the next six months are
 * `reviewed`; later races are `draft` until their weekend is inside that window.
 */
const universal = universalPackingLists[0]

export const packingLists: PackingList[] = raceCalendar.map(race => {
  const climate = circuitClimates.find(
    c => c.circuit_slug === race.circuit_slug
  )
  if (!climate) {
    throw new Error(`no climate profile for circuit ${race.circuit_slug}`)
  }
  return composePackingList({
    race,
    universal,
    climate,
    note: circuitNotes.find(n => n.circuit_slug === race.circuit_slug),
    country: countries.find(c => c.code === race.country_code),
    verifiedAt: PACKING_VERIFIED_AT,
    draftReviewBy: UNIVERSAL_LIST_REVIEW_BY
  })
})
