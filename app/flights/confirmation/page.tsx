"use server"

import { PageContainer } from "@/components/design/page-intro"
import { getAuthedUserId } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getFlightBookingByIdAction } from "@/actions/db/flight-bookings-actions"
import { BookingConfirmationPage } from "@/components/races/travel/BookingConfirmationPage"

interface FlightConfirmationPageProps {
  searchParams: Promise<{
    bookingId?: string
  }>
}

export default async function FlightConfirmationPage({
  searchParams
}: FlightConfirmationPageProps) {
  const resolvedSearchParams = await searchParams
  const userId = await getAuthedUserId()

  if (!userId) {
    redirect("/login")
  }

  if (!resolvedSearchParams.bookingId) {
    redirect("/flights")
  }

  const result = await getFlightBookingByIdAction(
    resolvedSearchParams.bookingId
  )

  if (!result.isSuccess || !result.data) {
    redirect("/flights")
  }

  return (
    <PageContainer className="py-8">
      <BookingConfirmationPage booking={result.data} />
    </PageContainer>
  )
}
