"use client"

import { useMemo, useState } from "react"
import { Car, Clock, Globe2, Stamp } from "lucide-react"
import { notAnnouncedYet } from "@/lib/dated-check"
import { parseClockTime, ukStartTime } from "@/lib/race-trip-time"

export interface InternationalLink {
  label: string
  href: string
  note: string
}

/** Official pointers for visitors from the UK. Pages we link, never summarise. */
export const UK_VISITOR_LINKS: {
  entry: InternationalLink[]
  carHire: InternationalLink[]
} = {
  entry: [
    {
      label: "ESTA application",
      href: "https://esta.cbp.dhs.gov/",
      note: "The official US Customs and Border Protection site."
    },
    {
      label: "US visas",
      href: "https://travel.state.gov/content/travel/en/us-visas.html",
      note: "US Department of State."
    },
    {
      label: "GOV.UK: USA entry requirements",
      href: "https://www.gov.uk/foreign-travel-advice/usa/entry-requirements",
      note: "UK government travel advice."
    }
  ],
  carHire: [
    {
      label: "GOV.UK: driving abroad",
      href: "https://www.gov.uk/driving-abroad",
      note: "Licence, insurance and rules for UK drivers."
    },
    {
      label: "GOV.UK: hiring a car abroad",
      href: "https://www.gov.uk/driving-abroad/hiring-a-car",
      note: "What to check before you pick up the keys."
    }
  ]
}

/**
 * The international visitor strip: a UK start-time converter and the official
 * pointers for entry and car hire. The converter takes the venue's published
 * start time, or one you type, and shows the UK time for the race day.
 */
export function InternationalStrip({
  raceDay,
  venueTimeZone,
  venueZoneLabel,
  publishedStart,
  checkedOn,
  tripNote
}: {
  /** `yyyy-MM-dd`. */
  raceDay: string
  venueTimeZone: string
  /** "Central Time". */
  venueZoneLabel: string
  /** The start time exactly as published, or null. */
  publishedStart: string | null
  checkedOn: string
  tripNote?: string | null
}) {
  const published = publishedStart ? parseClockTime(publishedStart) : null
  const [typed, setTyped] = useState("")
  const clock = useMemo(() => {
    if (typed) return parseClockTime(typed)
    return published
  }, [typed, published])
  const uk = clock ? ukStartTime(raceDay, clock, venueTimeZone) : null

  return (
    <div
      data-international-strip=""
      className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)]"
    >
      <div className="bg-card min-w-0 space-y-3 rounded-lg border p-5">
        <h3 className="flex items-center gap-2 font-semibold">
          <Clock aria-hidden="true" className="size-4 shrink-0" />
          Start time in UK time
        </h3>
        <p className="text-sm">
          {publishedStart ? (
            <>
              The track lists the start as <strong>{publishedStart}</strong>.
            </>
          ) : (
            <>Start time: {notAnnouncedYet(checkedOn)}.</>
          )}
        </p>
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-muted-foreground block text-sm">
            {publishedStart
              ? `Try another start (${venueZoneLabel})`
              : `Enter a start time (${venueZoneLabel})`}
            <input
              type="time"
              value={typed}
              onChange={event => setTyped(event.target.value)}
              className="bg-background mt-1 block min-h-11 rounded-md border px-3 text-base"
            />
          </label>
        </div>
        {uk ? (
          <p
            aria-live="polite"
            className="rt-callout bg-muted rounded-r-lg p-3 text-lg font-semibold"
          >
            {uk.clock} {uk.zone}
            <span className="text-muted-foreground block text-sm font-normal">
              {uk.nextDay
                ? `${uk.day}, after midnight in the UK. `
                : `${uk.day}. `}
              The UK is {uk.hoursAhead} hours ahead of the venue on race day.
            </span>
          </p>
        ) : (
          <p className="text-muted-foreground text-sm">
            Enter a time to see it in UK time for race day.
          </p>
        )}
        {tripNote ? (
          <p className="text-muted-foreground text-sm">{tripNote}</p>
        ) : null}
      </div>
      <LinkCard
        icon={<Stamp aria-hidden="true" className="size-4 shrink-0" />}
        title="Entry and visas"
        description="Check the official page for your passport before you book."
        links={UK_VISITOR_LINKS.entry}
      />
      <LinkCard
        icon={<Car aria-hidden="true" className="size-4 shrink-0" />}
        title="Car hire and driving"
        description="You will probably drive. Read the official guidance first."
        links={UK_VISITOR_LINKS.carHire}
      />
    </div>
  )
}

function LinkCard({
  icon,
  title,
  description,
  links
}: {
  icon: React.ReactNode
  title: string
  description: string
  links: readonly InternationalLink[]
}) {
  return (
    <div className="bg-card flex min-w-0 flex-col gap-3 rounded-lg border p-5">
      <h3 className="flex items-center gap-2 font-semibold">
        {icon}
        {title}
      </h3>
      <p className="text-sm">{description}</p>
      <ul className="space-y-2">
        {links.map(link => (
          <li key={link.href} className="min-w-0">
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 break-words font-medium underline underline-offset-4"
            >
              <Globe2 aria-hidden="true" className="size-4 shrink-0" />
              {link.label}
            </a>
            <span className="text-muted-foreground block text-sm">
              {link.note}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
