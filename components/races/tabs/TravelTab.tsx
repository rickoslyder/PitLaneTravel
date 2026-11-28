import { RaceWithDetails } from "@/types/race"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FlightSearch } from "../travel/FlightSearch"
import {
  airportsForCircuit,
  curatedAirportMeta,
  displayAirportTransferTime,
  displayDistanceKm
} from "@/lib/airport-transfer"

interface TravelTabProps {
  race: RaceWithDetails
}

export function TravelTab({ race }: TravelTabProps) {
  const airports = airportsForCircuit(race.circuit)
  const circuitName = race.circuit?.name

  return (
    <div className="space-y-8">
      <FlightSearch
        race={race}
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
      <div className="grid gap-6 md:grid-cols-2">
        {race.circuit?.transport_info &&
          race.circuit.transport_info.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Transport Options</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {race.circuit.transport_info.map(transport => (
                    <div key={transport.id}>
                      <h4 className="font-medium">{transport.name}</h4>
                      {transport.description && (
                        <p className="text-muted-foreground">
                          {transport.description}
                        </p>
                      )}
                      {transport.options && transport.options.length > 0 && (
                        <ul className="text-muted-foreground mt-2 list-inside list-disc">
                          {transport.options.map((option, index) => (
                            <li key={index}>{option}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

        {airports.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Nearest Airports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {airports.map(airport => {
                  const distance = displayDistanceKm(
                    airport.distanceFromCircuit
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
