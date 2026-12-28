import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { kmToMilesText, milesUnit, kmToMiles } from "@/lib/format-distance"
import {
  circuitFacts,
  type CircuitFact,
  type CircuitFactDetails
} from "@/lib/circuit-facts"
import type { RaceWithDetails } from "@/types/race"
import { cn } from "@/lib/utils"

/** The figure shown large: miles first, from the official miles when given. */
function milesFigure(fact: CircuitFact): string {
  return fact.officialMiles ?? kmToMilesText(Number(fact.value))
}

/** "miles (5.281 km)" beside the miles figure; the published km stay exact. */
function MilesUnit({ fact }: { fact: CircuitFact }) {
  const miles = fact.officialMiles
    ? Number(fact.officialMiles)
    : kmToMiles(Number(fact.value))
  return (
    <>
      {milesUnit(miles)} (<span>{fact.value}</span> km)
    </>
  )
}

function FactValue({ fact }: { fact: CircuitFact }) {
  if (fact.missing) {
    return (
      <div className="text-muted-foreground text-sm font-medium sm:text-base">
        {fact.value}
      </div>
    )
  }
  const inKm = fact.unit === "km" && Number.isFinite(Number(fact.value))
  const figure = (
    <div className="text-lg font-bold sm:text-xl lg:text-3xl">
      {inKm ? (
        <>
          <span className="u-km">{fact.value}</span>
          <span className="u-mi">{milesFigure(fact)}</span>
        </>
      ) : (
        fact.value
      )}
    </div>
  )
  if (!fact.unit) return figure
  return (
    <div className="flex items-baseline gap-1">
      {figure}
      <div className="text-muted-foreground text-xs sm:text-sm">
        {inKm ? (
          <>
            <span className="u-km">
              km ({milesFigure(fact)} {milesUnit(Number(milesFigure(fact)))})
            </span>
            <span className="u-mi">
              <MilesUnit fact={fact} />
            </span>
          </>
        ) : (
          fact.unit
        )}
      </div>
    </div>
  )
}

interface TrackOverviewProps {
  circuit: NonNullable<RaceWithDetails["circuit"]>
  seriesSlug?: string | null
  raceName?: string | null
  season?: number | null
  /** The page already shows a published lap length, so add none here. */
  hasPublishedLength?: boolean
}

export function trackOverviewHasData(
  details: CircuitFactDetails | null | undefined,
  options?: { seriesSlug?: string | null; raceName?: string | null }
): boolean {
  return circuitFacts({ ...options, details }).length > 0
}

export function TrackOverview({
  circuit,
  seriesSlug,
  raceName,
  season,
  hasPublishedLength
}: TrackOverviewProps) {
  const facts = circuitFacts({
    seriesSlug,
    raceName,
    circuitName: circuit.name,
    season,
    details: circuit.details,
    hasPublishedLength
  })
  if (facts.length === 0) return null
  const notes = [...new Set(facts.map(fact => fact.note).filter(Boolean))]

  return (
    <Card className="overflow-hidden" data-circuit-facts="">
      <CardHeader className="p-3 sm:p-4 lg:p-6">
        <CardTitle className="text-base sm:text-lg lg:text-xl">
          Track Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-3 sm:space-y-4 sm:p-4 lg:space-y-6 lg:p-6">
        <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:gap-4">
          {facts.map((fact, index) => (
            <div
              key={fact.label}
              className={cn(
                "space-y-1 sm:space-y-1.5 lg:space-y-2",
                // An odd last fact takes the whole row, so no cell is empty.
                facts.length % 2 === 1 &&
                  index === facts.length - 1 &&
                  "col-span-2"
              )}
            >
              <div className="text-muted-foreground text-xs sm:text-sm">
                {fact.label}
              </div>
              <FactValue fact={fact} />
            </div>
          ))}
        </div>
        {notes.map(note => (
          <p key={note} className="text-muted-foreground text-xs sm:text-sm">
            {note}
          </p>
        ))}
      </CardContent>
    </Card>
  )
}
