import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"

export type SeasonChip = "raced-in-2026"

export function seasonChipLabel(chip: SeasonChip): string {
  switch (chip) {
    case "raced-in-2026":
      return TRAVEL_HUB_UI.racedIn2026
  }
}
