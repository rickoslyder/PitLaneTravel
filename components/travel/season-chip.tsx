import {
  seasonChipLabel,
  type SeasonChip as SeasonChipKind
} from "@/lib/travel-hub-season"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { cn } from "@/lib/utils"

export function SeasonChip({
  chip,
  className
}: {
  chip: SeasonChipKind
  className?: string
}) {
  return (
    <span
      className={cn(
        "bg-card/95 text-muted-foreground ring-border text-small inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 font-semibold ring-1",
        className
      )}
    >
      {seasonChipLabel(chip)}
      <span className="sr-only">{TRAVEL_HUB_UI.racedIn2026Sr}</span>
    </span>
  )
}
