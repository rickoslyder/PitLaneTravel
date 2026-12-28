import { measured } from "@/components/units/measure"
import type { TravelHubAirportFact } from "@/lib/travel-hub-circuits"
import {
  formatTravelDistance,
  sentenceCaseTravelNote
} from "@/lib/brand-format"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { Hourglass } from "lucide-react"

export function AirportRow({ airport }: { airport: TravelHubAirportFact }) {
  const journey = airport.transferTime
  const note =
    airport.note &&
    airport.note !== airport.transferTime &&
    airport.note !== airport.distance
      ? sentenceCaseTravelNote(airport.note)
      : null
  const detail = [
    airport.distance ? formatTravelDistance(airport.distance) : null,
    journey
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <li className="flex items-start gap-2.5 py-1.5">
      {airport.code ? (
        <abbr
          title="IATA code"
          className="border-copper-700/40 bg-copper-50 text-copper-900 text-small rounded border px-1.5 py-px font-mono font-semibold tracking-wide no-underline"
        >
          {airport.code}
        </abbr>
      ) : null}
      <span className="min-w-0">
        <span className="text-small block font-medium leading-5">
          {airport.href ? (
            <a
              href={airport.href}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2"
            >
              {airport.name}
            </a>
          ) : (
            <>
              {airport.name}
              <span className="text-muted-foreground">
                {" "}
                {TRAVEL_HUB_UI.notAddedYet}
              </span>
            </>
          )}
        </span>
        {detail ? (
          <span className="text-muted-foreground text-small mt-0.5 block leading-5">
            {measured(detail)}
          </span>
        ) : null}
        {note ? (
          <span className="text-muted-foreground text-small mt-0.5 block leading-5">
            {measured(formatTravelDistance(note, "long"))}
          </span>
        ) : null}
      </span>
    </li>
  )
}

export function AirportList({
  airports,
  journeyNotes = []
}: {
  airports: TravelHubAirportFact[]
  journeyNotes?: readonly string[]
}) {
  const hasTime =
    airports.some(airport => airport.transferTime || airport.note) ||
    journeyNotes.length > 0
  return (
    <div>
      <p className="text-muted-foreground text-small flex items-center gap-1.5 font-semibold uppercase tracking-wider">
        Fly into
      </p>
      <ul className="divide-border divide-y">
        {airports.map(airport => (
          <AirportRow key={airport.code ?? airport.name} airport={airport} />
        ))}
      </ul>
      {journeyNotes.length > 0 ? (
        <ul className="mt-2 space-y-1">
          {journeyNotes.map(note => (
            <li
              key={note}
              className="text-muted-foreground text-small leading-5"
            >
              {measured(formatTravelDistance(note, "long"))}
            </li>
          ))}
        </ul>
      ) : null}
      {!hasTime ? (
        <p className="text-muted-foreground text-small mt-2 inline-flex items-center gap-1.5 leading-5">
          <Hourglass className="text-brand-text size-3.5" aria-hidden="true" />
          {TRAVEL_HUB_UI.journeyTimesPending}
        </p>
      ) : null}
      <span className="sr-only">Distances are from the circuit.</span>
    </div>
  )
}
