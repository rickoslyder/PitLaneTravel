import { SeatViewDisclosure } from "@/components/grandstands/seat-view-figure"
import { seatViewsForCircuit } from "@/data/seat-views"
import { slugify } from "@/lib/series"

/**
 * Stand diagrams under "Where to sit" on a race page. Render only where the
 * Formula 1 grandstand notes apply: no other series sells these stands.
 */
export function RaceSeatViews({
  circuitName
}: {
  circuitName?: string | null
}) {
  const views = circuitName ? seatViewsForCircuit(slugify(circuitName)) : []
  if (views.length === 0) return null
  return (
    <ul className="max-w-reading mt-3 divide-y" data-race-seat-views="">
      {views.map(view => (
        <li key={view.stem}>
          <SeatViewDisclosure view={view} />
        </li>
      ))}
    </ul>
  )
}
