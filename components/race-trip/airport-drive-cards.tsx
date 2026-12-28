import { measured } from "@/components/units/measure"
import { Car, MapPin, Plane } from "lucide-react"
import { formatDistanceKm } from "@/lib/format-distance"
import { notAnnouncedYet } from "@/lib/dated-check"

export interface AirportDriveCard {
  code: string
  name: string
  /** Kilometres to the track, as a source gives it. */
  distanceKm: number | null
  /** Drive time as a source writes it, or null while none is published. */
  driveTime: string | null
  note: string | null
}

/**
 * Airport and drive-time cards. Many race venues sit well outside the city, so
 * the drive from the airport is a first-class fact here: each card gives the
 * distance and the drive time, and either one says "Not announced yet
 * (checked <date>)" until a source publishes it.
 */
export function AirportDriveCards({
  airports,
  venueName,
  venueSiteUrl,
  checkedOn
}: {
  airports: readonly AirportDriveCard[]
  venueName: string
  venueSiteUrl: string | null
  checkedOn: string
}) {
  if (airports.length === 0) {
    return (
      <div
        data-airport-cards=""
        className="bg-muted flex min-w-0 flex-col gap-2 rounded-lg border border-dashed p-5"
      >
        <p className="flex items-center gap-2 font-semibold">
          <Plane aria-hidden="true" className="size-4 shrink-0" />
          Airports and drive times for {venueName}
        </p>
        <p>{notAnnouncedYet(checkedOn)}</p>
        {venueSiteUrl ? (
          <a
            href={venueSiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-11 w-fit py-2 text-sm underline underline-offset-4"
          >
            Directions on the venue site
          </a>
        ) : null}
      </div>
    )
  }
  return (
    <ul
      data-airport-cards=""
      className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
    >
      {airports.map(airport => (
        <li
          key={airport.code}
          className="bg-card flex min-w-0 flex-col gap-3 rounded-lg border p-5"
        >
          <div className="flex items-center gap-3">
            <span className="bg-brand text-brand-foreground inline-flex h-10 min-w-14 items-center justify-center rounded-md px-2 text-lg font-bold tracking-wide">
              {airport.code}
            </span>
            <h3 className="min-w-0 break-words font-semibold">
              {airport.name}
            </h3>
          </div>
          <dl className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <dt className="text-muted-foreground flex w-28 shrink-0 items-center gap-1.5">
                <MapPin aria-hidden="true" className="size-4 shrink-0" />
                Distance
              </dt>
              <dd className="font-medium">
                {airport.distanceKm !== null
                  ? measured(
                      formatDistanceKm(airport.distanceKm, {
                        approximate: true,
                        style: "long"
                      })
                    )
                  : notAnnouncedYet(checkedOn)}
              </dd>
            </div>
            <div className="flex items-start gap-2">
              <dt className="text-muted-foreground flex w-28 shrink-0 items-center gap-1.5">
                <Car aria-hidden="true" className="size-4 shrink-0" />
                Drive time
              </dt>
              <dd className="font-medium">
                {airport.driveTime ?? notAnnouncedYet(checkedOn)}
              </dd>
            </div>
          </dl>
          {airport.note ? (
            <p className="text-muted-foreground text-sm">{airport.note}</p>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
