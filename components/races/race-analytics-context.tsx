"use client"

import { createContext, useContext, type ReactNode } from "react"

/** Race identifiers a descendant can attach to its analytics events. */
export type RaceAnalyticsValue = {
  race_slug?: string
  series?: string
}

const RaceAnalyticsContext = createContext<RaceAnalyticsValue>({})

export function RaceAnalyticsProvider({
  value,
  children
}: {
  value: RaceAnalyticsValue
  children: ReactNode
}) {
  return (
    <RaceAnalyticsContext.Provider value={value}>
      {children}
    </RaceAnalyticsContext.Provider>
  )
}

export function useRaceAnalytics(): RaceAnalyticsValue {
  return useContext(RaceAnalyticsContext)
}
