import { circuits } from "@/data/companion/circuits"
import { countries } from "@/data/companion/countries"
import { packingLists } from "@/data/companion/packing-lists"
import { plugTypes } from "@/data/companion/plug-types"
import { practicalityNotes } from "@/data/companion/practicality-notes"
import type { CompanionDataset } from "@/lib/companion/schemas"

/** Unvalidated companion data. Read it through `lib/companion/loader.ts`. */
export const rawCompanionDataset: CompanionDataset = {
  countries,
  plug_types: plugTypes,
  circuits,
  practicality_notes: practicalityNotes,
  packing_lists: packingLists,
  race_companions: []
}
