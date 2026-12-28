import { measured } from "@/components/units/measure"
import { RaceWithDetails } from "@/types/race"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { normalizeTransportList } from "@/lib/transport-info"
import type { StayWindow } from "@/lib/stay-window"
import { FlightSearch } from "../travel/FlightSearch"
import { FlightSearchLink } from "../travel/flight-search-link"
import { MoreDisclosure } from "../guide/more-disclosure"
import type { ReactNode } from "react"
import {
  airportsForCircuit,
  curatedAirportMeta,
  displayAirportTransferTime,
  displayDistanceKm
} from "@/lib/airport-transfer"

/** Routes and airports in view before "Show all N". */
const VISIBLE_ITEMS = 3

/** The first few entries in place and the rest behind a closed disclosure. */
function CappedStack({
  items,
  label,
  name
}: {
  items: ReactNode[]
  label: string
  name: string
}) {
  const rest = items.slice(VISIBLE_ITEMS)
  return (
    <>
      <div className="space-y-4">{items.slice(0, VISIBLE_ITEMS)}</div>
      {rest.length > 0 ? (
        <MoreDisclosure label={label} count={items.length} name={name}>
          <div className="space-y-4">{rest}</div>
        </MoreDisclosure>
      ) : null}
    </>
  )
}

interface TravelTabProps {
  race: RaceWithDetails
  /** The days to plan for; the flight search starts with them. */
  stay?: StayWindow | null
  /** Off for a finished race: there is nothing left to book for it. */
  showFlights?: boolean
  /** Off where the page draws the flight link itself (the IndyCar layout). */
  flightLink?: boolean
  /** A lean page folds the transport and airport cards behind one disclosure. */
  fold?: boolean
}

export function TravelTab({
  race,
  stay = null,
  showFlights = true,
  flightLink = true,
  fold = false
}: TravelTabProps) {
  const airports = airportsForCircuit(race.circuit)
  const circuitName = race.circuit?.name
  const cards = [
    ...normalizeTransportList(race.circuit?.transport_info ?? []),
    ...airports
  ]
  const foldCount = cards.length

  return (
    <div className="space-y-8">
      {showFlights && flightLink ? (
        <FlightSearchLink
          airportCode={airports[0]?.airportCode}
          window={stay}
        />
      ) : null}
      {showFlights && airports.length > 0 ? (
        <MoreDisclosure
          label="the PitLane Travel flight search"
          name="flight-search"
        >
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
        </MoreDisclosure>
      ) : null}
      {fold ? (
        cards.length > 0 ? (
          <MoreDisclosure
            label="transport and airports"
            summary={`Show transport options and airports (${foldCount})`}
            name="travel-cards"
          >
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
                      <CappedStack
                        label="transport options"
                        name="transport-options"
                        items={transport.map(item => (
                          <div key={item.id}>
                            <h4 className="font-medium">{item.label}</h4>
                            {item.summary && (
                              <p className="text-muted-foreground">
                                {item.summary}
                              </p>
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
                      />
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
                    <CappedStack
                      label="airports"
                      name="nearest-airports"
                      items={airports.map(airport => {
                        const distance = displayDistanceKm(
                          airport.distanceFromCircuit,
                          { id: airport.id, airportCode: airport.airportCode }
                        )
                        const transferTime = displayAirportTransferTime(
                          circuitName,
                          {
                            transferTime: airport.transferTime,
                            airportCode: airport.airportCode
                          }
                        )
                        const meta = curatedAirportMeta(
                          circuitName,
                          airport.airportCode
                        )

                        return (
                          <div key={airport.placeId || airport.id}>
                            <h4 className="font-medium">
                              {airport.name}
                              {airport.airportCode
                                ? ` (${airport.airportCode})`
                                : ""}
                            </h4>
                            <div className="text-muted-foreground space-y-1">
                              {distance && (
                                <p>Distance: {measured(distance)}</p>
                              )}
                              {transferTime && (
                                <p>Transfer time: {transferTime}</p>
                              )}
                              {meta?.transferMode && (
                                <p>How: {meta.transferMode}</p>
                              )}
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
                    />
                  </CardContent>
                </Card>
              )}
            </div>
          </MoreDisclosure>
        ) : null
      ) : (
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
                  <CappedStack
                    label="transport options"
                    name="transport-options"
                    items={transport.map(item => (
                      <div key={item.id}>
                        <h4 className="font-medium">{item.label}</h4>
                        {item.summary && (
                          <p className="text-muted-foreground">
                            {item.summary}
                          </p>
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
                  />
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
                <CappedStack
                  label="airports"
                  name="nearest-airports"
                  items={airports.map(airport => {
                    const distance = displayDistanceKm(
                      airport.distanceFromCircuit,
                      { id: airport.id, airportCode: airport.airportCode }
                    )
                    const transferTime = displayAirportTransferTime(
                      circuitName,
                      {
                        transferTime: airport.transferTime,
                        airportCode: airport.airportCode
                      }
                    )
                    const meta = curatedAirportMeta(
                      circuitName,
                      airport.airportCode
                    )

                    return (
                      <div key={airport.placeId || airport.id}>
                        <h4 className="font-medium">
                          {airport.name}
                          {airport.airportCode
                            ? ` (${airport.airportCode})`
                            : ""}
                        </h4>
                        <div className="text-muted-foreground space-y-1">
                          {distance && <p>Distance: {measured(distance)}</p>}
                          {transferTime && <p>Transfer time: {transferTime}</p>}
                          {meta?.transferMode && (
                            <p>How: {meta.transferMode}</p>
                          )}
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
                />
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
