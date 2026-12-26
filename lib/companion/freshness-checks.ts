import {
  RACE_TICKET_STATUS,
  type RaceTicketStatus,
  type RaceTicketStatusEntry
} from "@/data/race-ticket-status"
import { daysBetween, isRealIsoDate, todayIso } from "@/lib/companion/dates"
import { getCompanionDataset } from "@/lib/companion/loader"
import type {
  CompanionDataset,
  RaceCalendarEntry
} from "@/lib/companion/schemas"
import {
  DEFAULT_EXPIRY_WINDOW_DAYS,
  buildStaleReport,
  listCompanionRecords,
  type StaleReport
} from "@/lib/companion/stale-report"
import {
  FORECAST_MAX_USABLE_AGE_HOURS,
  FORECAST_STALE_AFTER_HOURS,
  FX_MAX_USABLE_AGE_HOURS,
  FX_STALE_AFTER_HOURS
} from "@/lib/companion/weather-fx"

/**
 * Freshness checks for the companion layer.
 *
 * One report answers four questions, and marks which items need a human:
 * 1. Companion records past `review_by` or due within the review window.
 * 2. Ticket status rows due for re-verification, passed on-sale dates that
 *    still say "not on sale", and races close to race day.
 * 3. Official source links that no longer resolve. A fetch failure, timeout
 *    or block is "unknown", never "broken"; only 404/410 after the GET
 *    fallback counts as broken.
 * 4. Weather and exchange-rate cache health, or "unknown" if the database
 *    cannot be read.
 *
 * Nothing here sends email, pushes notifications, writes to the database or
 * calls a third-party analytics service. Routine runs log one summary line.
 */

const MS_PER_HOUR = 3_600_000

export type FreshnessPolicy = {
  /** Companion `review_by` window, in days, shared with the stale report. */
  reviewWindowDays: number
  /** Ticket status `checkedOn` rows older than this many days need a recheck. */
  ticketCheckedMaxAgeDays: number
  /** Upcoming races this many days or fewer from race day need a ticket check. */
  raceDayWindowDays: number
  links: {
    /** Hard cap on unique URLs fetched in one run. */
    maxUrlsPerRun: number
    /** Maximum number of links fetched at the same time. */
    concurrency: number
    /** Per-request timeout in milliseconds. */
    timeoutMs: number
    userAgent: string
  }
  cache: {
    weatherStaleAfterHours: number
    weatherMaxUsableAgeHours: number
    fxStaleAfterHours: number
    fxMaxUsableAgeHours: number
  }
}

/** All thresholds for the freshness checks, documented in docs/companion-freshness.md. */
export const FRESHNESS_POLICY: FreshnessPolicy = {
  reviewWindowDays: DEFAULT_EXPIRY_WINDOW_DAYS,
  ticketCheckedMaxAgeDays: 30,
  raceDayWindowDays: 14,
  links: {
    maxUrlsPerRun: 20,
    concurrency: 4,
    timeoutMs: 5000,
    userAgent: "PitLaneTravelLinkCheck/1.0 (+https://www.pitlanetravel.com)"
  },
  cache: {
    weatherStaleAfterHours: FORECAST_STALE_AFTER_HOURS,
    weatherMaxUsableAgeHours: FORECAST_MAX_USABLE_AGE_HOURS,
    fxStaleAfterHours: FX_STALE_AFTER_HOURS,
    fxMaxUsableAgeHours: FX_MAX_USABLE_AGE_HOURS
  }
}

// ---------------------------------------------------------------------------
// Ticket status
// ---------------------------------------------------------------------------

export type TicketStaleCheckItem = {
  race_slug: string
  status: RaceTicketStatus
  checked_on: string
  age_days: number
  max_age_days: number
  needs_human: true
}

export type TicketPassedOnSaleDateItem = {
  race_slug: string
  field: "onSaleDate" | "singleDayOnSaleDate"
  date: string
  days_past: number
  status: RaceTicketStatus
  needs_human: true
}

export type TicketRaceWithinWindowItem = {
  race_slug: string
  race_day: string
  days_until_race: number
  ticket_status: RaceTicketStatus
  checked_on: string
  needs_human: true
}

export type TicketStatusSection = {
  needs_human: boolean
  total_entries: number
  stale_checks: TicketStaleCheckItem[]
  passed_on_sale_dates: TicketPassedOnSaleDateItem[]
  races_within_window: TicketRaceWithinWindowItem[]
}

export function buildTicketStatusSection(input: {
  today: string
  entries: Readonly<Record<string, RaceTicketStatusEntry>>
  raceCalendar: readonly RaceCalendarEntry[]
  policy: FreshnessPolicy
}): TicketStatusSection {
  const { today, entries, raceCalendar, policy } = input
  const staleChecks: TicketStaleCheckItem[] = []
  const passedOnSaleDates: TicketPassedOnSaleDateItem[] = []
  const racesWithinWindow: TicketRaceWithinWindowItem[] = []

  const sortedEntries = Object.entries(entries).sort(([a], [b]) =>
    a.localeCompare(b)
  )
  for (const [raceSlug, entry] of sortedEntries) {
    if (isRealIsoDate(entry.checkedOn)) {
      const ageDays = daysBetween(entry.checkedOn, today)
      if (ageDays > policy.ticketCheckedMaxAgeDays) {
        staleChecks.push({
          race_slug: raceSlug,
          status: entry.status,
          checked_on: entry.checkedOn,
          age_days: ageDays,
          max_age_days: policy.ticketCheckedMaxAgeDays,
          needs_human: true
        })
      }
    }

    const onSaleFields = [
      ["onSaleDate", entry.onSaleDate],
      ["singleDayOnSaleDate", entry.singleDayOnSaleDate]
    ] as const
    for (const [field, date] of onSaleFields) {
      if (
        date &&
        isRealIsoDate(date) &&
        date < today &&
        entry.status !== "on_sale"
      ) {
        passedOnSaleDates.push({
          race_slug: raceSlug,
          field,
          date,
          days_past: daysBetween(date, today),
          status: entry.status,
          needs_human: true
        })
      }
    }
  }

  const raceDays = new Map(
    raceCalendar.map(entry => [entry.race_slug, entry.end])
  )
  for (const [raceSlug, entry] of sortedEntries) {
    const raceDay = raceDays.get(raceSlug)
    if (!raceDay) continue
    const daysUntilRace = daysBetween(today, raceDay)
    if (daysUntilRace < 0 || daysUntilRace > policy.raceDayWindowDays) continue
    racesWithinWindow.push({
      race_slug: raceSlug,
      race_day: raceDay,
      days_until_race: daysUntilRace,
      ticket_status: entry.status,
      checked_on: entry.checkedOn,
      needs_human: true
    })
  }
  racesWithinWindow.sort(
    (a, b) =>
      a.days_until_race - b.days_until_race ||
      a.race_slug.localeCompare(b.race_slug)
  )
  passedOnSaleDates.sort(
    (a, b) =>
      a.race_slug.localeCompare(b.race_slug) || a.field.localeCompare(b.field)
  )

  return {
    needs_human:
      staleChecks.length > 0 ||
      passedOnSaleDates.length > 0 ||
      racesWithinWindow.length > 0,
    total_entries: sortedEntries.length,
    stale_checks: staleChecks,
    passed_on_sale_dates: passedOnSaleDates,
    races_within_window: racesWithinWindow
  }
}

// ---------------------------------------------------------------------------
// Official links
// ---------------------------------------------------------------------------

export type OfficialLinkReference = {
  kind: "companion" | "ticket_status"
  id: string
  field?: string
}

export type OfficialLinkRef = {
  url: string
  referenced_by: OfficialLinkReference[]
}

export type LinkCheckStatus = "ok" | "broken" | "unknown"

export type LinkCheckResult = {
  url: string
  status: LinkCheckStatus
  http_status: number | null
  method: "HEAD" | "GET" | null
  reason: string | null
  checked_at: string
  needs_human: boolean
  referenced_by: OfficialLinkReference[]
}

export type OfficialLinksSection = {
  needs_human: boolean
  total_urls: number
  checked_urls: number
  skipped_urls: number
  skipped_reason: "link_check_disabled" | "max_urls_per_run" | null
  summary: { ok: number; broken: number; unknown: number }
  results: LinkCheckResult[]
}

export type LinkFetch = (input: string, init?: RequestInit) => Promise<Response>

/** Collect every source URL from companion records and ticket status rows. */
export function collectOfficialLinkRefs(
  dataset: CompanionDataset,
  entries: Readonly<Record<string, RaceTicketStatusEntry>>
): OfficialLinkRef[] {
  const byUrl = new Map<string, OfficialLinkRef>()

  const add = (
    url: string | undefined,
    reference: OfficialLinkReference
  ): void => {
    if (!url) return
    const trimmed = url.trim()
    if (!/^https?:\/\//i.test(trimmed)) return
    let ref = byUrl.get(trimmed)
    if (!ref) {
      ref = { url: trimmed, referenced_by: [] }
      byUrl.set(trimmed, ref)
    }
    const exists = ref.referenced_by.some(
      item =>
        item.kind === reference.kind &&
        item.id === reference.id &&
        item.field === reference.field
    )
    if (!exists) ref.referenced_by.push(reference)
  }

  const addSources = (
    id: string,
    sources: ReadonlyArray<{ url: string }>
  ): void => {
    for (const source of sources) {
      add(source.url, { kind: "companion", id })
    }
  }

  for (const record of dataset.countries)
    addSources(record.code, record.sources)
  for (const record of dataset.country_plugs)
    addSources(record.code, record.sources)
  for (const record of dataset.plug_types)
    addSources(record.letter, record.sources)
  for (const record of dataset.circuits) addSources(record.slug, record.sources)
  for (const record of dataset.practicality_notes)
    addSources(record.id, record.sources)
  for (const record of dataset.packing_lists)
    addSources(record.id, record.sources)
  for (const record of dataset.race_companions)
    addSources(record.race_slug, record.sources)
  for (const record of dataset.circuit_climates)
    addSources(record.circuit_slug, record.sources)
  for (const record of dataset.circuit_notes) {
    addSources(record.circuit_slug, record.sources)
    if (record.bag_policy) {
      add(record.bag_policy.source.url, {
        kind: "companion",
        id: record.circuit_slug,
        field: "bag_policy.source"
      })
    }
    for (const note of record.notes) {
      add(note.source.url, {
        kind: "companion",
        id: record.circuit_slug,
        field: "notes.source"
      })
    }
  }
  for (const record of dataset.race_calendar)
    addSources(record.race_slug, record.sources)
  for (const record of dataset.universal_packing_lists)
    addSources(record.id, record.sources)

  const ticketFields = [
    ["sellerUrl", "seller_url"],
    ["onSaleSourceUrl", "on_sale_source_url"],
    ["singleDayOnSaleSourceUrl", "single_day_on_sale_source_url"]
  ] as const
  for (const [raceSlug, entry] of Object.entries(entries)) {
    for (const [key, field] of ticketFields) {
      add(entry[key], { kind: "ticket_status", id: raceSlug, field })
    }
  }

  return [...byUrl.values()].sort((a, b) => a.url.localeCompare(b.url))
}

/**
 * Choose at most `maxUrlsPerRun` URLs, rotating by day so a capped run still
 * covers every source over several days. Sorted input gives stable output.
 */
export function selectLinkRefsForRun(
  refs: readonly OfficialLinkRef[],
  maxUrlsPerRun: number,
  today: string
): OfficialLinkRef[] {
  const sorted = [...refs].sort((a, b) => a.url.localeCompare(b.url))
  const max = Math.max(0, Math.floor(maxUrlsPerRun))
  if (max === 0 || sorted.length === 0) return []
  if (sorted.length <= max) return sorted
  const dayMs = Date.parse(`${today}T00:00:00Z`)
  const dayIndex = Number.isNaN(dayMs)
    ? 0
    : Math.max(0, Math.floor(dayMs / 86_400_000))
  const offset = (dayIndex * max) % sorted.length
  const selected: OfficialLinkRef[] = []
  for (let i = 0; i < max; i++) {
    selected.push(sorted[(offset + i) % sorted.length])
  }
  return selected.sort((a, b) => a.url.localeCompare(b.url))
}

type LinkAttempt =
  | { ok: true; status: number }
  | { ok: false; reason: "timeout" | "network_error" }

async function attemptFetch(
  fetchImpl: LinkFetch,
  url: string,
  method: "HEAD" | "GET",
  userAgent: string,
  timeoutMs: number
): Promise<LinkAttempt> {
  try {
    const response = await fetchImpl(url, {
      method,
      redirect: "follow",
      headers: { "user-agent": userAgent, accept: "*/*" },
      signal: AbortSignal.timeout(timeoutMs)
    })
    const status = response.status
    try {
      await response.body?.cancel()
    } catch {
      // Ignore body cancellation errors; the status is all we need.
    }
    return { ok: true, status }
  } catch (error) {
    const name = error instanceof Error ? error.name : ""
    const message = error instanceof Error ? error.message : ""
    if (
      name === "TimeoutError" ||
      name === "AbortError" ||
      /timeout|timed out|abort/i.test(message)
    ) {
      return { ok: false, reason: "timeout" }
    }
    return { ok: false, reason: "network_error" }
  }
}

function classifyStatus(status: number): {
  status: LinkCheckStatus
  reason: string | null
} {
  if (status >= 200 && status < 400) return { status: "ok", reason: null }
  if (status === 404 || status === 410) {
    return { status: "broken", reason: "http_404_or_410" }
  }
  if (status === 401 || status === 403 || status === 429) {
    return { status: "unknown", reason: "blocked" }
  }
  if (status >= 500) return { status: "unknown", reason: "server_error" }
  return { status: "unknown", reason: "http_status" }
}

/**
 * Check one URL with HEAD, then GET when HEAD does not succeed. Only a
 * 404/410 answer counts as broken; blocked, rate-limited, 5xx, timeout and
 * network failures are unknown.
 */
export async function checkOfficialLink(
  url: string,
  options: { fetchImpl?: LinkFetch; policy: FreshnessPolicy }
): Promise<{
  status: LinkCheckStatus
  http_status: number | null
  method: "HEAD" | "GET" | null
  reason: string | null
}> {
  const fetchImpl = options.fetchImpl ?? fetch
  const { timeoutMs, userAgent } = options.policy.links
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return {
      status: "unknown",
      http_status: null,
      method: null,
      reason: "invalid_url"
    }
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      status: "unknown",
      http_status: null,
      method: null,
      reason: "unsupported_url"
    }
  }

  let lastHttpStatus: number | null = null
  let lastMethod: "HEAD" | "GET" | null = null
  let lastErrorReason: "timeout" | "network_error" | null = null

  const head = await attemptFetch(fetchImpl, url, "HEAD", userAgent, timeoutMs)
  lastMethod = "HEAD"
  if (head.ok) {
    lastHttpStatus = head.status
    if (head.status >= 200 && head.status < 400) {
      return {
        status: "ok",
        http_status: head.status,
        method: "HEAD",
        reason: null
      }
    }
  } else {
    lastErrorReason = head.reason
  }

  const get = await attemptFetch(fetchImpl, url, "GET", userAgent, timeoutMs)
  lastMethod = "GET"
  if (get.ok) {
    lastHttpStatus = get.status
    const classified = classifyStatus(get.status)
    return {
      status: classified.status,
      http_status: get.status,
      method: "GET",
      reason: classified.reason
    }
  }
  lastErrorReason = get.reason
  return {
    status: "unknown",
    http_status: lastHttpStatus,
    method: lastMethod,
    reason: lastErrorReason ?? "network_error"
  }
}

async function mapWithConcurrency<T, R>(
  items: readonly T[],
  concurrency: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length)
  let next = 0
  const limit = Math.max(
    1,
    Math.min(items.length, Math.floor(concurrency) || 1)
  )
  const runners = Array.from({ length: limit }, async () => {
    while (true) {
      const index = next
      next += 1
      if (index >= items.length) return
      results[index] = await worker(items[index])
    }
  })
  await Promise.all(runners)
  return results
}

/**
 * Check the collected links politely: capped, bounded concurrency, with a
 * timeout per request. Pass `skip` to skip network work (tests inject or skip).
 */
export async function runOfficialLinkChecks(input: {
  refs: readonly OfficialLinkRef[]
  policy: FreshnessPolicy
  today: string
  checkedAt: string
  fetchImpl?: LinkFetch
  skip?: boolean
}): Promise<OfficialLinksSection> {
  const { refs, policy, today, checkedAt, fetchImpl, skip } = input
  const totalUrls = refs.length
  const emptySummary = { ok: 0, broken: 0, unknown: 0 }
  if (skip) {
    return {
      needs_human: false,
      total_urls: totalUrls,
      checked_urls: 0,
      skipped_urls: totalUrls,
      skipped_reason: "link_check_disabled",
      summary: emptySummary,
      results: []
    }
  }

  const selected = selectLinkRefsForRun(refs, policy.links.maxUrlsPerRun, today)
  const skippedUrls = totalUrls - selected.length
  const raw = await mapWithConcurrency(
    selected,
    policy.links.concurrency,
    async ref => {
      const outcome = await checkOfficialLink(ref.url, {
        fetchImpl,
        policy
      })
      const result: LinkCheckResult = {
        url: ref.url,
        status: outcome.status,
        http_status: outcome.http_status,
        method: outcome.method,
        reason: outcome.reason,
        checked_at: checkedAt,
        needs_human: outcome.status === "broken",
        referenced_by: ref.referenced_by
      }
      return result
    }
  )
  const results = raw.sort((a, b) => a.url.localeCompare(b.url))
  const summary = { ok: 0, broken: 0, unknown: 0 }
  for (const result of results) summary[result.status] += 1
  return {
    needs_human: summary.broken > 0,
    total_urls: totalUrls,
    checked_urls: results.length,
    skipped_urls: skippedUrls,
    skipped_reason: skippedUrls > 0 ? "max_urls_per_run" : null,
    summary,
    results
  }
}

// ---------------------------------------------------------------------------
// Weather and exchange-rate cache health
// ---------------------------------------------------------------------------

export type FreshnessCacheSnapshot = {
  weather: {
    lastSuccessAt: Date | null
    rowCount: number
  }
  exchangeRates: {
    lastSuccessAt: Date | null
    rowCount: number
    failedRows: Array<{
      id: string
      lastFetchError: string
      lastSuccessAt: Date | null
    }>
  }
}

export type FreshnessCacheStore = {
  readCacheHealth(): Promise<FreshnessCacheSnapshot>
}

export type FeedCacheStatus = "ok" | "stale" | "failed" | "empty" | "unknown"

export type CacheFeedHealth = {
  status: FeedCacheStatus
  last_success_at: string | null
  last_success_age_hours: number | null
  stale_after_hours: number
  max_usable_age_hours: number
  stale: boolean
  row_count: number | null
  failed_rows: Array<{
    id: string
    last_fetch_error: string
    last_success_at: string | null
  }>
  needs_human: boolean
  detail: "database_unreadable" | "no_rows" | null
}

export type FeedCacheSection = {
  needs_human: boolean
  weather: CacheFeedHealth
  exchange_rates: CacheFeedHealth
}

function roundHours(ms: number): number {
  return Math.max(0, Math.round((ms / MS_PER_HOUR) * 10) / 10)
}

function unknownFeedHealth(
  staleAfterHours: number,
  maxUsableAgeHours: number
): CacheFeedHealth {
  return {
    status: "unknown",
    last_success_at: null,
    last_success_age_hours: null,
    stale_after_hours: staleAfterHours,
    max_usable_age_hours: maxUsableAgeHours,
    stale: false,
    row_count: null,
    failed_rows: [],
    needs_human: true,
    detail: "database_unreadable"
  }
}

/** Turn a cache snapshot into health states; `null` means the database failed. */
export function buildFeedCacheSection(input: {
  snapshot: FreshnessCacheSnapshot | null
  now: Date
  policy: FreshnessPolicy
}): FeedCacheSection {
  const { snapshot, now, policy } = input
  if (!snapshot) {
    const weather = unknownFeedHealth(
      policy.cache.weatherStaleAfterHours,
      policy.cache.weatherMaxUsableAgeHours
    )
    const exchange = unknownFeedHealth(
      policy.cache.fxStaleAfterHours,
      policy.cache.fxMaxUsableAgeHours
    )
    return {
      needs_human: true,
      weather,
      exchange_rates: exchange
    }
  }

  const weatherBase = {
    stale_after_hours: policy.cache.weatherStaleAfterHours,
    max_usable_age_hours: policy.cache.weatherMaxUsableAgeHours,
    failed_rows: [] as CacheFeedHealth["failed_rows"]
  }
  let weather: CacheFeedHealth
  if (!snapshot.weather.lastSuccessAt || snapshot.weather.rowCount === 0) {
    weather = {
      ...weatherBase,
      status: "empty",
      last_success_at: null,
      last_success_age_hours: null,
      stale: false,
      row_count: snapshot.weather.rowCount,
      needs_human: true,
      detail: "no_rows"
    }
  } else {
    const ageHours = roundHours(
      now.getTime() - snapshot.weather.lastSuccessAt.getTime()
    )
    const stale = ageHours > policy.cache.weatherStaleAfterHours
    weather = {
      ...weatherBase,
      status: stale ? "stale" : "ok",
      last_success_at: snapshot.weather.lastSuccessAt.toISOString(),
      last_success_age_hours: ageHours,
      stale,
      row_count: snapshot.weather.rowCount,
      needs_human: stale,
      detail: null
    }
  }

  const fxBase = {
    stale_after_hours: policy.cache.fxStaleAfterHours,
    max_usable_age_hours: policy.cache.fxMaxUsableAgeHours,
    failed_rows: snapshot.exchangeRates.failedRows.map(row => ({
      id: row.id,
      last_fetch_error: row.lastFetchError,
      last_success_at: row.lastSuccessAt
        ? row.lastSuccessAt.toISOString()
        : null
    }))
  }
  let exchange: CacheFeedHealth
  if (
    !snapshot.exchangeRates.lastSuccessAt ||
    snapshot.exchangeRates.rowCount === 0
  ) {
    exchange = {
      ...fxBase,
      status: "empty",
      last_success_at: null,
      last_success_age_hours: null,
      stale: false,
      row_count: snapshot.exchangeRates.rowCount,
      needs_human: true,
      detail: "no_rows"
    }
  } else {
    const ageHours = roundHours(
      now.getTime() - snapshot.exchangeRates.lastSuccessAt.getTime()
    )
    const stale = ageHours > policy.cache.fxStaleAfterHours
    const failed = snapshot.exchangeRates.failedRows.length > 0
    const status: FeedCacheStatus = failed ? "failed" : stale ? "stale" : "ok"
    exchange = {
      ...fxBase,
      status,
      last_success_at: snapshot.exchangeRates.lastSuccessAt.toISOString(),
      last_success_age_hours: ageHours,
      stale,
      row_count: snapshot.exchangeRates.rowCount,
      needs_human: status !== "ok",
      detail: null
    }
  }

  return {
    needs_human: weather.needs_human || exchange.needs_human,
    weather,
    exchange_rates: exchange
  }
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

export type NeedsHumanItem = {
  section:
    | "companion_records"
    | "ticket_status"
    | "official_links"
    | "feed_cache"
  ref: string
  reason: string
}

export type FreshnessReport = {
  schema_version: 1
  generated_at: string
  today: string
  policy: {
    review_window_days: number
    ticket_checked_max_age_days: number
    race_day_window_days: number
    link_max_urls_per_run: number
    link_concurrency: number
    link_timeout_ms: number
    weather_stale_after_hours: number
    weather_max_usable_age_hours: number
    fx_stale_after_hours: number
    fx_max_usable_age_hours: number
  }
  summary: {
    needs_human: boolean
    needs_human_count: number
    companion_records: { overdue: number; expiring_soon: number }
    ticket_status: {
      stale_checks: number
      passed_on_sale_dates: number
      races_within_window: number
    }
    official_links: {
      checked: number
      ok: number
      broken: number
      unknown: number
      skipped: number
    }
    feed_cache: {
      weather_status: FeedCacheStatus
      exchange_rates_status: FeedCacheStatus
    }
  }
  needs_human: NeedsHumanItem[]
  sections: {
    companion_records: { needs_human: boolean; report: StaleReport }
    ticket_status: TicketStatusSection
    official_links: OfficialLinksSection
    feed_cache: FeedCacheSection
  }
}

export type FreshnessCheckOptions = {
  now?: Date
  /** Frozen day for date buckets; defaults to the UTC day of `now`. */
  today?: string
  policy?: FreshnessPolicy
  dataset?: CompanionDataset
  entries?: Readonly<Record<string, RaceTicketStatusEntry>>
  cacheStore?: FreshnessCacheStore
  skipLinks?: boolean
  linkFetch?: LinkFetch
}

async function loadDefaultCacheStore(): Promise<FreshnessCacheStore> {
  const { databaseFreshnessCacheStore } = await import(
    "@/lib/companion/freshness-cache-store"
  )
  return databaseFreshnessCacheStore
}

export async function runFreshnessChecks(
  options: FreshnessCheckOptions = {}
): Promise<FreshnessReport> {
  const now = options.now ?? new Date()
  const today = options.today ?? todayIso(now)
  if (!isRealIsoDate(today)) {
    throw new Error(`today must be a real YYYY-MM-DD date, got ${today}`)
  }
  const policy = options.policy ?? FRESHNESS_POLICY
  const dataset = options.dataset ?? getCompanionDataset()
  const entries = options.entries ?? RACE_TICKET_STATUS

  const staleReport = buildStaleReport(
    listCompanionRecords(dataset),
    today,
    policy.reviewWindowDays
  )
  const companionRecords = {
    needs_human: staleReport.summary.overdue > 0,
    report: staleReport
  }

  const ticketStatus = buildTicketStatusSection({
    today,
    entries,
    raceCalendar: dataset.race_calendar,
    policy
  })

  const linkRefs = collectOfficialLinkRefs(dataset, entries)
  const officialLinks = await runOfficialLinkChecks({
    refs: linkRefs,
    policy,
    today,
    checkedAt: now.toISOString(),
    fetchImpl: options.linkFetch,
    skip: options.skipLinks
  })

  let snapshot: FreshnessCacheSnapshot | null = null
  try {
    const store = options.cacheStore ?? (await loadDefaultCacheStore())
    snapshot = await store.readCacheHealth()
  } catch (error) {
    // The report degrades to "unknown"; the detail stays in the server log.
    console.error(
      "[companion] freshness cache health read failed:",
      error instanceof Error ? error.message : String(error)
    )
    snapshot = null
  }
  const feedCache = buildFeedCacheSection({ snapshot, now, policy })

  const needsHuman: NeedsHumanItem[] = []
  for (const entry of staleReport.overdue) {
    needsHuman.push({
      section: "companion_records",
      ref: `${entry.kind}:${entry.id}`,
      reason: `review_by ${entry.due_on} overdue by ${Math.abs(entry.days_left)} days`
    })
  }
  for (const item of ticketStatus.stale_checks) {
    needsHuman.push({
      section: "ticket_status",
      ref: item.race_slug,
      reason: `checked_on ${item.checked_on} is ${item.age_days} days old (max ${item.max_age_days})`
    })
  }
  for (const item of ticketStatus.passed_on_sale_dates) {
    needsHuman.push({
      section: "ticket_status",
      ref: item.race_slug,
      reason: `${item.field} ${item.date} passed while status is ${item.status}`
    })
  }
  for (const item of ticketStatus.races_within_window) {
    needsHuman.push({
      section: "ticket_status",
      ref: item.race_slug,
      reason: `race day ${item.race_day} is ${item.days_until_race} days away; check ticket status`
    })
  }
  for (const result of officialLinks.results) {
    if (!result.needs_human) continue
    needsHuman.push({
      section: "official_links",
      ref: result.url,
      reason: `${result.http_status ?? "no status"} via ${result.method ?? "fetch"}`
    })
  }
  const cacheChecks: Array<[string, CacheFeedHealth]> = [
    ["weather", feedCache.weather],
    ["exchange_rates", feedCache.exchange_rates]
  ]
  for (const [feed, health] of cacheChecks) {
    if (!health.needs_human) continue
    needsHuman.push({
      section: "feed_cache",
      ref: feed,
      reason: health.detail
        ? `${health.status}: ${health.detail}`
        : `${health.status} (${health.last_success_age_hours ?? "?"} hours old)`
    })
  }

  return {
    schema_version: 1,
    generated_at: now.toISOString(),
    today,
    policy: {
      review_window_days: policy.reviewWindowDays,
      ticket_checked_max_age_days: policy.ticketCheckedMaxAgeDays,
      race_day_window_days: policy.raceDayWindowDays,
      link_max_urls_per_run: policy.links.maxUrlsPerRun,
      link_concurrency: policy.links.concurrency,
      link_timeout_ms: policy.links.timeoutMs,
      weather_stale_after_hours: policy.cache.weatherStaleAfterHours,
      weather_max_usable_age_hours: policy.cache.weatherMaxUsableAgeHours,
      fx_stale_after_hours: policy.cache.fxStaleAfterHours,
      fx_max_usable_age_hours: policy.cache.fxMaxUsableAgeHours
    },
    summary: {
      needs_human: needsHuman.length > 0,
      needs_human_count: needsHuman.length,
      companion_records: {
        overdue: staleReport.summary.overdue,
        expiring_soon: staleReport.summary.expiring_soon
      },
      ticket_status: {
        stale_checks: ticketStatus.stale_checks.length,
        passed_on_sale_dates: ticketStatus.passed_on_sale_dates.length,
        races_within_window: ticketStatus.races_within_window.length
      },
      official_links: {
        checked: officialLinks.checked_urls,
        ok: officialLinks.summary.ok,
        broken: officialLinks.summary.broken,
        unknown: officialLinks.summary.unknown,
        skipped: officialLinks.skipped_urls
      },
      feed_cache: {
        weather_status: feedCache.weather.status,
        exchange_rates_status: feedCache.exchange_rates.status
      }
    },
    needs_human: needsHuman,
    sections: {
      companion_records: companionRecords,
      ticket_status: ticketStatus,
      official_links: officialLinks,
      feed_cache: feedCache
    }
  }
}

/** Structured summary for a routine cron or CLI log line. */
export function buildFreshnessLogEntry(report: FreshnessReport) {
  return {
    event: "companion_freshness",
    generated_at: report.generated_at,
    today: report.today,
    needs_human: report.summary.needs_human_count,
    companion_records: report.summary.companion_records,
    ticket_status: report.summary.ticket_status,
    official_links: report.summary.official_links,
    feed_cache: report.summary.feed_cache
  }
}

export function formatFreshnessReport(report: FreshnessReport): string {
  const { summary, sections } = report
  const linkSection = sections.official_links
  const cache = sections.feed_cache
  const yesNo = (value: boolean) => (value ? "yes" : "no")
  const lines = [
    `Companion freshness report for ${report.today} (generated ${report.generated_at})`,
    `Needs human: ${summary.needs_human_count}`,
    "",
    `Companion records: overdue ${summary.companion_records.overdue}, expiring soon ${summary.companion_records.expiring_soon} (needs human: ${yesNo(sections.companion_records.needs_human)})`,
    `Ticket status: ${summary.ticket_status.stale_checks} stale checks, ${summary.ticket_status.passed_on_sale_dates} passed on-sale dates, ${summary.ticket_status.races_within_window} races within ${report.policy.race_day_window_days} days (needs human: ${yesNo(sections.ticket_status.needs_human)})`,
    `Official links: ${linkSection.checked_urls} checked, ${linkSection.summary.ok} ok, ${linkSection.summary.broken} broken, ${linkSection.summary.unknown} unknown, ${linkSection.skipped_urls} skipped${linkSection.skipped_reason ? ` (${linkSection.skipped_reason})` : ""} (needs human: ${yesNo(linkSection.needs_human)})`,
    `Feed cache: weather ${cache.weather.status}${cache.weather.last_success_age_hours === null ? "" : `, last success ${cache.weather.last_success_age_hours} hours ago`}; exchange rates ${cache.exchange_rates.status}${cache.exchange_rates.last_success_age_hours === null ? "" : `, last success ${cache.exchange_rates.last_success_age_hours} hours ago`} (needs human: ${yesNo(cache.needs_human)})`,
    "",
    "Needs human:"
  ]
  if (report.needs_human.length === 0) {
    lines.push("- none")
  } else {
    for (const item of report.needs_human) {
      lines.push(`- [${item.section}] ${item.ref}: ${item.reason}`)
    }
  }
  return lines.join("\n")
}
