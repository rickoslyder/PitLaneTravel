import type { TravelHubAirportFact } from "@/lib/travel-hub-circuits"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { Hourglass } from "lucide-react"

export function AirportRow({ airport }: { airport: TravelHubAirportFact }) {
  return (
    <li className="flex items-start gap-2.5 py-1.5">
      {airport.code ? (
        <abbr
          title="IATA code"
          className="border-copper-700/40 bg-copper-50 text-copper-900 rounded border px-1.5 py-px font-mono text-[0.8125rem] font-semibold tracking-wide no-underline"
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
            airport.name
          )}
        </span>
        <span className="text-muted-foreground mt-0.5 block text-[0.8125rem] leading-5">
          {airport.distance ? <span>{airport.distance}</span> : null}
          {airport.distance && airport.transferTime ? " · " : null}
          {airport.transferTime ? <span>{airport.transferTime}</span> : null}
          {!airport.distance && !airport.transferTime ? (
            <span className="inline-flex items-center gap-1">
              <Hourglass
                className="text-copper-700 size-3.5"
                aria-hidden="true"
              />
              {TRAVEL_HUB_UI.journeyTimeNotListed}
            </span>
          ) : !airport.transferTime ? (
            <span className="inline-flex items-center gap-1">
              {" · "}
              <Hourglass
                className="text-copper-700 size-3.5"
                aria-hidden="true"
              />
              {TRAVEL_HUB_UI.journeyTimeNotListed}
            </span>
          ) : null}
        </span>
      </span>
    </li>
  )
}

export function AirportList({
  airports
}: {
  airports: TravelHubAirportFact[]
}) {
  return (
    <div>
      <p className="text-muted-foreground flex items-center gap-1.5 text-[0.8125rem] font-semibold uppercase tracking-wider">
        Fly into
      </p>
      <ul className="divide-border divide-y">
        {airports.map(airport => (
          <AirportRow key={airport.code ?? airport.name} airport={airport} />
        ))}
      </ul>
      <span className="sr-only">Distances are from the circuit.</span>
    </div>
  )
}
