import Link from "next/link"
import { ArrowRight, Sparkles } from "lucide-react"

export interface MarqueeTrip {
  id: string
  title: string
  /** "February 18-21, 2027". */
  dates: string
  place: string
  /** One or two sentences, every figure taken from the schedule or a venue page. */
  body: string
  /** What makes it a trip, as short chips: "Opener", "Two series". */
  tags: readonly string[]
  href: string | null
}

/** The trips worth building a holiday around, as cards. */
export function MarqueeTripCards({ trips }: { trips: readonly MarqueeTrip[] }) {
  if (trips.length === 0) return null
  return (
    <ul
      data-marquee-trips=""
      className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
    >
      {trips.map(trip => (
        <li
          key={trip.id}
          className="bg-card flex min-w-0 flex-col gap-3 rounded-lg border p-5"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {trip.tags.map(tag => (
              <span
                key={tag}
                className="bg-brand-tint text-brand-text inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
              >
                <Sparkles aria-hidden="true" className="size-3" />
                {tag}
              </span>
            ))}
          </div>
          <div>
            <h3 className="text-xl font-bold">{trip.title}</h3>
            <p className="text-muted-foreground text-sm">
              {trip.dates} · {trip.place}
            </p>
          </div>
          <p className="break-words text-sm">{trip.body}</p>
          {trip.href ? (
            <Link
              href={trip.href}
              className="text-brand-text mt-auto inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
            >
              Plan this trip
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
