import { TrackMapArt, TrackMapCredit } from "@/components/maps/track-map-figure"
import { TrackMapFacts } from "@/components/races/track-map-facts"
import { trackMapForSlug } from "@/data/track-maps"
import type { RaceWithDetails } from "@/types/race"

interface TrackMapVisualProps {
  slug: string | null
  circuit?: RaceWithDetails["circuit"]
}

/**
 * The map-or-facts content shared by the race-page Track Map card and the
 * IndyCar venue outline slot. A circuit with a licensed drawing shows that
 * drawing and its ODbL credit; a circuit without one shows the facts card.
 */
export function TrackMapVisual({ slug, circuit }: TrackMapVisualProps) {
  const local = slug ? trackMapForSlug(slug) : null
  if (!local) return <TrackMapFacts slug={slug} circuit={circuit} />
  return (
    <>
      <div className="bg-card relative aspect-[16/9] w-full overflow-hidden rounded-lg">
        <TrackMapArt src={local.src} alt={`${local.name} track map`} />
      </div>
      <TrackMapCredit map={local} />
    </>
  )
}
