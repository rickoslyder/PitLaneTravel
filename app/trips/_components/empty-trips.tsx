"use client"

import { PageContainer } from "@/components/design/page-intro"
import { EmptyPlaceholder } from "@/components/ui/empty-placeholder"

interface EmptyTripsProps {
  error?: string
}

export function EmptyTrips({ error }: EmptyTripsProps) {
  if (error) {
    return (
      <PageContainer className="py-section">
        <EmptyPlaceholder>
          <EmptyPlaceholder.Icon name="warning" />
          <h1 className="text-h1 text-foreground mt-6 font-bold">
            Error Loading Trips
          </h1>
          <EmptyPlaceholder.Description>{error}</EmptyPlaceholder.Description>
        </EmptyPlaceholder>
      </PageContainer>
    )
  }

  return (
    <PageContainer className="py-section">
      <EmptyPlaceholder>
        <EmptyPlaceholder.Icon name="calendar" />
        <h1 className="text-h1 text-foreground mt-6 font-bold">No Trips Yet</h1>
        <EmptyPlaceholder.Description>
          Start planning your F1 adventure by browsing races and creating a trip
          plan.
        </EmptyPlaceholder.Description>
        <EmptyPlaceholder.Button href="/races">
          Browse Races
        </EmptyPlaceholder.Button>
      </EmptyPlaceholder>
    </PageContainer>
  )
}
