import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"

export type SeasonChip = "round-2026" | "raced-in-2026"

export function seasonChipLabel(chip: SeasonChip): string {
  return chip === "raced-in-2026"
    ? TRAVEL_HUB_UI.racedIn2026
    : TRAVEL_HUB_UI.round2026
}
