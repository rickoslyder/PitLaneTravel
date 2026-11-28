"use server"

import "@/app/global-styles"
import { getRacesAction } from "@/actions/db/races-actions"
import { RaceTrail } from "@/components/races/race-trail"
import { raceMapRaces } from "@/lib/race-map-races"
import { raceMapTrail } from "@/lib/race-trail"
import { MapView } from "./_components/map-view"

export default async function RacesMapPage() {
  const { data: races, isSuccess } = await getRacesAction()
  const mapRaces = raceMapRaces(races ?? [], new Date())

  return (
    <div className="space-y-6">
      <div className="p-6">
        <RaceTrail items={raceMapTrail} />
        <h1 className="text-3xl font-bold tracking-tight">Race Locations</h1>
        <p className="text-muted-foreground">
          Current and upcoming races on an interactive world map
        </p>
      </div>

      {isSuccess ? (
        <MapView races={mapRaces} />
      ) : (
        <div className="px-6">
          <p className="text-destructive">Failed to load races</p>
        </div>
      )}
    </div>
  )
}
