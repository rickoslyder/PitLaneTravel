import {
  CIRCUIT_TYPE_LABELS,
  circuitTypeForSlug
} from "@/data/indycar-circuit-types"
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
 * stored values it has. A missing figure is omitted, never guessed.
 */
export function TrackMapFacts({ slug, circuit }: TrackMapFactsProps) {
  const type = circuitTypeForSlug(slug)
  const details = circuit?.details
  const reason = noMapReason(slug)

  const rows: Array<{ label: string; value: string }> = []
  if (type) {
    rows.push({ label: "Type", value: CIRCUIT_TYPE_LABELS[type] })
  }
  if (details && Number(details.length) > 0) {
    const length = formatDistanceKm(Number(details.length))
    if (length) rows.push({ label: "Length", value: length })
  }
  if (details && details.corners > 0) {
    rows.push({ label: "Turns", value: String(details.corners) })
  }

  return (
    <div
      data-track-map-facts=""
      className="bg-card relative flex aspect-[16/9] w-full flex-col justify-center gap-3 overflow-hidden rounded-lg border p-4 sm:p-6"
    >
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
