"use server"

import { db } from "@/db/db"
import { circuitLocationsTable, circuitsTable, racesTable, seriesTable, supportingSeriesTable } from "@/db/schema"
import { ActionState } from "@/types"
import { RaceWithCircuitAndSeries } from "@/types/database"
import { and, eq, gte, inArray, lte, ne, sql } from "drizzle-orm"
import { InsertRace, SelectRace } from "@/db/schema/races-schema"
import { AuthError, requireAdmin } from "@/lib/auth"
import type { CircuitRaceCandidate } from "@/lib/circuit-race-links"
import { sanitizeCircuitLocations } from "@/lib/circuit-location-sanitize"
import { deriveRaceStatus } from "@/lib/race-status"
import { describeRaceUniqueViolation } from "@/lib/race-unique-violation"
import { applyIndycar2027Overlay } from "@/lib/indycar-2027-weekends"
import { buildOnce, rowsForParent } from "@/lib/build-query-cache"
import { allowsEmptyCircuitStore } from "@/lib/disposable-ci-database"
import {
  cachedPublicRead,
  EmptyPublicReadError,
  PUBLIC_CACHE_TAGS,
  revalidatePublicPaths,
  revalidatePublicTags
} from "@/lib/public-cache"
import type { RaceStatusValue } from "@/services/providers/types"
import { loaderFailure, loaderFailureInBuild } from "@/lib/data-loader-error"

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function isUuid(value: string): boolean {
  return UUID_RE.test(value)
}

function revalidateRaceCaches() {
  revalidatePublicTags(
    PUBLIC_CACHE_TAGS.races,
    PUBLIC_CACHE_TAGS.hubCircuits,
    PUBLIC_CACHE_TAGS.seriesCalendar,
    PUBLIC_CACHE_TAGS.packagesAvailability,
    PUBLIC_CACHE_TAGS.sitemap
  )
  revalidatePublicPaths("/sitemap.xml")
}


function presentSeries(
  series: {
    id: string | null
    name: string | null
    short_name: string | null
    slug: string | null
    event_noun: string | null
    accent_color: string | null
  } | null
): RaceWithCircuitAndSeries["series"] {
  if (
    !series?.id ||
    !series.name ||
    !series.short_name ||
    !series.slug ||
    !series.event_noun
  ) {
    return null
  }
  return {
    id: series.id,
    name: series.name,
    short_name: series.short_name,
    slug: series.slug,
    event_noun: series.event_noun,
    accent_color: series.accent_color
  }
}

function projectRaceReadStatus(
  race: {
    status: RaceStatusValue
    date: Date
    weekend_start: Date | null
    weekend_end: Date | null
  },
  now: Date
): RaceStatusValue {
  return deriveRaceStatus(
    {
      status: race.status,
      date: race.date,
      weekendStart: race.weekend_start,
      weekendEnd: race.weekend_end
    },
    now
  )
}

export async function getRacesAction(filters?: {
  year?: number
  startDate?: string
  endDate?: string
  /** Series slug, e.g. "f1", "motogp". Omit for all series. */
  series?: string
  /** One circuit's races, across every series. */
  circuitId?: string
  /** Exclude races with status "cancelled" (e.g. for "upcoming" surfaces). */
  excludeCancelled?: boolean
}): Promise<ActionState<RaceWithCircuitAndSeries[]>> {
  try {
    const data = await loadCachedRaces(
      filters?.year ?? null,
      filters?.startDate ?? null,
      filters?.endDate ?? null,
      filters?.series ?? null,
      filters?.circuitId ?? null,
      Boolean(filters?.excludeCancelled)
    )
    return {
      isSuccess: true,
      message: "Races retrieved successfully",
      data
    }
  } catch (error) {
    console.error("[Races] Error getting races:", error)
    return loaderFailureInBuild(
      "getRacesAction",
      error,
      "Failed to get races"
    )
  }
}

export async function getRaceByIdAction(id: string): Promise<ActionState<RaceWithCircuitAndSeries>> {
  if (!isUuid(id)) {
    return { isSuccess: false, message: "Invalid race id" }
  }

  try {
    console.log("[Races] Getting race by ID:", id)
    const race = await loadCachedRaceById(id)

    if (!race) {
      console.log("[Races] No race found with ID:", id)
      return {
        isSuccess: false,
        message: "Race not found"
      }
    }

    return {
      isSuccess: true,
      message: "Race retrieved successfully",
      data: race
    }
  } catch (error) {
    console.error("[Races] Error getting race:", error)
    console.error("[Races] Error name:", error instanceof Error ? error.name : "Unknown")
    console.error("[Races] Error message:", error instanceof Error ? error.message : "Unknown")
    console.error("[Races] Error stack:", error instanceof Error ? error.stack : "Unknown")
    throw loaderFailure("getRaceByIdAction", error)
  }
}

const loadCachedRaceById = cachedPublicRead(
  async (id: string): Promise<RaceWithCircuitAndSeries | null> => {
    const raceRead = db
      .select({
        id: racesTable.id,
        circuit_id: racesTable.circuitId,
        series_id: racesTable.seriesId,
        series: {
          id: seriesTable.id,
          name: seriesTable.name,
          short_name: seriesTable.shortName,
          slug: seriesTable.slug,
          event_noun: seriesTable.eventNoun,
          accent_color: seriesTable.accentColor
        },
        name: racesTable.name,
        date: racesTable.date,
        season: racesTable.season,
        round: racesTable.round,
        planned_round: racesTable.plannedRound,
        country: racesTable.country,
        description: racesTable.description,
        cancellation_reason: racesTable.cancellationReason,
        weekend_start: racesTable.weekendStart,
        weekend_end: racesTable.weekendEnd,
        status: racesTable.status,
        slug: racesTable.slug,
        is_sprint_weekend: racesTable.isSprintWeekend,
        openf1_meeting_key: racesTable.openf1MeetingKey,
        openf1_session_key: racesTable.openf1SessionKey,
        created_at: racesTable.createdAt,
        updated_at: racesTable.updatedAt,
        circuit: {
          id: circuitsTable.id,
          name: circuitsTable.name,
          country: circuitsTable.country,
          location: circuitsTable.location,
          latitude: circuitsTable.latitude,
          longitude: circuitsTable.longitude,
          image_url: circuitsTable.imageUrl,
          track_map_url: circuitsTable.trackMapUrl,
          openf1_key: circuitsTable.openf1Key,
          openf1_short_name: circuitsTable.openf1ShortName,
          timezone_id: circuitsTable.timezoneId,
          timezone_name: circuitsTable.timezoneName,
          website_url: circuitsTable.websiteUrl,
          created_at: circuitsTable.createdAt,
          updated_at: circuitsTable.updatedAt
        }
      })
      .from(racesTable)
      .leftJoin(circuitsTable, eq(racesTable.circuitId, circuitsTable.id))
      .leftJoin(seriesTable, eq(racesTable.seriesId, seriesTable.id))
      .where(eq(racesTable.id, id))
      .limit(1)

    // Both reads need only the id, so they run together. A query builder
    // starts when it is awaited.
    const [races, supportingSeries] = await Promise.all([
      raceRead,
      db
        .select()
        .from(supportingSeriesTable)
        .where(eq(supportingSeriesTable.raceId, id))
    ])

    if (!races || races.length === 0) {
      return null
    }

    const race = races[0]

    console.log("[Races] Race found successfully")
    const now = new Date()
    return applyIndycar2027Overlay({
      ...race,
      date: race.date.toISOString(),
      created_at: race.created_at.toISOString(),
      updated_at: race.updated_at.toISOString(),
      weekend_start: race.weekend_start?.toISOString() || null,
      weekend_end: race.weekend_end?.toISOString() || null,
      status: projectRaceReadStatus(race, now),
      series: presentSeries(race.series),
      circuit: race.circuit ? {
        ...race.circuit,
        latitude: Number(race.circuit.latitude),
        longitude: Number(race.circuit.longitude),
        created_at: race.circuit.created_at.toISOString(),
        updated_at: race.circuit.updated_at.toISOString(),
        website_url: race.circuit.website_url
      } : null,
      supporting_series: supportingSeries.map(item => ({
        ...item,
        created_at: item.createdAt.toISOString(),
        updated_at: item.updatedAt.toISOString(),
        start_time: item.startTime?.toISOString() || null,
        end_time: item.endTime?.toISOString() || null,
        race_id: item.raceId,
        openf1_session_key: item.openf1SessionKey
      }))
    })
  },
  ["public", "race-by-id"],
  {
    tags: [
      PUBLIC_CACHE_TAGS.races,
      PUBLIC_CACHE_TAGS.circuits,
      PUBLIC_CACHE_TAGS.series
    ]
  }
)

export async function deleteRaceAction(id: string): Promise<ActionState<void>> {
    try {
    await requireAdmin()
        await db.delete(racesTable).where(eq(racesTable.id, id))
        revalidateRaceCaches()
        return {
            isSuccess: true,
            message: "Race deleted successfully",
            data: undefined
        }
    } catch (error) {
        console.error("Error deleting race:", error)
        return {
            isSuccess: false,
            message: "Failed to delete race"
        }
    }
}

export async function createRaceAction(
  data: {
    name: string
    date: Date
    season: number
    round: number
    plannedRound?: number | null
    country: string
    circuitId: string
    /** Championship this race belongs to. Defaults to Formula 1 when omitted. */
    seriesId?: string | null
    description?: string | null
    cancellationReason?: string | null
    weekendStart?: Date | null
    weekendEnd?: Date | null
    status: "in_progress" | "upcoming" | "completed" | "cancelled"
    isSprintWeekend: boolean
    openf1MeetingKey?: number | null
    openf1SessionKey?: number | null
  }
): Promise<ActionState<SelectRace>> {
  try {
    await requireAdmin()

    // races.series_id is NOT NULL; fall back to Formula 1 for callers that predate the
    // multi-series schema rather than failing with a not-null violation.
    let seriesId = data.seriesId
    if (!seriesId) {
      const [f1] = await db
        .select({ id: seriesTable.id })
        .from(seriesTable)
        .where(eq(seriesTable.slug, "f1"))
        .limit(1)
      if (!f1) {
        return {
          isSuccess: false,
          message: "No series found — seed the series table before creating races."
        }
      }
      seriesId = f1.id
    }

    const [newRace] = await db
      .insert(racesTable)
      .values({ ...data, seriesId })
      .returning()
    revalidateRaceCaches()
    return {
      isSuccess: true,
      message: "Race created successfully",
      data: newRace
    }
  } catch (error) {
    if (error instanceof AuthError) {
      return { isSuccess: false, message: error.message }
    }
    const conflict = describeRaceUniqueViolation(error, {
      operation: "create",
      round: data.round
    })
    if (conflict) {
      return { isSuccess: false, message: conflict }
    }
    console.error("Error creating race:", error)
    return { isSuccess: false, message: "Failed to create race" }
  }
}

export async function updateRaceAction(
  id: string,
  data: Partial<{
    name: string
    date: Date
    season: number
    round: number
    plannedRound?: number | null
    country: string
    circuitId: string
    description?: string | null
    cancellationReason?: string | null
    weekendStart?: Date | null
    weekendEnd?: Date | null
    status: "in_progress" | "upcoming" | "completed" | "cancelled"
    isSprintWeekend: boolean
    openf1MeetingKey?: number | null
    openf1SessionKey?: number | null
  }>
): Promise<ActionState<SelectRace>> {
  try {
    await requireAdmin()
    const [updatedRace] = await db
      .update(racesTable)
      .set(data)
      .where(eq(racesTable.id, id))
      .returning()

    revalidateRaceCaches()
    return {
      isSuccess: true,
      message: "Race updated successfully",
      data: updatedRace
    }
  } catch (error) {
    if (error instanceof AuthError) {
      return { isSuccess: false, message: error.message }
    }
    const conflict = describeRaceUniqueViolation(error, {
      operation: "update",
      round: data.round
    })
    if (conflict) {
      return { isSuccess: false, message: conflict }
    }
    console.error("Error updating race:", error)
    return { isSuccess: false, message: "Failed to update race" }
  }
}

export async function getRaceBySlugAction(slug: string): Promise<ActionState<RaceWithCircuitAndSeries>> {
  try {
    console.log("[Races] Getting race by slug:", slug)
    const race = await loadCachedRaceBySlug(slug)

    if (!race) {
      console.log("[Races] No race found with slug:", slug)
      return {
        isSuccess: false,
        message: "Race not found"
      }
    }

    return {
      isSuccess: true,
      message: "Race retrieved successfully",
      data: race
    }
  } catch (error) {
    console.error("[Races] Error getting race:", error)
    console.error("[Races] Error name:", error instanceof Error ? error.name : "Unknown")
    console.error("[Races] Error message:", error instanceof Error ? error.message : "Unknown")
    console.error("[Races] Error stack:", error instanceof Error ? error.stack : "Unknown")
    throw loaderFailure("getRaceBySlugAction", error)
  }
}

/** Slim rows used to link a circuit's grandstand guide to its next open race. */
export async function getRacesAtCircuitAction(
  circuitId: string
): Promise<ActionState<CircuitRaceCandidate[]>> {
  try {
    const rows = await loadCachedRacesAtCircuit(circuitId)

    return {
      isSuccess: true,
      message: "Races at circuit retrieved successfully",
      data: rows
    }
  } catch (error) {
    console.error("Error getting races at circuit:", error)
    throw loaderFailure("getRacesAtCircuitAction", error)
  }
}

async function queryRaces(
  year: number | null,
  startDate: string | null,
  endDate: string | null,
  series: string | null,
  circuitId: string | null,
  excludeCancelled: boolean
): Promise<RaceWithCircuitAndSeries[]> {
  const races = await db
    .select({
      id: racesTable.id,
      circuit_id: racesTable.circuitId,
      series_id: racesTable.seriesId,
      series: {
        id: seriesTable.id,
        name: seriesTable.name,
        short_name: seriesTable.shortName,
        slug: seriesTable.slug,
        event_noun: seriesTable.eventNoun,
        accent_color: seriesTable.accentColor
      },
      name: racesTable.name,
      date: racesTable.date,
      season: racesTable.season,
      round: racesTable.round,
      planned_round: racesTable.plannedRound,
      country: racesTable.country,
      description: racesTable.description,
      cancellation_reason: racesTable.cancellationReason,
      weekend_start: racesTable.weekendStart,
      weekend_end: racesTable.weekendEnd,
      status: racesTable.status,
      slug: racesTable.slug,
      is_sprint_weekend: racesTable.isSprintWeekend,
      openf1_meeting_key: racesTable.openf1MeetingKey,
      openf1_session_key: racesTable.openf1SessionKey,
      created_at: racesTable.createdAt,
      updated_at: racesTable.updatedAt,
      circuit: {
        id: circuitsTable.id,
        name: circuitsTable.name,
        country: circuitsTable.country,
        location: circuitsTable.location,
        latitude: circuitsTable.latitude,
        longitude: circuitsTable.longitude,
        image_url: circuitsTable.imageUrl,
        openf1_key: circuitsTable.openf1Key,
        openf1_short_name: circuitsTable.openf1ShortName,
        timezone_id: circuitsTable.timezoneId,
        timezone_name: circuitsTable.timezoneName,
        website_url: circuitsTable.websiteUrl,
        track_map_url: circuitsTable.trackMapUrl,
        created_at: circuitsTable.createdAt,
        updated_at: circuitsTable.updatedAt
      }
    })
    .from(racesTable)
    .leftJoin(circuitsTable, eq(racesTable.circuitId, circuitsTable.id))
    .leftJoin(seriesTable, eq(racesTable.seriesId, seriesTable.id))
    .where(
      and(
        year ? eq(racesTable.season, year) : undefined,
        series ? eq(seriesTable.slug, series) : undefined,
        circuitId ? eq(racesTable.circuitId, circuitId) : undefined,
        startDate ? gte(racesTable.date, new Date(startDate)) : undefined,
        endDate ? lte(racesTable.date, new Date(endDate)) : undefined,
        excludeCancelled ? ne(racesTable.status, "cancelled") : undefined
      )
    )
    .orderBy(racesTable.date)

  const circuitIds = races.filter(r => r.circuit).map(r => r.circuit!.id)
  const raceIds = races.map(r => r.id)
  const [locations, supportingSeries] = await Promise.all([
    circuitIds.length === 0
      ? ([] as (typeof circuitLocationsTable.$inferSelect)[])
      : db
          .select()
          .from(circuitLocationsTable)
          .where(
            sql`${circuitLocationsTable.circuitId} IN (${sql.join(circuitIds, sql`, `)})`
          ),
    raceIds.length === 0
      ? ([] as (typeof supportingSeriesTable.$inferSelect)[])
      : db
          .select()
          .from(supportingSeriesTable)
          .where(
            sql`${supportingSeriesTable.raceId} IN (${sql.join(raceIds, sql`, `)})`
          )
  ])

  const locationsByCircuitId = locations.reduce((acc, location) => {
    if (!acc[location.circuitId]) {
      acc[location.circuitId] = []
    }
    acc[location.circuitId].push(location)
    return acc
  }, {} as Record<string, typeof locations>)

  const seriesByRaceId = supportingSeries.reduce((acc, item) => {
    if (!acc[item.raceId]) {
      acc[item.raceId] = []
    }
    acc[item.raceId].push({
      ...item,
      created_at: item.createdAt.toISOString(),
      updated_at: item.updatedAt.toISOString(),
      start_time: item.startTime?.toISOString() || null,
      end_time: item.endTime?.toISOString() || null,
      race_id: item.raceId,
      openf1_session_key: item.openf1SessionKey
    })
    return acc
  }, {} as Record<string, any[]>)

  const now = new Date()
  return races.map(race => applyIndycar2027Overlay({
    ...race,
    date: race.date.toISOString(),
    created_at: race.created_at.toISOString(),
    updated_at: race.updated_at.toISOString(),
    weekend_start: race.weekend_start?.toISOString() || null,
    weekend_end: race.weekend_end?.toISOString() || null,
    status: projectRaceReadStatus(race, now),
    series: presentSeries(race.series),
    circuit: race.circuit ? {
      ...race.circuit,
      latitude: Number(race.circuit.latitude),
      longitude: Number(race.circuit.longitude),
      created_at: race.circuit.created_at.toISOString(),
      updated_at: race.circuit.updated_at.toISOString(),
      website_url: race.circuit.website_url,
      track_map_url: race.circuit.track_map_url,
      locations: sanitizeCircuitLocations(
        locationsByCircuitId[race.circuit.id] || []
      )
    } : null,
    supporting_series: seriesByRaceId[race.id] || []
  }))
}

const loadCachedRaces = cachedPublicRead(
  async (
    year: number | null,
    startDate: string | null,
    endDate: string | null,
    series: string | null,
    circuitId: string | null,
    excludeCancelled: boolean
  ): Promise<RaceWithCircuitAndSeries[]> => {
    // The whole calendar can never be empty, so an empty answer for it is a
    // failed read: thrown here, it is not kept in the data cache or the build
    // snapshot. Filtered reads (a year, a series, one circuit) can be empty.
    // The disposable, unseeded CI database is the one exception (see
    // lib/disposable-ci-database.ts).
    const wholeCalendar = !(year || startDate || endDate || series || circuitId)
    const requireRows = (rows: RaceWithCircuitAndSeries[]) => {
      if (rows.length === 0 && !allowsEmptyCircuitStore()) {
        throw new EmptyPublicReadError(["public", "races-list"])
      }
      return rows
    }
    const one = async () => {
      const rows = await queryRaces(
        year,
        startDate,
        endDate,
        series,
        circuitId,
        excludeCancelled
      )
      return wholeCalendar ? requireRows(rows) : rows
    }
    // Only the whole calendar and a circuit's share of it come from the build
    // snapshot. Other filters run in SQL.
    if (year || startDate || endDate || series || excludeCancelled) return one()

    const all = async () =>
      requireRows(await queryRaces(null, null, null, null, null, false))
    if (!circuitId) return buildOnce("races:all", all)
    return rowsForParent<RaceWithCircuitAndSeries>({
      key: "races:all",
      parentId: circuitId,
      parentIdOf: race => race.circuit_id,
      loadAll: all,
      loadOne: one
    })
  },
  ["public", "races-list"],
  {
    tags: [
      PUBLIC_CACHE_TAGS.races,
      PUBLIC_CACHE_TAGS.circuits,
      PUBLIC_CACHE_TAGS.circuitTravel,
      PUBLIC_CACHE_TAGS.series
    ]
  }
)

const loadCachedRaceBySlug = cachedPublicRead(
  async (slug: string): Promise<RaceWithCircuitAndSeries | null> => {
    const raceRead = db
      .select({
        id: racesTable.id,
        circuit_id: racesTable.circuitId,
        series_id: racesTable.seriesId,
        series: {
          id: seriesTable.id,
          name: seriesTable.name,
          short_name: seriesTable.shortName,
          slug: seriesTable.slug,
          event_noun: seriesTable.eventNoun,
          accent_color: seriesTable.accentColor
        },
        name: racesTable.name,
        date: racesTable.date,
        season: racesTable.season,
        round: racesTable.round,
        planned_round: racesTable.plannedRound,
        country: racesTable.country,
        description: racesTable.description,
        cancellation_reason: racesTable.cancellationReason,
        weekend_start: racesTable.weekendStart,
        weekend_end: racesTable.weekendEnd,
        status: racesTable.status,
        slug: racesTable.slug,
        is_sprint_weekend: racesTable.isSprintWeekend,
        openf1_meeting_key: racesTable.openf1MeetingKey,
        openf1_session_key: racesTable.openf1SessionKey,
        created_at: racesTable.createdAt,
        updated_at: racesTable.updatedAt,
        circuit: {
          id: circuitsTable.id,
          name: circuitsTable.name,
          country: circuitsTable.country,
          location: circuitsTable.location,
          latitude: circuitsTable.latitude,
          longitude: circuitsTable.longitude,
          image_url: circuitsTable.imageUrl,
          track_map_url: circuitsTable.trackMapUrl,
          openf1_key: circuitsTable.openf1Key,
          openf1_short_name: circuitsTable.openf1ShortName,
          timezone_id: circuitsTable.timezoneId,
          timezone_name: circuitsTable.timezoneName,
          website_url: circuitsTable.websiteUrl,
          created_at: circuitsTable.createdAt,
          updated_at: circuitsTable.updatedAt
        }
      })
      .from(racesTable)
      .leftJoin(circuitsTable, eq(racesTable.circuitId, circuitsTable.id))
      .leftJoin(seriesTable, eq(racesTable.seriesId, seriesTable.id))
      .where(eq(racesTable.slug, slug))
      .limit(1)

    // Both reads need only the slug, so they run together. A query builder
    // starts when it is awaited.
    const [races, supportingSeries] = await Promise.all([
      raceRead,
      db
        .select()
        .from(supportingSeriesTable)
        .where(
          inArray(
            supportingSeriesTable.raceId,
            db
              .select({ id: racesTable.id })
              .from(racesTable)
              .where(eq(racesTable.slug, slug))
          )
        )
    ])

    if (!races || races.length === 0) {
      return null
    }

    const race = races[0]

    console.log("[Races] Race found successfully")
    const now = new Date()
    return applyIndycar2027Overlay({
      ...race,
      date: race.date.toISOString(),
      created_at: race.created_at.toISOString(),
      updated_at: race.updated_at.toISOString(),
      weekend_start: race.weekend_start?.toISOString() || null,
      weekend_end: race.weekend_end?.toISOString() || null,
      status: projectRaceReadStatus(race, now),
      series: presentSeries(race.series),
      circuit: race.circuit ? {
        ...race.circuit,
        latitude: Number(race.circuit.latitude),
        longitude: Number(race.circuit.longitude),
        created_at: race.circuit.created_at.toISOString(),
        updated_at: race.circuit.updated_at.toISOString(),
        website_url: race.circuit.website_url
      } : null,
      supporting_series: supportingSeries.map(item => ({
        ...item,
        created_at: item.createdAt.toISOString(),
        updated_at: item.updatedAt.toISOString(),
        start_time: item.startTime?.toISOString() || null,
        end_time: item.endTime?.toISOString() || null,
        race_id: item.raceId,
        openf1_session_key: item.openf1SessionKey
      }))
    })
  },
  ["public", "race-by-slug"],
  {
    tags: [
      PUBLIC_CACHE_TAGS.races,
      PUBLIC_CACHE_TAGS.circuits,
      PUBLIC_CACHE_TAGS.series
    ]
  }
)

const loadCachedRacesAtCircuit = cachedPublicRead(
  async (circuitId: string): Promise<CircuitRaceCandidate[]> => {
    return db
      .select({
        id: racesTable.id,
        name: racesTable.name,
        slug: racesTable.slug,
        seriesSlug: seriesTable.slug,
        date: racesTable.date,
        status: racesTable.status,
        weekendStart: racesTable.weekendStart,
        weekendEnd: racesTable.weekendEnd
      })
      .from(racesTable)
      .leftJoin(seriesTable, eq(racesTable.seriesId, seriesTable.id))
      .where(eq(racesTable.circuitId, circuitId))
  },
  ["public", "races-at-circuit"],
  { tags: [PUBLIC_CACHE_TAGS.races, PUBLIC_CACHE_TAGS.series] }
)
