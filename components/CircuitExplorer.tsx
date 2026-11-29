"use client"

import { useState } from "react"
import { RaceWithCircuitAndSeries } from "@/types/database"
import { CircuitCard } from "./_components/circuit-card"
import { CircuitSelector } from "./_components/circuit-selector"
import { CircuitExplorerHeader } from "./_components/circuit-explorer-header"

export default function CircuitExplorer({
  races,
  historyHrefByRaceId
}: {
  races: RaceWithCircuitAndSeries[]
  historyHrefByRaceId?: Record<string, string>
}) {
  const [selectedRace, setSelectedRace] =
    useState<RaceWithCircuitAndSeries | null>(races[0] ?? null)

  if (!selectedRace) {
    return null
  }

  return (
    <section
      className="bg-muted/60 py-section mt-20"
      aria-labelledby="circuit-explorer-title"
    >
      <div className="max-w-page px-gutter mx-auto w-full">
        <div className="home-rise">
          <CircuitExplorerHeader />

          <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2">
            {/* Circuit selector appears first on mobile */}
            <div className="md:hidden">
              <CircuitSelector
                races={races}
                selectedRace={selectedRace}
                onSelectRace={setSelectedRace}
              />
            </div>

            <div key={selectedRace.id} className="home-rise">
              <CircuitCard
                race={selectedRace}
                historyHref={historyHrefByRaceId?.[selectedRace.id]}
              />
            </div>

            {/* Circuit selector appears on the right on larger screens */}
            <div className="hidden md:block">
              <CircuitSelector
                races={races}
                selectedRace={selectedRace}
                onSelectRace={setSelectedRace}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
