import { Camera } from "lucide-react"
import { CircuitTypeGlyph } from "@/components/circuits/circuit-type-glyph"
import type { CircuitType } from "@/data/indycar-circuit-types"
import { cn } from "@/lib/utils"

/**
 * The race hero without a photograph: a copper tile with the circuit-type
 * glyph, filling the same box the photograph would. One component for every
 * race page that has no photo.
 */
export function RaceHeroFallback({
  circuitType = null
}: {
  circuitType?: CircuitType | null
}) {
  return (
    <div
      className="from-copper-800 to-copper-900 absolute inset-0 bg-gradient-to-br"
      data-race-hero-fallback=""
      data-circuit-type={circuitType ?? undefined}
    >
      <CircuitTypeGlyph
        type={circuitType}
        className="text-copper-300 absolute right-[-6%] top-[8%] w-[70%] max-w-xl opacity-25 sm:right-[4%] sm:w-[46%]"
      />
      <div className="absolute inset-0 bg-black/30" data-race-hero-scrim="" />
    </div>
  )
}

/** Says plainly that the photograph is still to come. */
export function RacePhotoComingSoon({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        "flex items-center gap-1.5 text-sm text-white/90",
        className
      )}
      data-race-photo-pending=""
    >
      <Camera aria-hidden="true" className="size-4 shrink-0" />
      Race photo coming soon.
    </p>
  )
}
