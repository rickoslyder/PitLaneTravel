import { CircuitTypeGlyph } from "@/components/circuits/circuit-type-glyph"
import type { CircuitType } from "@/data/indycar-circuit-types"
import type { TrackMapRecord } from "@/data/track-maps"

/** Where the drawing sits: up and to the right, behind the centred copy. */
const ART =
  "text-copper-300 absolute right-[-6%] top-[8%] w-[70%] max-w-xl opacity-25 sm:right-[4%] sm:w-[46%]"

/**
 * The race hero without a photograph: a copper tile filling the same box the
 * photograph would. It draws the circuit's own outline when one is on file,
 * and the circuit-type glyph otherwise. The outline is painted through a mask
 * in the lighter copper, as the track diagrams are on dark backgrounds, at the
 * glyph's low opacity so the text over it keeps its contrast.
 */
export function RaceHeroFallback({
  circuitType = null,
  outline = null
}: {
  circuitType?: CircuitType | null
  outline?: TrackMapRecord | null
}) {
  return (
    <div
      className="from-copper-800 to-copper-900 absolute inset-0 bg-gradient-to-br"
      data-race-hero-fallback=""
      data-circuit-type={circuitType ?? undefined}
    >
      {outline ? (
        <div
          role="img"
          aria-label={`Track outline of ${outline.name}`}
          data-race-hero-outline={outline.src}
          className={`${ART} aspect-video bg-current`}
          style={{
            WebkitMaskImage: `url("${outline.src}")`,
            maskImage: `url("${outline.src}")`,
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            maskPosition: "center",
            WebkitMaskSize: "contain",
            maskSize: "contain"
          }}
        />
      ) : (
        <CircuitTypeGlyph type={circuitType} className={ART} />
      )}
      <div className="absolute inset-0 bg-black/30" data-race-hero-scrim="" />
    </div>
  )
}
