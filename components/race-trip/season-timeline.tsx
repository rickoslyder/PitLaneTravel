import Link from "next/link"
import type { CircuitType } from "@/data/indycar-circuit-types"
import { CircuitTypeChip } from "./circuit-type-chip"
import { AvailabilityChip, type Availability } from "./availability-chip"

export interface TimelineEvent {
  id: string
  /** Day of the month of the race. */
  day: number
  /** "Sunday". */
  weekday: string
  name: string
  venue: string
  circuitType: CircuitType
  points: boolean
  /** Race page, when one exists. */
  href: string | null
  /** Ticket state, when a seller's page has been read. */
  tickets: Availability | null
}

export interface TimelineMonth {
  /** "February". */
  month: string
  events: readonly TimelineEvent[]
}

/**
 * The season by month, one card per month, each race with its day, venue and
 * an oval, road or street chip. Races with a page link to it; the rest are
 * plain text, so nothing links to a page that does not exist.
 */
export function SeasonTimeline({
  months
}: {
  months: readonly TimelineMonth[]
}) {
  return (
    <ol
      data-season-timeline=""
      className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
    >
      {months.map(month => (
        <li
          key={month.month}
          className="bg-card min-w-0 overflow-hidden rounded-lg border"
        >
          <div className="bg-muted flex items-center justify-between px-4 py-2.5">
            <h3 className="font-semibold">{month.month}</h3>
            <p className="text-muted-foreground text-sm">
              {month.events.length} race{month.events.length === 1 ? "" : "s"}
            </p>
          </div>
          <ul className="divide-y">
            {month.events.map(event => {
              const body = (
                <>
                  <span
                    aria-hidden="true"
                    className="bg-brand-tint text-brand-text flex size-11 shrink-0 flex-col items-center justify-center rounded-md text-lg font-bold leading-none"
                  >
                    {event.day}
                  </span>
                  <span className="min-w-0 flex-1 space-y-1">
                    <span className="block break-words font-semibold">
                      {event.name}
                    </span>
                    <span className="text-muted-foreground block break-words text-sm">
                      {event.weekday}, {month.month} {event.day} · {event.venue}
                    </span>
                    <span className="flex flex-wrap items-center gap-1.5">
                      <CircuitTypeChip type={event.circuitType} />
                      {event.points ? null : (
                        <span className="bg-muted rounded-full border px-2 py-0.5 text-xs font-semibold">
                          Non-points
                        </span>
                      )}
                      {event.tickets ? (
                        <AvailabilityChip
                          availability={event.tickets}
                          className="text-xs"
                        />
                      ) : null}
                    </span>
                  </span>
                </>
              )
              return (
                <li key={event.id}>
                  {event.href ? (
                    <Link
                      href={event.href}
                      className="hover:bg-muted flex min-h-11 gap-3 px-4 py-3"
                    >
                      {body}
                    </Link>
                  ) : (
                    <div className="flex min-h-11 gap-3 px-4 py-3">{body}</div>
                  )}
                </li>
              )
            })}
          </ul>
        </li>
      ))}
    </ol>
  )
}
