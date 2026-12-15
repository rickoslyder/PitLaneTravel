import Link from "next/link"
import { HubPhotoCredit, HubPhotoImage } from "@/components/hub/hub-photo"
import type { SeasonVenue } from "@/data/series-season-facts"
import { hubPhoto } from "@/lib/hub-photos"
import { venueDatesLabel } from "@/lib/series-season"

/**
 * Venue cards for a series: the venue's own credited photograph, the event,
 * and the dates the series' calendar gives. A venue with no credited
 * photograph is left out rather than shown with another venue's picture.
 */
export function VenueGrid({
  venues,
  sizes = "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
}: {
  venues: readonly SeasonVenue[]
  sizes?: string
}) {
  const cards = venues.flatMap(venue => {
    const photo = hubPhoto(venue.circuitSlug)
    return photo ? [{ venue, photo }] : []
  })
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map(({ venue, photo }) => (
        <li
          key={`${venue.circuitSlug}-${venue.start}`}
          className="bg-card flex flex-col overflow-hidden rounded-xl border"
        >
          <div className="bg-muted aspect-[16/10] overflow-hidden">
            <HubPhotoImage photo={photo} sizes={sizes} />
          </div>
          <div className="flex flex-1 flex-col gap-2 p-4">
            <p className="text-muted-foreground text-small">{venue.place}</p>
            <h3 className="text-foreground text-lg font-semibold leading-snug">
              <Link
                href={`/circuits/${venue.circuitSlug}`}
                prefetch={false}
                className="hover:underline"
              >
                {venue.venue}
              </Link>
            </h3>
            <p className="text-foreground">
              {(venue.roundLabel ?? venue.round) ? (
                <span className="text-muted-foreground">
                  {venue.roundLabel ?? `Round ${venue.round}`} ·{" "}
                </span>
              ) : null}
              {venue.event}
            </p>
            <p className="text-foreground font-medium">
              {venueDatesLabel(venue)}
            </p>
            <HubPhotoCredit photo={photo} className="mt-auto pt-2" />
          </div>
        </li>
      ))}
    </ul>
  )
}
