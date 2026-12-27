import { circuitClimates } from "@/data/companion/circuit-climate"
import { circuitNotes } from "@/data/companion/circuit-notes"
import { circuits } from "@/data/companion/circuits"
import { countries } from "@/data/companion/countries"
import { countryPlugRecords } from "@/data/companion/country-plug-records"
import { packingLists } from "@/data/companion/packing-lists"
import { plugTypes } from "@/data/companion/plug-types"
import { practicalityNotes } from "@/data/companion/practicality-notes"
import { raceCalendar } from "@/data/companion/race-calendar"
import { universalPackingLists } from "@/data/companion/universal-packing-list"
import type { CompanionDataset } from "@/lib/companion/schemas"

/** Unvalidated companion data. Read it through `lib/companion/loader.ts`. */
export const rawCompanionDataset: CompanionDataset = {
  countries,
  country_plugs: countryPlugRecords,
  plug_types: plugTypes,
  circuits,
  practicality_notes: practicalityNotes,
  packing_lists: packingLists,
  race_companions: [],
  circuit_climates: circuitClimates,
  circuit_notes: circuitNotes,
  race_calendar: raceCalendar,
  universal_packing_lists: universalPackingLists
}
