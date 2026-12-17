import { RaceWithDetails } from "@/types/race"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { normalizeTransportList } from "@/lib/transport-info"
import type { StayWindow } from "@/lib/stay-window"
import { FlightSearch } from "../travel/FlightSearch"
import {
  airportsForCircuit,
  curatedAirportMeta,
  displayAirportTransferTime,
  displayDistanceKm
} from "@/lib/airport-transfer"

interface TravelTabProps {
  race: RaceWithDetails
  /** The days to plan for; the flight search starts with them. */
  stay?: StayWindow | null
  /** Off for a finished race: there is nothing left to book for it. */
  showFlights?: boolean
}

export function TravelTab({
  race,
  stay = null,
  showFlights = true
}: TravelTabProps) {
  const airports = airportsForCircuit(race.circuit)
  const circuitName = race.circuit?.name

  return (
    <div className="space-y-8">
      {showFlights ? (
        <FlightSearch
          race={race}
          stay={stay}
          nearestAirports={airports}
          onSearch={async searchParams => {
            const response = await fetch("/api/flights/search", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(searchParams)
            })
            const data = await response.json()
            if (!response.ok)
              throw new Error(data.error || "Failed to search flights")
            return data.offers
          }}
        />
      ) : null}
      <div className="grid gap-6 md:grid-cols-2">
        {(() => {
          const transport = normalizeTransportList(
            race.circuit?.transport_info ?? []
          )
          if (transport.length === 0) return null
          return (
            <Card>
              <CardHeader>
                <CardTitle>Transport Options</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {transport.map(item => (
                    <div key={item.id}>
                      <h4 className="font-medium">{item.label}</h4>
                      {item.summary && (
                        <p className="text-muted-foreground">{item.summary}</p>
                      )}
                      {item.details.length > 0 && (
                        <ul className="text-muted-foreground mt-2 list-inside list-disc">
                          {item.details.map((detail, index) => (
                            <li key={index}>
                              <span className="font-medium">
                                {detail.label}:
                              </span>{" "}
                              {detail.text}
                            </li>
                          ))}
                        </ul>
                      )}
                      {item.options.length > 0 && (
                        <ul className="text-muted-foreground mt-2 list-inside list-disc">
                          {item.options.map((option, index) => (
                            <li key={index}>{option}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        })()}

        {airports.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Nearest Airports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {airports.map(airport => {
                  const distance = displayDistanceKm(
                    airport.distanceFromCircuit,
                    { id: airport.id, airportCode: airport.airportCode }
                  )
                  const transferTime = displayAirportTransferTime(circuitName, {
                    transferTime: airport.transferTime,
                    airportCode: airport.airportCode
                  })
                  const meta = curatedAirportMeta(
                    circuitName,
                    airport.airportCode
                  )

                  return (
                    <div key={airport.placeId || airport.id}>
                      <h4 className="font-medium">
                        {airport.name}
                        {airport.airportCode ? ` (${airport.airportCode})` : ""}
                      </h4>
                      <div className="text-muted-foreground space-y-1">
                        {distance && <p>Distance: {distance}</p>}
                        {transferTime && <p>Transfer time: {transferTime}</p>}
                        {meta?.transferMode && <p>How: {meta.transferMode}</p>}
                        {meta?.sourceUrl && (
                          <a
                            href={meta.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs underline"
                          >
                            Source
                          </a>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
