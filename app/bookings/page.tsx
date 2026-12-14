"use server"

import { getAuthedUserId } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getUserFlightBookingsAction } from "@/actions/db/flight-bookings-actions"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { BookingsList } from "./_components/bookings-list"

export default async function BookingsPage() {
  const userId = await getAuthedUserId()

  if (!userId) {
    redirect("/login")
  }

  const bookingsResult = await getUserFlightBookingsAction(userId)
  if (!bookingsResult.isSuccess) {
    throw new Error("Failed to fetch bookings")
  }

  return (
    <PageContainer className="pb-section">
      <PageIntro title="My Bookings" />
      <BookingsList bookings={bookingsResult.data} userId={userId} />
    </PageContainer>
  )
}
