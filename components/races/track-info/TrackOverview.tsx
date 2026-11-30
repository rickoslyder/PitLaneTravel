import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { kmToMilesText } from "@/lib/format-distance"
import { circuitFacts, type CircuitFactDetails } from "@/lib/circuit-facts"
import { RaceWithDetails } from "@/types/race"

interface TrackOverviewProps {
  circuit: NonNullable<RaceWithDetails["circuit"]>
  seriesSlug?: string | null
  raceName?: string | null
}

export function trackOverviewHasData(
  details: CircuitFactDetails | null | undefined,
  options?: { seriesSlug?: string | null; raceName?: string | null }
): boolean {
  return (
    circuitFacts({
      seriesSlug: options?.seriesSlug,
      raceName: options?.raceName,
      details
    }).length > 0
  )
}

export function TrackOverview({
  circuit,
  seriesSlug,
  raceName
}: TrackOverviewProps) {
  const facts = circuitFacts({
    seriesSlug,
    raceName,
    details: circuit.details
  })
  if (facts.length === 0) return null

  return (
    <Card className="overflow-hidden" data-circuit-facts="">
      <CardHeader className="p-3 sm:p-4 lg:p-6">
        <CardTitle className="text-base sm:text-lg lg:text-xl">
          Track Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-3 sm:space-y-4 sm:p-4 lg:space-y-6 lg:p-6">
        <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:gap-4">
          {facts.map(fact => (
            <div
              key={fact.label}
              className="space-y-1 sm:space-y-1.5 lg:space-y-2"
            >
              <div className="text-muted-foreground text-xs sm:text-sm">
                {fact.label}
              </div>
              {fact.unit === "km" && fact.km ? (
                <div className="flex items-baseline gap-1">
                  <div className="text-lg font-bold sm:text-xl lg:text-3xl">
                    {fact.value}
                  </div>
                  <div className="text-muted-foreground text-xs sm:text-sm">
                    km ({kmToMilesText(fact.km)} mi)
                  </div>
                </div>
              ) : fact.unit ? (
                <div className="flex items-baseline gap-1">
                  <div className="text-lg font-bold sm:text-xl lg:text-3xl">
                    {fact.value}
                  </div>
                  <div className="text-muted-foreground text-xs sm:text-sm">
                    {fact.unit}
                  </div>
                </div>
              ) : (
                <div className="text-lg font-bold sm:text-xl lg:text-3xl">
                  {fact.value}
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
