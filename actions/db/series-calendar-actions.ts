"use server"

import { db } from "@/db/db"
import { circuitsTable } from "@/db/schema/circuits-schema"
import { racesTable } from "@/db/schema/races-schema"
import { seriesTable } from "@/db/schema/series-schema"
import { ticketPackagesTable } from "@/db/schema/ticket-packages-schema"
import { ticketsTable } from "@/db/schema/tickets-schema"
import {
  cachedPublicRead,
  PUBLIC_CACHE_REVALIDATE_SECONDS,
  PUBLIC_CACHE_TAGS
} from "@/lib/public-cache"
import { deriveRaceStatus } from "@/lib/race-status"
import { applyIndycar2027Overlay } from "@/lib/indycar-2027-weekends"
import type { SeriesCalendarRace } from "@/lib/series-card-image"
import type { ActionState } from "@/types"
import { and, eq, inArray, ne } from "drizzle-orm"
import { loaderFailure } from "@/lib/data-loader-error"
import { isBuildPhase } from "@/lib/build-query-cache"

export type SeriesCalendar = {
  races: SeriesCalendarRace[]
}

/**
 * Card fields for one series. Skips circuit locations and supporting series,
 * which the series grid does not render.
 */
async function querySeriesCalendar(
  slug: string
): Promise<SeriesCalendarRace[]> {
  const rows = await db
    .select({
      id: racesTable.id,
      name: racesTable.name,
      slug: racesTable.slug,
      date: racesTable.date,
      season: racesTable.season,
      country: racesTable.country,
      status: racesTable.status,
      weekendStart: racesTable.weekendStart,
      weekendEnd: racesTable.weekendEnd,
      cancellationReason: racesTable.cancellationReason,
      seriesShortName: seriesTable.shortName,
      seriesSlug: seriesTable.slug,
      seriesAccent: seriesTable.accentColor,
      circuitName: circuitsTable.name,
      circuitLocation: circuitsTable.location,
      circuitCountry: circuitsTable.country,
      circuitImage: circuitsTable.imageUrl,
      circuitTimezone: circuitsTable.timezoneId
    })
    .from(racesTable)
    .innerJoin(seriesTable, eq(racesTable.seriesId, seriesTable.id))
    .leftJoin(circuitsTable, eq(racesTable.circuitId, circuitsTable.id))
    .where(and(eq(seriesTable.slug, slug), ne(racesTable.status, "cancelled")))
    .orderBy(racesTable.date)

  const now = new Date()
  const races: SeriesCalendarRace[] = rows.map(row => applyIndycar2027Overlay({
    id: row.id,
    name: row.name,
    slug: row.slug,
    date: row.date.toISOString(),
    season: row.season,
    country: row.country,
    status: deriveRaceStatus(
      {
        status: row.status,
        date: row.date,
        weekendStart: row.weekendStart,
        weekendEnd: row.weekendEnd
      },
      now
    ),
    weekend_start: row.weekendStart?.toISOString() ?? null,
    weekend_end: row.weekendEnd?.toISOString() ?? null,
    cancellation_reason: row.cancellationReason,
    series: row.seriesShortName
      ? {
          short_name: row.seriesShortName,
          slug: row.seriesSlug,
          accent_color: row.seriesAccent
        }
      : null,
    circuit: row.circuitName
      ? {
          name: row.circuitName,
          location: row.circuitLocation ?? "",
          country: row.circuitCountry ?? "",
          image_url: row.circuitImage,
          timezone_id: row.circuitTimezone
        }
      : null
  }))

  return races
}

const loadCachedSeriesCalendar = cachedPublicRead(
  querySeriesCalendar,
  ["series-calendar"],
  {
    revalidate: PUBLIC_CACHE_REVALIDATE_SECONDS,
    tags: [
      PUBLIC_CACHE_TAGS.seriesCalendar,
      PUBLIC_CACHE_TAGS.races,
      PUBLIC_CACHE_TAGS.circuits,
      PUBLIC_CACHE_TAGS.series
    ]
  }
)

const loadCachedSeriesTicketedRaceIds = cachedPublicRead(
  async (sortedIds: string[]): Promise<string[]> => {
    const [ticketRows, packageRows] = await Promise.all([
      db
        .selectDistinct({ raceId: ticketsTable.raceId })
        .from(ticketsTable)
        .where(inArray(ticketsTable.raceId, sortedIds)),
      db
        .selectDistinct({ raceId: ticketPackagesTable.raceId })
        .from(ticketPackagesTable)
        .where(inArray(ticketPackagesTable.raceId, sortedIds))
    ])
    const ids = new Set<string>()
    for (const row of ticketRows) ids.add(row.raceId)
    for (const row of packageRows) ids.add(row.raceId)
    return [...ids]
  },
  ["public", "series-ticketed-race-ids"],
  { tags: [PUBLIC_CACHE_TAGS.tickets, PUBLIC_CACHE_TAGS.races] }
)

export async function getSeriesCalendarAction(
  slug: string
): Promise<ActionState<SeriesCalendar>> {
  try {
    const races = await loadCachedSeriesCalendar(slug)
    return {
      isSuccess: true,
      message: "Series calendar retrieved",
      data: { races }
    }
  } catch (error) {
    console.error("Error loading series calendar:", error)
    throw loaderFailure("getSeriesCalendarAction", error)
  }
}

/**
 * Null when the lookup fails, so cards keep View Details. That is the
 * documented request-time degradation: during `next build` a failed read
 * throws instead, so a build never publishes cards that skipped the lookup.
 */
export async function listSeriesTicketedRaceIdsAction(
  raceIds: string[]
): Promise<string[] | null> {
  if (raceIds.length === 0) return []
  try {
    const sortedIds = [...new Set(raceIds)].sort()
    return await loadCachedSeriesTicketedRaceIds(sortedIds)
  } catch (error) {
    console.error("Error listing series ticket rows:", error)
    if (isBuildPhase()) {
      throw loaderFailure("listSeriesTicketedRaceIdsAction", error)
    }
    return null
  }
}
