import "@/app/global-styles"
import { getRacesAction } from "@/actions/db/races-actions"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { RaceTrail } from "@/components/races/race-trail"
import { raceMapRaces } from "@/lib/race-map-races"
import { raceMapTrail } from "@/lib/race-trail"
import { MapView } from "./_components/map-view"

export const revalidate = 3600

export default async function RacesMapPage() {
  const { data: races, isSuccess } = await getRacesAction()
  const mapRaces = raceMapRaces(races ?? [], new Date())

  return (
    <div className="space-y-6">
      <PageContainer>
        <RaceTrail items={raceMapTrail} />
        <PageIntro
          title="Race Locations"
          lede="Current and upcoming races on an interactive world map"
        />
      </PageContainer>

      {isSuccess ? (
        <MapView races={mapRaces} />
      ) : (
        <PageContainer>
          <p className="text-destructive">Failed to load races</p>
        </PageContainer>
      )}
    </div>
  )
}
