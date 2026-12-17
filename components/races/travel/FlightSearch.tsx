"use client"

import { RaceWithCircuitAndSeries } from "@/types/database"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { formatRaceCalendarDate } from "@/lib/race-datetime"
import {
  CalendarIcon,
  Plane,
  ArrowRight,
  RefreshCcw,
  Search
} from "lucide-react"
import { useState } from "react"
import type { StayWindow } from "@/lib/stay-window"
import dynamic from "next/dynamic"
import { SelectCircuitLocation } from "@/db/schema"
import {
  displayAirportTransferTime,
  displayDistanceKm,
  displayTransferTime
} from "@/lib/airport-transfer"
import { useUser } from "@clerk/nextjs"
import {
  syncAirportCoordinatesAction,
  findNearbyAirportsAction
} from "@/actions/db/airports-actions"
import { toast } from "sonner"
import { AirportSearch } from "./AirportSearch"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip"
import { subDays, addDays } from "date-fns"
import {
  raceWeekendSessions,
  raceWeekendSource
} from "@/lib/race-weekend-sessions"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"

const Map = dynamic(() => import("./Map"), { ssr: false })

interface FlightSearchProps {
  race: RaceWithCircuitAndSeries
  nearestAirports: SelectCircuitLocation[]
  /** The days to plan for: the dates the search starts with. */
  stay?: StayWindow | null
  onSearch: (searchParams: {
    origin: string
    destination: string
    departureDate: string
    returnDate?: string
    passengers: number
  }) => void
  isSearching?: boolean
}

export function FlightSearch({
  race,
  nearestAirports,
  stay = null,
  onSearch,
  isSearching = false
}: FlightSearchProps) {
  const { user, isLoaded } = useUser()
  const [departureDate, setDepartureDate] = useState<Date | undefined>(
    stay ? new Date(`${stay.arrive}T12:00:00`) : undefined
  )
  const [returnDate, setReturnDate] = useState<Date | undefined>(
    stay ? new Date(`${stay.leave}T12:00:00`) : undefined
  )
  const [origin, setOrigin] = useState("")
  const [selectedDestination, setSelectedDestination] = useState("")
  const [passengers, setPassengers] = useState(1)

  // Calculate recommended date ranges
  const raceDate = new Date(race.date)
  const earliestDepartureDate = subDays(raceDate, 14) // 2 weeks before race
  const latestReturnDate = addDays(raceDate, 14) // 2 weeks after race

  const raceWeekendDates = raceWeekendSessions(raceDate, race.slug)
  const scheduleSource = raceWeekendSource(race.slug)
  const trackDays = raceWeekendDates
    .filter(day => day.onTrack !== false)
    .map(day => day.date)

  const shortestTransferTime = displayTransferTime(
    nearestAirports[0]?.transferTime
  )

  if (nearestAirports.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Search Flights</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            Flight search isn&apos;t available for this circuit yet.
          </p>
        </CardContent>
      </Card>
    )
  }

  async function handleSyncAirports() {
    const result = await syncAirportCoordinatesAction()
    if (result.isSuccess) {
      toast.success(result.message)
    } else {
      toast.error(result.message)
    }
  }

  async function handleFindNearbyAirports() {
    if (!race.circuit?.latitude || !race.circuit?.longitude) {
      toast.error("Circuit coordinates are required")
      return
    }

    const result = await findNearbyAirportsAction(
      Number(race.circuit.latitude),
      Number(race.circuit.longitude),
      200
    )
    if (result.isSuccess) {
      toast.success(result.message)
    } else {
      toast.error(result.message)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Search Flights
            {isLoaded && user?.publicMetadata?.isAdmin === true && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleSyncAirports}
                >
                  <RefreshCcw className="mr-2 size-4" />
                  Sync
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleFindNearbyAirports}
                >
                  <Search className="mr-2 size-4" />
                  Find
                </Button>
              </div>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>From</Label>
            <AirportSearch
              value={origin}
              onValueChange={setOrigin}
              placeholder="Enter departure airport"
              label="Departure airport"
            />
          </div>

          <div className="space-y-2">
            <Label>To</Label>
            <div className="grid grid-cols-2 gap-2">
              {nearestAirports
                .sort(
                  (a, b) =>
                    Number(a.distanceFromCircuit) -
                    Number(b.distanceFromCircuit)
                )
                .map(airport => (
                  <TooltipProvider key={airport.id}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant={
                            selectedDestination === airport.airportCode
                              ? "selected"
                              : "outline"
                          }
                          className="w-full justify-start"
                          onClick={() =>
                            setSelectedDestination(airport.airportCode || "")
                          }
                        >
                          <div className="flex w-full items-center gap-2">
                            <Plane className="size-4 shrink-0" />
                            <div className="min-w-0 flex-1 truncate text-left">
                              <div className="truncate font-medium">
                                {airport.airportCode}
                                {displayDistanceKm(
                                  airport.distanceFromCircuit,
                                  {
                                    id: airport.id,
                                    airportCode: airport.airportCode
                                  }
                                )
                                  ? ` · ${displayDistanceKm(
                                      airport.distanceFromCircuit,
                                      {
                                        id: airport.id,
                                        airportCode: airport.airportCode
                                      }
                                    )}`
                                  : ""}
                              </div>
                              <div className="text-muted-foreground truncate text-xs">
                                {airport.name}
                              </div>
                            </div>
                          </div>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{airport.name}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Departure</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !departureDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 size-4" />
                    {departureDate ? (
                      format(departureDate, "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={departureDate}
                    onSelect={setDepartureDate}
                    initialFocus
                    defaultMonth={earliestDepartureDate}
                    fromDate={earliestDepartureDate}
                    toDate={raceDate}
                    modifiers={{
                      raceWeekend: trackDays
                    }}
                    modifiersStyles={{
                      raceWeekend: {
                        backgroundColor: "var(--brand-tint)",
                        color: "var(--brand)",
                        fontWeight: "bold"
                      }
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Return</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !returnDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 size-4" />
                    {returnDate ? (
                      format(returnDate, "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={returnDate}
                    onSelect={setReturnDate}
                    initialFocus
                    defaultMonth={raceDate}
                    fromDate={raceDate}
                    toDate={latestReturnDate}
                    modifiers={{
                      raceWeekend: trackDays
                    }}
                    modifiersStyles={{
                      raceWeekend: {
                        backgroundColor: "var(--brand-tint)",
                        color: "var(--brand)",
                        fontWeight: "bold"
                      }
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Passengers</Label>
              <Select
                value={passengers.toString()}
                onValueChange={value => setPassengers(parseInt(value))}
              >
                <SelectTrigger aria-label="Passengers">
                  <SelectValue placeholder="Select number of passengers" />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6].map(num => (
                    <SelectItem key={num} value={num.toString()}>
                      {num} {num === 1 ? "Passenger" : "Passengers"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Black, never the red of buying, and enabled from the first
              render: an incomplete form says what is missing. */}
          <Button
            className="bg-foreground text-background hover:bg-foreground/90 min-h-11 w-full"
            onClick={e => {
              e.preventDefault()
              if (!origin) {
                toast.error("Choose the airport you are flying from first")
                return
              }
              if (!selectedDestination || !departureDate) {
                toast.error("Choose where you are flying to and your dates")
                return
              }
              if (typeof onSearch === "function") {
                onSearch({
                  origin,
                  destination: selectedDestination,
                  departureDate: departureDate.toISOString(),
                  returnDate: returnDate?.toISOString(),
                  passengers
                })
              }
            }}
            disabled={isSearching}
          >
            {isSearching ? "Searching..." : "Search Flights"}
          </Button>

          <div className="rounded-lg border p-4">
            <div className="mb-2 font-medium">Travel Tips</div>
            <div className="text-muted-foreground space-y-2 text-sm">
              <p>
                • Flight prices and schedules are set by the provider and can
                change. Confirm the current fare and times on the results.
              </p>
              {nearestAirports.length > 1 && shortestTransferTime && (
                <p>
                  • Consider flying into {nearestAirports[0]?.airportCode} for
                  the shortest transfer time ({shortestTransferTime})
                </p>
              )}
              <p>
                • Many race fans arrive Thursday and leave Monday to enjoy the
                full race weekend
              </p>
            </div>
          </div>

          {/* Only a published programme is listed here. The weekend section
              above says plainly when times are not published yet. */}
          {scheduleSource ? (
            <div className="rounded-lg border p-4">
              <div className="mb-2 font-medium">Race Weekend Schedule</div>
              <div className="text-muted-foreground space-y-2 text-sm">
                {raceWeekendDates.map((date, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="bg-primary/10 size-2 rounded-full" />
                    <span>
                      {formatRaceCalendarDate(date.date, {
                        weekday: "short",
                        month: "short",
                        day: "numeric"
                      })}
                    </span>
                    <span>-</span>
                    <span className="min-w-0">{date.description}</span>
                  </div>
                ))}
                {scheduleSource ? (
                  <p>
                    Source:{" "}
                    <a
                      href={scheduleSource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4"
                    >
                      {scheduleSource.name}
                    </a>
                    , checked {scheduleSource.checkedOn}.
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Travel Map</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="aspect-[16/9] overflow-hidden rounded-lg border">
            <Map
              center={
                [
                  Number(race.circuit?.longitude || 0),
                  Number(race.circuit?.latitude || 0)
                ] as [number, number]
              }
              airports={nearestAirports}
              circuitName={race.circuit?.name}
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {nearestAirports.map(airport => {
              const transferTime = displayAirportTransferTime(
                race.circuit?.name,
                {
                  transferTime: airport.transferTime,
                  airportCode: airport.airportCode
                }
              )

              return (
                <div
                  key={airport.id}
                  className="flex items-center gap-4 rounded-lg border p-4"
                >
                  <div className="bg-primary/10 flex size-12 items-center justify-center rounded-full">
                    <Plane className="text-primary size-6" />
                  </div>
                  <div>
                    <div className="font-medium">
                      {airport.airportCode} - {airport.name}
                    </div>
                    {transferTime && (
                      <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <span>{transferTime}</span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
