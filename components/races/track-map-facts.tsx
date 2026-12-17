import {
  CIRCUIT_TYPE_LABELS,
  circuitTypeForSlug
} from "@/data/indycar-circuit-types"
import { trackMapFactForSlug } from "@/data/track-map-facts"
import { noMapReason } from "@/data/track-maps"
import { formatDistanceKm } from "@/lib/format-distance"
import type { RaceWithDetails } from "@/types/race"

interface TrackMapFactsProps {
  slug: string | null
  circuit?: RaceWithDetails["circuit"]
}

/**
 * The Track Map slot for a circuit that has no licensed drawing yet: an
 * at-a-glance facts card. It always says why no map is shown, then lists the
 * values it has. Length and turns come from the published source in
 * `data/track-map-facts`, falling back to stored circuit details; a missing
 * figure is omitted, never guessed. The card sizes to its content and relies
 * on its parent Card or figure for the border, radius and padding, matching
 * the drawn maps.
 */
export function TrackMapFacts({ slug, circuit }: TrackMapFactsProps) {
  const type = circuitTypeForSlug(slug)
  const details = circuit?.details
  const fact = trackMapFactForSlug(slug)
  const reason = noMapReason(slug)

  const lengthKm =
    fact?.lengthKm ??
    (details && Number(details.length) > 0 ? Number(details.length) : null)
  const turns =
    fact?.turns ?? (details && details.corners > 0 ? details.corners : null)

  const rows: Array<{ label: string; value: string }> = []
  if (type) {
    rows.push({ label: "Type", value: CIRCUIT_TYPE_LABELS[type] })
  }
  if (lengthKm != null) {
    const length = formatDistanceKm(lengthKm)
    if (length) rows.push({ label: "Length", value: length })
  }
  if (turns != null) {
    rows.push({ label: "Turns", value: String(turns) })
  }

  return (
    <div data-track-map-facts="" className="flex w-full flex-col gap-3">
      {reason ? (
        <p className="text-muted-foreground text-sm leading-snug">{reason}</p>
      ) : null}
      {rows.length ? (
        <dl className="grid gap-2">
          {rows.map(row => (
            <div key={row.label} className="flex items-baseline gap-3">
              <dt className="text-muted-foreground w-16 shrink-0 text-sm">
                {row.label}
              </dt>
              <dd className="text-base font-semibold tracking-tight">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  )
}
