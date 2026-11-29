import type { SeasonChip as SeasonChipKind } from "@/lib/travel-hub-circuits"
import { seasonChipLabel } from "@/lib/travel-hub-circuits"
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
        "bg-card/95 text-muted-foreground ring-border inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[0.8125rem] font-semibold ring-1",
        className
      )}
    >
      {seasonChipLabel(chip)}
    </span>
  )
}
