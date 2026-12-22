/**
 * Visibility rules for race page tabs. Hidden tabs stay off the tab list
 * so an empty Information panel, placeholder session labels, or a
 * "0 reviews" summary is not shown.
 */

export const DEFAULT_RACE_TAB = "info"

export const RACE_TAB_ORDER = [
  "info",
  "tickets",
  "travel",
  "schedule",
  "reviews",
  "itinerary"
] as const

export const CORE_RACE_TABS = ["tickets", "travel"] as const

export const OPTIONAL_RACE_TABS = ["schedule", "reviews", "itinerary"] as const

/** Activity names used as the same placeholder list on many circuits. */
export const GENERIC_ITINERARY_NAMES = new Set([
  "city walking tour",
  "karting experience",
  "local food tour",
  "motorsport mall",
  "racing museum"
])

const CLOCK_TIME = /\b\d{1,2}:\d{2}(?::\d{2})?\b/
const ISO_TIME = /T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?$/i

export type RaceScheduleSession = {
  startTime?: Date | string | null
  start_time?: Date | string | null
  time?: string | null
  session_time?: string | null
}

export type RaceItineraryItem = {
  name?: string | null
}

export function sessionHasRealTime(
  session: RaceScheduleSession | null | undefined
): boolean {
  if (!session) return false
  const value =
    session.startTime ??
    session.start_time ??
    session.time ??
    session.session_time
  return valueHasRealTime(value)
}

function valueHasRealTime(value: Date | string | null | undefined): boolean {
  if (value instanceof Date) {
    return !Number.isNaN(value.getTime())
  }
  if (typeof value !== "string") return false
  const trimmed = value.trim()
  if (!trimmed || trimmed === "-") return false
  if (/check organi[sz]er|not yet published/i.test(trimmed)) return false
  if (CLOCK_TIME.test(trimmed) || ISO_TIME.test(trimmed)) {
    const asDate = Date.parse(trimmed)
    if (!Number.isNaN(asDate)) return true
    // Bare clock times such as "13:30" or "1:30 PM" are still real times.
    return CLOCK_TIME.test(trimmed)
  }
  return false
}

export function scheduleTabHasData(
  sessions: readonly RaceScheduleSession[] | null | undefined
): boolean {
  return (sessions ?? []).some(sessionHasRealTime)
}

export function isRealItineraryItem(
  item: RaceItineraryItem | null | undefined
): boolean {
  const name = item?.name?.trim()
  if (!name) return false
  return !GENERIC_ITINERARY_NAMES.has(name.toLowerCase())
}

export function itineraryTabHasData(
  items: readonly RaceItineraryItem[] | null | undefined
): boolean {
  return (items ?? []).some(isRealItineraryItem)
}

export function reviewsTabHasData(count: number | null | undefined): boolean {
  return (count ?? 0) > 0
}

export type RaceTabVisibilityInput = {
  scheduleSessions?: readonly RaceScheduleSession[] | null
  itineraryItems?: readonly RaceItineraryItem[] | null
  reviewCount?: number | null
  infoHasData?: boolean | null
  /** True when the page has a "times not announced yet" note to show. */
  hasScheduleNotice?: boolean | null
}

export function isRaceTabVisible(
  tab: string,
  input: RaceTabVisibilityInput = {}
): boolean {
  if (tab === "info") return input.infoHasData !== false
  if ((CORE_RACE_TABS as readonly string[]).includes(tab)) return true
  if (tab === "schedule") {
    return (
      scheduleTabHasData(input.scheduleSessions) ||
      Boolean(input.hasScheduleNotice)
    )
  }
  if (tab === "itinerary") return itineraryTabHasData(input.itineraryItems)
  if (tab === "reviews") return reviewsTabHasData(input.reviewCount)
  return false
}

export function firstVisibleRaceTab(
  input: RaceTabVisibilityInput = {}
): string {
  for (const tab of RACE_TAB_ORDER) {
    if (isRaceTabVisible(tab, input)) return tab
  }
  return "tickets"
}

export function resolveRaceTab(
  requested: string | null | undefined,
  input: RaceTabVisibilityInput = {}
): string {
  if (requested && isRaceTabVisible(requested, input)) {
    return requested
  }
  return firstVisibleRaceTab(input)
}

/**
 * Update the `tab` query with history.replaceState only. A Next.js soft
 * navigation re-applies generateMetadata and can leave a second canonical
 * link in the document.
 */
export function replaceRaceTabQuery(tab: string): void {
  if (typeof window === "undefined") return
  const params = new URLSearchParams(window.location.search)
  params.set("tab", tab)
  const query = params.toString()
  window.history.replaceState(
    window.history.state,
    "",
    `${window.location.pathname}${query ? `?${query}` : ""}`
  )
}
