import Link from "next/link"
import { MapPin } from "lucide-react"
import { RacePhotoCredit } from "@/components/races/race-photo-credit"
import { CircuitFactGrid } from "@/components/races/track-info/TrackOverview"
import type { CircuitFact } from "@/lib/circuit-facts"
import type { RaceVenuePhoto } from "@/lib/race-venue-photo"
import { cn } from "@/lib/utils"

const HEADING_ID = "circuit-at-a-glance-heading"

/**
 * The circuit's own facts beside a credited photograph of it. With no
 * photograph on file the facts lead on their own, in a copper-edged card
 * the width of the page, so the page never opens on a stock picture.
 * Server component: nothing here needs the browser.
 */
export function CircuitAtAGlance({
  circuitName,
  location,
  hubPath,
  facts,
  photo,
  priority = false,
  className
}: {
  circuitName: string
  location?: string | null
  /** The circuit hub, when the circuit has one. */
  hubPath?: string | null
  facts: readonly CircuitFact[]
  photo: RaceVenuePhoto | null
  /** The photograph is the first thing on screen, so load it at once. */
  priority?: boolean
  className?: string
}) {
  const showPhoto = Boolean(photo && !photo.night)
  // Some circuits store their own name as the location.
  const place =
    location &&
    location.trim().toLowerCase() !== circuitName.trim().toLowerCase()
      ? location.trim()
      : null
  const notes = [...new Set(facts.map(fact => fact.note).filter(Boolean))]
  const name = hubPath ? (
    <Link href={hubPath} className="underline underline-offset-4">
      {circuitName}
    </Link>
  ) : (
    circuitName
  )

  return (
    <section
      aria-labelledby={HEADING_ID}
      data-circuit-at-a-glance=""
      data-circuit-facts=""
      data-has-photo={showPhoto ? "" : undefined}
      className={cn("max-w-page px-gutter mx-auto w-full min-w-0", className)}
    >
      <div
        className={cn(
          "bg-card overflow-hidden rounded-lg border",
          showPhoto
            ? "md:grid md:grid-cols-5"
            : "border-l-copper-700 border-l-4"
        )}
      >
        {photo && showPhoto ? (
          <figure className="relative m-0 aspect-[16/10] min-w-0 bg-black md:col-span-3 md:aspect-auto md:min-h-[22rem]">
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized site files with a credit */}
            <img
              src={photo.src}
              alt={photo.alt}
              className="absolute inset-0 size-full object-cover"
              {...(priority
                ? { fetchPriority: "high" as const, decoding: "sync" as const }
                : { loading: "lazy" as const, decoding: "async" as const })}
            />
            <div
              data-race-photo-credit-anchor=""
              className="absolute inset-x-0 bottom-0 z-10"
            >
              <RacePhotoCredit credit={photo.credit} />
            </div>
          </figure>
        ) : null}
        <div
          className={cn(
            "min-w-0 space-y-4 p-5 sm:p-6",
            showPhoto && "md:col-span-2"
          )}
        >
          <div>
            <h2 id={HEADING_ID} className="text-h2 font-semibold">
              Circuit at a glance
            </h2>
            <p className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-1.5 text-sm">
              <MapPin aria-hidden="true" className="size-4 shrink-0" />
              <span>
                {name}
                {place ? `, ${place}` : null}
              </span>
            </p>
          </div>
          {facts.length > 0 ? (
            <CircuitFactGrid
              facts={facts}
              className={cn(!showPhoto && "md:grid-cols-4")}
            />
          ) : null}
          {notes.map(note => (
            <p key={note} className="text-muted-foreground text-xs sm:text-sm">
              {note}
            </p>
          ))}
        </div>
      </div>
    </section>
  )
}
