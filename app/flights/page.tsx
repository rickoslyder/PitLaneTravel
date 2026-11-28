import { getAuthedUserId } from "@/lib/auth"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { FlightSearchContainer } from "./_components/flight-search-container"
import { getRacesAction } from "@/actions/db/races-actions"
import { isActiveRaceStatus } from "@/lib/race-status"

export const metadata: Metadata = {
  title: "Flight search | PitLane Travel"
}

export default async function FlightsPage() {
  const userId = await getAuthedUserId()
  // if (!userId) redirect("/login")

  const { data: races, isSuccess } = await getRacesAction({
    excludeCancelled: true
  })
  if (!isSuccess || !races) {
    throw new Error("Failed to fetch races")
  }

  const upcomingRaces = races.filter(race => isActiveRaceStatus(race.status))

  return (
    <PageContainer className="pb-section space-y-8">
      <PageIntro
        title="Flight Search"
        lede="Search flights for a race weekend. These prices are here to help you plan. PitLane doesn't sell flights, so you book with the airline or a travel site."
      />

      <FlightSearchContainer races={upcomingRaces} userId={userId} />
    </PageContainer>
  )
}
