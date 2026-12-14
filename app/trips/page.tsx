"use server"

import { getAuthedUserId } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getUserTripsAction } from "@/actions/db/trips-actions"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { TripCard } from "./_components/trip-card"
import { EmptyTrips } from "./_components/empty-trips"
import AdminCheckWrapper from "./_components/admin-check"

export default async function TripsPage() {
  const userId = await getAuthedUserId()

  if (!userId) {
    redirect("/login")
  }

  const result = await getUserTripsAction(userId)

  if (!result.isSuccess) {
    return <EmptyTrips error={result.message} />
  }

  const trips = result.data

  if (trips.length === 0) {
    return <EmptyTrips />
  }

  return (
    <PageContainer className="pb-section">
      <div className="flex items-center justify-between gap-4">
        <PageIntro
          title="Your Trips"
          lede="Manage and plan your F1 race weekends"
        />
        <AdminCheckWrapper />
      </div>

      <div className="mt-2 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {trips.map(trip => (
          <TripCard key={trip.id} trip={trip} />
        ))}
      </div>
    </PageContainer>
  )
}
