import { measured } from "@/components/units/measure"
import { Clock, MapPin } from "lucide-react"
import { AttractionDetailsList } from "@/components/races/attraction-details"
import { isRealItineraryItem } from "@/components/races/tabs/race-tab-visibility"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import { formatDistanceKm } from "@/lib/format-distance"
import type { LocalAttraction } from "@/types/race"

/**
 * Things to do near the circuit, as a plain list behind a closed disclosure.
 * The count is in the summary and every attraction stays in the page.
 */
export function LocalAttractionsList({
  attractions
}: {
  attractions: readonly LocalAttraction[] | null | undefined
}) {
  const items = (attractions ?? []).filter(isRealItineraryItem)
  if (items.length === 0) return null
  return (
    <MoreDisclosure
      label="things to do near the circuit"
      count={items.length}
      name="local-attractions"
    >
      <ul
        className="m-0 grid list-none gap-3 p-0 md:grid-cols-2 lg:grid-cols-3"
        data-local-attractions=""
      >
        {items.map(activity => {
          const distance = activity.distance_from_circuit
            ? formatDistanceKm(Number(activity.distance_from_circuit))
            : null
          return (
            <li
              key={activity.id}
              className="border-border rounded-lg border p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <h4 className="font-medium">{activity.name}</h4>
                {activity.price_range ? (
                  <span className="text-muted-foreground text-sm">
                    {activity.price_range}
                  </span>
                ) : null}
              </div>
              <div className="text-muted-foreground mt-2 space-y-2 text-sm">
                {distance ? (
                  <p className="flex items-center">
                    <MapPin className="mr-2 size-4" aria-hidden="true" />
                    {measured(distance)} from the circuit
                  </p>
                ) : null}
                {activity.estimated_duration ? (
                  <p className="flex items-center">
                    <Clock className="mr-2 size-4" aria-hidden="true" />
                    {activity.estimated_duration}
                  </p>
                ) : null}
                {activity.description ? <p>{activity.description}</p> : null}
                {activity.booking_required ? (
                  <p className="text-foreground font-medium">
                    Booking required
                  </p>
                ) : null}
                <AttractionDetailsList details={activity.details} />
              </div>
            </li>
          )
        })}
      </ul>
    </MoreDisclosure>
  )
}
