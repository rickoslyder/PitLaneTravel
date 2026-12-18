import {
  CIRCUIT_TYPE_LABELS,
  type CircuitType
} from "@/data/indycar-circuit-types"
import { cn } from "@/lib/utils"
import "@/styles/race-trip.css"

const TONE: Record<CircuitType, string> = {
  oval: "bg-brand-tint text-brand-text border-brand",
  road: "rt-type-road",
  street: "rt-type-street"
}

/** "Oval", "Road course" or "Street circuit" as a small chip. */
export function CircuitTypeChip({
  type,
  className
}: {
  type: CircuitType
  className?: string
}) {
  return (
    <span
      data-circuit-type={type}
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold",
        TONE[type],
        className
      )}
    >
      {CIRCUIT_TYPE_LABELS[type]}
    </span>
  )
}
