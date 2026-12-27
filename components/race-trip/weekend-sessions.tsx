import { measured } from "@/components/units/measure"
import { Flag, Tv } from "lucide-react"
import { notAnnouncedYet } from "@/lib/dated-check"
import { cn } from "@/lib/utils"

export interface WeekendSessionCard {
  id: string
  /** "Cup Series", "O'Reilly Series", "Truck Series". */
  seriesLabel: string
  /** The headline race of the weekend takes the featured style. */
  featured: boolean
  weekday: string
  /** "June 6, 2027". */
  dateText: string
  raceName: string
  /** "300 laps, 399 miles". Null when the schedule gives neither. */
  distanceText: string | null
  broadcaster: string | null
  /** The start time as published, or null while none is. */
  startTime: string | null
  /** True for a series that does not race at this venue this weekend. */
  absent?: boolean
}

/**
 * The weekend as one card per race day: Truck, O'Reilly and Cup, with the start
 * time or "Not announced yet (checked <date>)". A series with no race this
 * weekend is a quiet card, so the three-day shape stays readable.
 */
export function WeekendSessionCards({
  sessions,
  checkedOn
}: {
  sessions: readonly WeekendSessionCard[]
  checkedOn: string
}) {
  if (sessions.length === 0) return null
  // One line instead of the same "Not announced yet" on every card.
  const racing = sessions.filter(session => !session.absent)
  const noneAnnounced =
    racing.length > 0 && racing.every(session => session.startTime === null)
  return (
    <>
      {noneAnnounced ? (
        <p data-weekend-start-times="" className="text-sm font-medium">
          Start times: {notAnnouncedYet(checkedOn)}
        </p>
      ) : null}
      <ol
        data-weekend-sessions=""
        className={cn(
          "grid gap-4",
          sessions.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"
        )}
      >
        {sessions.map(session =>
          session.absent ? (
            <li
              key={session.id}
              className="bg-muted text-muted-foreground flex min-w-0 flex-col justify-center gap-1 rounded-lg border border-dashed p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wide">
                {session.seriesLabel}
              </p>
              <p>{session.raceName}</p>
            </li>
          ) : (
            <li
              key={session.id}
              className={cn(
                "bg-card flex min-w-0 flex-col gap-3 rounded-lg border p-5",
                session.featured && "rt-featured bg-brand-tint"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className={cn(
                    "text-xs font-semibold uppercase tracking-wide",
                    session.featured
                      ? "text-brand-text"
                      : "text-muted-foreground"
                  )}
                >
                  {session.seriesLabel}
                </p>
                {session.featured ? (
                  <span className="text-brand-text inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide">
                    <Flag aria-hidden="true" className="size-3.5" />
                    Main race
                  </span>
                ) : null}
              </div>
              <div>
                <p className="text-2xl font-bold">{session.weekday}</p>
                <p className="text-muted-foreground">{session.dateText}</p>
              </div>
              <p className="break-words font-semibold">{session.raceName}</p>
              <dl className="space-y-1.5 text-sm">
                {session.distanceText ? (
                  <div className="flex gap-2">
                    <dt className="text-muted-foreground w-16 shrink-0">
                      Distance
                    </dt>
                    <dd>{measured(session.distanceText)}</dd>
                  </div>
                ) : null}
                {noneAnnounced ? null : (
                  <div className="flex gap-2">
                    <dt className="text-muted-foreground w-16 shrink-0">
                      Start
                    </dt>
                    <dd className="min-w-0 break-words font-medium">
                      {session.startTime ?? notAnnouncedYet(checkedOn)}
                    </dd>
                  </div>
                )}
                {session.broadcaster ? (
                  <div className="flex items-center gap-2">
                    <dt className="text-muted-foreground flex w-16 shrink-0 items-center gap-1">
                      <Tv aria-hidden="true" className="size-3.5" />
                      TV
                    </dt>
                    <dd>{session.broadcaster}</dd>
                  </div>
                ) : null}
              </dl>
            </li>
          )
        )}
      </ol>
    </>
  )
}
