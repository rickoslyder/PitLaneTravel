"use server"

import { db } from "@/db/db"
import { ticketPackagesTable, ticketsTable } from "@/db/schema"
import { cachedPublicRead, PUBLIC_CACHE_TAGS } from "@/lib/public-cache"
import { eq } from "drizzle-orm"
import { isBuildPhase } from "@/lib/build-query-cache"
import { loaderFailure } from "@/lib/data-loader-error"

const loadCachedRaceHasTicketListings = cachedPublicRead(
  async (raceId: string): Promise<boolean> => {
    const [tickets, packages] = await Promise.all([
      db
        .select({ id: ticketsTable.id })
        .from(ticketsTable)
        .where(eq(ticketsTable.raceId, raceId))
        .limit(1),
      db
        .select({ id: ticketPackagesTable.id })
        .from(ticketPackagesTable)
        .where(eq(ticketPackagesTable.raceId, raceId))
        .limit(1)
    ])
    return tickets.length > 0 || packages.length > 0
  },
  ["public", "race-has-ticket-listings"],
  { tags: [PUBLIC_CACHE_TAGS.tickets] }
)

const loadCachedRaceIdsWithTicketListings = cachedPublicRead(
  async (): Promise<string[]> => {
    const [ticketRows, packageRows] = await Promise.all([
      db.selectDistinct({ raceId: ticketsTable.raceId }).from(ticketsTable),
      db
        .selectDistinct({ raceId: ticketPackagesTable.raceId })
        .from(ticketPackagesTable)
    ])
    const ids = new Set<string>()
    for (const row of ticketRows) ids.add(row.raceId)
    for (const row of packageRows) ids.add(row.raceId)
    return [...ids]
  },
  ["public", "race-ids-with-ticket-listings"],
  { tags: [PUBLIC_CACHE_TAGS.tickets] }
)

/**
 * Whether this race has any ticket or package row.
 * Selects only primary keys so a missing package_type column cannot 500 the race page.
 * On a query failure at request time, returns true so the hero keeps Find
 * tickets. During `next build` a failed read throws instead, so a build never
 * publishes a hero that skipped the lookup.
 */
export async function raceHasTicketListingsAction(
  raceId: string
): Promise<boolean> {
  try {
    return await loadCachedRaceHasTicketListings(raceId)
  } catch (error) {
    console.error("Error checking ticket listings:", error)
    if (isBuildPhase()) throw loaderFailure("raceHasTicketListingsAction", error)
    return true
  }
}

/**
 * Race ids that have at least one ticket or package row.
 * Null when the lookup fails at request time, so a calendar keeps its details
 * button instead of labelling every race ticketed or empty. During
 * `next build` a failed read throws instead.
 */
export async function listRaceIdsWithTicketListingsAction(): Promise<
  string[] | null
> {
  try {
    return await loadCachedRaceIdsWithTicketListings()
  } catch (error) {
    console.error("Error listing races with ticket rows:", error)
    if (isBuildPhase()) {
      throw loaderFailure("listRaceIdsWithTicketListingsAction", error)
    }
    return null
  }
}

const loadCachedTicketRowStates = cachedPublicRead(
  async () =>
    db
      .select({
        raceId: ticketsTable.raceId,
        availability: ticketsTable.availability,
        resellerUrl: ticketsTable.resellerUrl
      })
      .from(ticketsTable),
  ["public", "ticket-row-states"],
  { tags: [PUBLIC_CACHE_TAGS.tickets] }
)

/**
 * Availability and seller link of every stored ticket row, grouped by race,
 * for the calendar's Availability filter. Null when the lookup fails at
 * request time. During `next build` a failed read throws instead.
 */
export async function listTicketRowStatesByRaceAction(): Promise<Record<
  string,
  { availability: string; resellerUrl: string }[]
> | null> {
  try {
    const byRace: Record<
      string,
      { availability: string; resellerUrl: string }[]
    > = {}
    for (const { raceId, ...row } of await loadCachedTicketRowStates()) {
      ;(byRace[raceId] ??= []).push(row)
    }
    return byRace
  } catch (error) {
    console.error("Error listing ticket row states:", error)
    if (isBuildPhase()) {
      throw loaderFailure("listTicketRowStatesByRaceAction", error)
    }
    return null
  }
}
