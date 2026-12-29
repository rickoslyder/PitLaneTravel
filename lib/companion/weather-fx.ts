import { z } from "zod"
import { daysBetween, isRealIsoDate, todayIso } from "@/lib/companion/dates"
import {
  COMPANION_ERROR_TAGS,
  CompanionFailure,
  type CompanionError,
  companionErrors,
  isCompanionError,
  toPublicError
} from "@/lib/companion/errors"
import { isCompanionFxCurrency } from "@/lib/companion/fx-currencies"
import {
  getCompanionCircuit,
  getCompanionDataset,
  tryCompanion
} from "@/lib/companion/loader"
import { sourceSchema } from "@/lib/companion/provenance"
import type { Circuit } from "@/lib/companion/schemas"

/**
 * What the climatology fallback reads from a circuit. A full `Circuit` record
 * satisfies it, and so does a circuit's climate profile, which exists for every
 * circuit hub (the full records exist for only a few).
 */
export type ClimateSource = Pick<
  Circuit,
  "slug" | "review_by" | "verified_at" | "sources"
> & {
  climate: Pick<Circuit["climate"], "reference_period" | "station" | "months">
}

/**
 * The circuit's own record when there is one, otherwise its climate profile
 * (every circuit hub has one). Throws a tagged failure when neither exists.
 */
function getClimateSource(slug: string): ClimateSource {
  const record = tryCompanion(() => getCompanionCircuit(slug))
  const profile = getCompanionDataset().circuit_climates.find(
    c => c.circuit_slug === slug
  )
  // The weather card cites the climate normals only. A full circuit record
  // also lists the organiser's pages and the time zone database, which say
  // nothing about weather.
  if (record.ok) {
    return profile
      ? { ...record.value, sources: profile.sources }
      : record.value
  }
  // No climate profile either: report the circuit record's own failure.
  if (!profile) return getCompanionCircuit(slug)
  return {
    slug: profile.circuit_slug,
    review_by: profile.review_by,
    verified_at: profile.verified_at,
    sources: profile.sources,
    climate: {
      reference_period: profile.reference_period,
      station: profile.station.name,
      months: profile.months
    }
  }
}

/**
 * Live companion feeds: weather for a race weekend and exchange rates.
 *
 * Both readers answer with a tagged result and never throw. A race page can
 * always render something honest:
 *
 * - Weather is a Visual Crossing **forecast** only while the race is inside the
 *   forecast window and fresh rows exist. Further out it is **climatology**,
 *   labelled as historical normals and never as a forecast. Past the freshness
 *   limit a forecast carries `stale: true` with its age.
 * - Exchange rates carry the provider, the time the rate was fetched, a `stale`
 *   flag and a source link.
 * - If a feed cannot be read, the result is `kind: "unavailable"` with a
 *   visitor-safe tagged error. Internal detail goes to the server log only.
 *
 * Every payload is checked against a `.strict()` schema before it leaves this
 * file, so a field added by mistake fails a test instead of reaching a page.
 */

// ---------------------------------------------------------------------------
// Thresholds
// ---------------------------------------------------------------------------

/**
 * Visual Crossing publishes daily forecasts up to 15 days ahead. Inside 14
 * days the repo shows a forecast; outside it, climatology.
 */
export const FORECAST_WINDOW_DAYS = 14

/** The weather cron runs daily, so a forecast a day and a half old missed a run. */
export const FORECAST_STALE_AFTER_HOURS = 36

/**
 * Past this age a forecast no longer says anything useful about race day. The
 * reader falls back to climatology and says why.
 */
export const FORECAST_MAX_USABLE_AGE_HOURS = 120

/** The exchange-rate cron runs daily, so a rate a day and a half old missed a run. */
export const FX_STALE_AFTER_HOURS = 36

/** Past this age a rate is not shown at all. */
export const FX_MAX_USABLE_AGE_HOURS = 14 * 24

/** Forecast rows are read from this many days before race day to one day after. */
const FORECAST_DAYS_BEFORE_RACE = 3
const FORECAST_DAYS_AFTER_RACE = 1

export const VISUAL_CROSSING_SOURCE = {
  name: "Visual Crossing",
  url: "https://www.visualcrossing.com/weather-api"
} as const

export const FX_SOURCE = {
  name: "Free Currency Exchange Rates API",
  url: "https://github.com/fawazahmed0/exchange-api"
} as const

/** Currencies the reader may cross two stored rates through, in order. */
const FX_PIVOT_CURRENCIES = ["USD", "EUR", "GBP"] as const

const MS_PER_HOUR = 3_600_000

// ---------------------------------------------------------------------------
// Schemas (all `.strict()`)
// ---------------------------------------------------------------------------

const isoDateTimeSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/)
  .refine(value => !Number.isNaN(Date.parse(value)), "must be a real timestamp")

const isoDaySchema = z.string().refine(isRealIsoDate, "must be a real date")

const publicErrorSchema = z
  .object({
    _tag: z.enum(COMPANION_ERROR_TAGS),
    humanMessage: z.string().min(1),
    nextAction: z.string().min(1)
  })
  .strict()

export const forecastFallbackReasonSchema = z.enum([
  "outside_forecast_window",
  "no_forecast_rows",
  "forecast_too_old",
  "forecast_unreadable",
  "forecast_store_unavailable"
])

export type ForecastFallbackReason = z.infer<
  typeof forecastFallbackReasonSchema
>

const forecastDaySchema = z
  .object({
    date: isoDaySchema,
    temp_max_c: z.number().finite(),
    temp_min_c: z.number().finite(),
    precip_mm: z.number().finite().min(0),
    precip_probability_pct: z.number().finite().min(0).max(100).nullable(),
    conditions: z.string().min(1)
  })
  .strict()

export const forecastWeatherSchema = z
  .object({
    kind: z.literal("forecast"),
    is_forecast: z.literal(true),
    race_date: isoDaySchema,
    days_until_race: z.number().int().min(0).max(FORECAST_WINDOW_DAYS),
    source: z.literal(VISUAL_CROSSING_SOURCE.name),
    source_url: z.literal(VISUAL_CROSSING_SOURCE.url),
    fetched_at: isoDateTimeSchema,
    as_of: isoDateTimeSchema,
    age_hours: z.number().min(0),
    stale: z.boolean(),
    stale_after_hours: z.literal(FORECAST_STALE_AFTER_HOURS),
    days: z.array(forecastDaySchema).min(1),
    label: z.string().min(1)
  })
  .strict()

export const climatologyWeatherSchema = z
  .object({
    kind: z.literal("climatology"),
    is_forecast: z.literal(false),
    circuit_slug: z.string().min(1),
    race_date: isoDaySchema,
    month: z.number().int().min(1).max(12),
    reference_period: z.string().regex(/^\d{4}-\d{4}$/),
    station: z.string().min(1),
    mean_c: z.number().finite(),
    mean_max_c: z.number().finite(),
    mean_min_c: z.number().finite(),
    precipitation_mm: z.number().finite().min(0),
    rain_days_1mm: z.number().finite().min(0),
    rain_days_10mm: z.number().finite().min(0),
    sources: z.array(sourceSchema).min(1),
    verified_at: isoDaySchema,
    review_by: isoDaySchema,
    /** True once the normals are past their `review_by` date. */
    stale: z.boolean(),
    /** Why this is not a forecast: the race is outside the window, or the forecast was missing, old or unreadable. */
    forecast_fallback_reason: forecastFallbackReasonSchema,
    label: z.string().min(1)
  })
  .strict()

export const unavailableWeatherSchema = z
  .object({
    kind: z.literal("unavailable"),
    race_date: z.string().nullable(),
    error: publicErrorSchema
  })
  .strict()

export const companionWeatherSchema = z.discriminatedUnion("kind", [
  forecastWeatherSchema,
  climatologyWeatherSchema,
  unavailableWeatherSchema
])

export type CompanionWeather = z.infer<typeof companionWeatherSchema>

const currencyCodeSchema = z.string().regex(/^[A-Z]{3}$/)

export const fxRateSchema = z
  .object({
    kind: z.literal("rate"),
    base_currency: currencyCodeSchema,
    target_currency: currencyCodeSchema,
    /** Units of the target currency for one unit of the base currency. */
    rate: z.number().finite().positive(),
    derivation: z.enum(["identity", "direct", "inverse", "triangulated"]),
    /** The currency two stored rates were crossed through, else null. */
    via_currency: currencyCodeSchema.nullable(),
    provider: z.literal(FX_SOURCE.name),
    source_url: z.literal(FX_SOURCE.url),
    fetched_at: isoDateTimeSchema,
    as_of: isoDateTimeSchema,
    age_hours: z.number().min(0),
    stale: z.boolean(),
    stale_after_hours: z.literal(FX_STALE_AFTER_HOURS),
    label: z.string().min(1)
  })
  .strict()

export const unavailableFxSchema = z
  .object({
    kind: z.literal("unavailable"),
    base_currency: z.string(),
    target_currency: z.string(),
    error: publicErrorSchema
  })
  .strict()

export const companionExchangeRateSchema = z.discriminatedUnion("kind", [
  fxRateSchema,
  unavailableFxSchema
])

export type CompanionExchangeRate = z.infer<typeof companionExchangeRateSchema>

// ---------------------------------------------------------------------------
// Stores: where the cached rows come from. Tests inject their own.
// ---------------------------------------------------------------------------

/** One stored Visual Crossing day (metric units), as the table holds it. */
export type ForecastRow = {
  date: Date
  tempMax: string
  tempMin: string
  precip: string
  precipProb: string | null
  conditions: string
  updatedAt: Date
}

export type WeatherStore = {
  readForecastRows(input: {
    raceId: string
    from: Date
    to: Date
  }): Promise<ForecastRow[]>
}

/** One stored rate: units of `id`'s target per one unit of its base. */
export type FxRateRow = {
  id: string
  rate: string
  fetchedAt: Date
}

export type FxStore = {
  readRates(ids: string[]): Promise<FxRateRow[]>
}

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
] as const

/** `December 24, 2026 at 06:00 UTC`, month first, independent of locale. */
function formatUtcTimestamp(date: Date): string {
  const hh = String(date.getUTCHours()).padStart(2, "0")
  const mm = String(date.getUTCMinutes()).padStart(2, "0")
  return `${MONTH_NAMES[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()} at ${hh}:${mm} UTC`
}

function formatAge(hours: number): string {
  if (hours < 1) return "less than an hour"
  if (hours < 48) {
    const whole = Math.floor(hours)
    return `${whole} ${whole === 1 ? "hour" : "hours"}`
  }
  const days = Math.floor(hours / 24)
  return `${days} days`
}

function roundHours(ms: number): number {
  return Math.max(0, Math.round((ms / MS_PER_HOUR) * 10) / 10)
}

/** A `Date`, or a `YYYY-MM-DD` (or full ISO) string, as a `YYYY-MM-DD` day. */
function toUtcDay(value: Date | string): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? null
      : value.toISOString().slice(0, 10)
  }
  const day = value.slice(0, 10)
  return isRealIsoDate(day) ? day : null
}

function logFeedFailure(feed: string, error: unknown): void {
  // The detail stays in the server log. It is never part of a result.
  console.error(`[companion] ${feed} read failed`, error)
}

/** The tagged error behind anything a reader caught. */
function toCompanionError(feed: string, error: unknown): CompanionError {
  if (error instanceof CompanionFailure) return error.companion
  if (isCompanionError(error)) return error
  return companionErrors.feedUnavailable(
    feed,
    error instanceof Error ? error.message : "unknown error"
  )
}

// ---------------------------------------------------------------------------
// Weather
// ---------------------------------------------------------------------------

export type CompanionRaceWeatherInput = {
  circuitSlug: string
  /** Race day: a `Date`, `YYYY-MM-DD`, or ISO timestamp. Read as a UTC day. */
  raceDate: Date | string
  raceId: string
  /** For tests. Defaults to the current time. */
  now?: Date
  /** For tests. Defaults to the cached database reader. */
  store?: WeatherStore
  /** For tests. Defaults to the repo's circuit climate profiles. */
  getCircuit?: (slug: string) => ClimateSource
}

function weatherUnavailable(
  raceDay: string | null,
  error: CompanionError
): CompanionWeather {
  return unavailableWeatherSchema.parse({
    kind: "unavailable",
    race_date: raceDay,
    error: toPublicError(error)
  })
}

function parseNumber(value: string | null): number | null {
  if (value === null || value.trim() === "") return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

type ForecastOutcome =
  | { ok: true; weather: CompanionWeather }
  | { ok: false; reason: ForecastFallbackReason }

function buildForecast(
  rows: ForecastRow[],
  raceDay: string,
  daysUntilRace: number,
  now: Date
): ForecastOutcome {
  if (rows.length === 0) return { ok: false, reason: "no_forecast_rows" }

  // One day per date; the most recently written row wins.
  const byDay = new Map<string, ForecastRow>()
  for (const row of rows) {
    const day = toUtcDay(row.date)
    if (!day) continue
    const existing = byDay.get(day)
    if (!existing || row.updatedAt > existing.updatedAt) byDay.set(day, row)
  }

  const days: z.infer<typeof forecastDaySchema>[] = []
  let newest: Date | null = null
  for (const [day, row] of [...byDay.entries()].sort(([a], [b]) =>
    a.localeCompare(b)
  )) {
    const tempMax = parseNumber(row.tempMax)
    const tempMin = parseNumber(row.tempMin)
    const precip = parseNumber(row.precip)
    if (tempMax === null || tempMin === null || precip === null) continue
    const probability = parseNumber(row.precipProb)
    days.push({
      date: day,
      temp_max_c: tempMax,
      temp_min_c: tempMin,
      precip_mm: Math.max(0, precip),
      precip_probability_pct:
        probability === null ? null : Math.min(100, Math.max(0, probability)),
      conditions: row.conditions
    })
    if (!newest || row.updatedAt > newest) newest = row.updatedAt
  }

  // A forecast that skips race day itself is not a forecast for this race.
  if (!newest || !days.some(day => day.date === raceDay)) {
    return { ok: false, reason: "forecast_unreadable" }
  }

  const ageMs = now.getTime() - newest.getTime()
  const ageHours = roundHours(ageMs)
  if (ageHours > FORECAST_MAX_USABLE_AGE_HOURS) {
    return { ok: false, reason: "forecast_too_old" }
  }

  const stale = ageHours > FORECAST_STALE_AFTER_HOURS
  const fetchedAt = newest.toISOString()
  const updated = formatUtcTimestamp(newest)
  const label = stale
    ? `Forecast from ${VISUAL_CROSSING_SOURCE.name}, last updated ${formatAge(ageHours)} ago (${updated}). It may be out of date.`
    : `Forecast from ${VISUAL_CROSSING_SOURCE.name}, updated ${updated}.`

  return {
    ok: true,
    weather: forecastWeatherSchema.parse({
      kind: "forecast",
      is_forecast: true,
      race_date: raceDay,
      days_until_race: daysUntilRace,
      source: VISUAL_CROSSING_SOURCE.name,
      source_url: VISUAL_CROSSING_SOURCE.url,
      fetched_at: fetchedAt,
      as_of: fetchedAt,
      age_hours: ageHours,
      stale,
      stale_after_hours: FORECAST_STALE_AFTER_HOURS,
      days,
      label
    })
  }
}

function buildClimatology(
  circuit: ClimateSource,
  raceDay: string,
  now: Date,
  fallbackReason: ForecastFallbackReason
): CompanionWeather {
  const month = Number(raceDay.slice(5, 7))
  const normals = circuit.climate.months.find(m => m.month === month)
  if (!normals) {
    return weatherUnavailable(
      raceDay,
      companionErrors.validation(
        `circuit ${circuit.slug}`,
        `no climate normals for month ${month}`
      )
    )
  }
  const stale = todayIso(now) > circuit.review_by
  const monthName = MONTH_NAMES[month - 1]
  const [startYear, endYear] = circuit.climate.reference_period.split("-")
  const label =
    `Typical ${monthName} weather, from historical climate normals for ${startYear}–${endYear} (${circuit.climate.station}). ` +
    "This is not a forecast." +
    (stale ? " The normals are overdue for a fresh check." : "")

  return climatologyWeatherSchema.parse({
    kind: "climatology",
    is_forecast: false,
    circuit_slug: circuit.slug,
    race_date: raceDay,
    month,
    reference_period: circuit.climate.reference_period,
    station: circuit.climate.station,
    mean_c: normals.mean_c,
    mean_max_c: normals.mean_max_c,
    mean_min_c: normals.mean_min_c,
    precipitation_mm: normals.precipitation_mm,
    rain_days_1mm: normals.rain_days_1mm,
    rain_days_10mm: normals.rain_days_10mm,
    sources: circuit.sources,
    verified_at: circuit.verified_at,
    review_by: circuit.review_by,
    stale,
    forecast_fallback_reason: fallbackReason,
    label
  })
}

async function loadDefaultWeatherStore(): Promise<WeatherStore> {
  const { cachedWeatherStore } = await import("@/lib/companion/live-feeds")
  return cachedWeatherStore
}

/**
 * Weather for one race weekend.
 *
 * - Race within `FORECAST_WINDOW_DAYS` and fresh Visual Crossing rows exist:
 *   `kind: "forecast"`, with `fetched_at`, `stale` and daily highs, lows and
 *   precipitation.
 * - Race further out, already run, or no usable forecast: `kind:
 *   "climatology"`, labelled as historical normals, with the reason a forecast
 *   is missing when the race is inside the window.
 * - No forecast and no climate record, or an unreadable input: `kind:
 *   "unavailable"` with a visitor-safe error.
 *
 * Never throws.
 */
export async function getCompanionRaceWeather(
  input: CompanionRaceWeatherInput
): Promise<CompanionWeather> {
  const now = input.now ?? new Date()
  const raceDay = toUtcDay(input.raceDate)
  if (!raceDay) {
    return weatherUnavailable(
      null,
      companionErrors.validation("race weather", "raceDate is not a valid date")
    )
  }

  try {
    const daysUntilRace = daysBetween(todayIso(now), raceDay)
    let fallbackReason: ForecastFallbackReason = "outside_forecast_window"

    if (daysUntilRace >= 0 && daysUntilRace <= FORECAST_WINDOW_DAYS) {
      try {
        const store = input.store ?? (await loadDefaultWeatherStore())
        const raceStart = new Date(`${raceDay}T00:00:00.000Z`)
        const rows = await store.readForecastRows({
          raceId: input.raceId,
          from: new Date(
            raceStart.getTime() - FORECAST_DAYS_BEFORE_RACE * 86_400_000
          ),
          to: new Date(
            raceStart.getTime() + FORECAST_DAYS_AFTER_RACE * 86_400_000
          )
        })
        const outcome = buildForecast(rows, raceDay, daysUntilRace, now)
        if (outcome.ok) return outcome.weather
        fallbackReason = outcome.reason
      } catch (error) {
        logFeedFailure("weather forecast", error)
        fallbackReason = "forecast_store_unavailable"
      }
    }

    const circuit = tryCompanion(() =>
      (input.getCircuit ?? getClimateSource)(input.circuitSlug)
    )
    if (!circuit.ok) {
      // No normals to fall back on. Say the feed is unavailable rather than
      // inventing a number.
      return weatherUnavailable(
        raceDay,
        fallbackReason === "forecast_store_unavailable"
          ? companionErrors.feedUnavailable(
              "weather",
              `forecast store failed and ${circuit.error.detail}`
            )
          : circuit.error
      )
    }

    return buildClimatology(circuit.value, raceDay, now, fallbackReason)
  } catch (error) {
    logFeedFailure("weather", error)
    return weatherUnavailable(raceDay, toCompanionError("weather", error))
  }
}

// ---------------------------------------------------------------------------
// Exchange rates
// ---------------------------------------------------------------------------

export type CompanionExchangeRateInput = {
  baseCurrency: string
  targetCurrency: string
  /** For tests. Defaults to the current time. */
  now?: Date
  /** For tests. Defaults to the cached database reader. */
  store?: FxStore
}

function fxUnavailable(
  base: string,
  target: string,
  error: CompanionError
): CompanionExchangeRate {
  return unavailableFxSchema.parse({
    kind: "unavailable",
    base_currency: base.slice(0, 16),
    target_currency: target.slice(0, 16),
    error: toPublicError(error)
  })
}

type ResolvedRate = {
  rate: number
  derivation: "direct" | "inverse" | "triangulated"
  via: string | null
  fetchedAt: Date
}

function pairId(from: string, to: string): string {
  return `${from}-${to}`
}

/** Every stored pair the reader might need for one answer. */
export function candidateRateIds(base: string, target: string): string[] {
  const ids = new Set([pairId(base, target), pairId(target, base)])
  for (const pivot of FX_PIVOT_CURRENCIES) {
    if (pivot === base || pivot === target) continue
    ids.add(pairId(base, pivot))
    ids.add(pairId(pivot, base))
    ids.add(pairId(pivot, target))
    ids.add(pairId(target, pivot))
  }
  return [...ids]
}

function resolveRate(
  base: string,
  target: string,
  rows: FxRateRow[]
): ResolvedRate | null {
  const byId = new Map<string, { rate: number; fetchedAt: Date }>()
  for (const row of rows) {
    const rate = Number(row.rate)
    if (Number.isFinite(rate) && rate > 0) {
      byId.set(row.id, { rate, fetchedAt: row.fetchedAt })
    }
  }

  /** Units of `to` per one unit of `from`, from a stored pair either way round. */
  const leg = (from: string, to: string) => {
    const direct = byId.get(pairId(from, to))
    if (direct) return { ...direct, derivation: "direct" as const }
    const inverse = byId.get(pairId(to, from))
    if (inverse) {
      return {
        rate: 1 / inverse.rate,
        fetchedAt: inverse.fetchedAt,
        derivation: "inverse" as const
      }
    }
    return null
  }

  const single = leg(base, target)
  if (single) {
    return {
      rate: single.rate,
      derivation: single.derivation,
      via: null,
      fetchedAt: single.fetchedAt
    }
  }

  for (const pivot of FX_PIVOT_CURRENCIES) {
    if (pivot === base || pivot === target) continue
    const first = leg(base, pivot)
    const second = leg(pivot, target)
    if (first && second) {
      return {
        rate: first.rate * second.rate,
        derivation: "triangulated",
        via: pivot,
        // A crossed rate is only as fresh as its older half.
        fetchedAt:
          first.fetchedAt < second.fetchedAt
            ? first.fetchedAt
            : second.fetchedAt
      }
    }
  }
  return null
}

function formatRate(rate: number): string {
  if (rate >= 100) return rate.toFixed(2)
  if (rate >= 1) return rate.toFixed(4)
  return rate.toPrecision(4)
}

export async function loadDefaultFxStore(): Promise<FxStore> {
  const { cachedFxStore } = await import("@/lib/companion/live-feeds")
  return cachedFxStore
}

/**
 * Exchange rate between two currencies in the companion feed: every
 * race-hosting currency plus GBP, USD and EUR.
 *
 * A stored pair is used directly, inverted, or crossed through USD, EUR or GBP.
 * The result says which, carries the provider, `fetched_at` and `stale`, and is
 * hidden (`kind: "unavailable"`) once it is older than
 * `FX_MAX_USABLE_AGE_HOURS`.
 *
 * Never throws.
 */
export async function getCompanionExchangeRate(
  input: CompanionExchangeRateInput
): Promise<CompanionExchangeRate> {
  const now = input.now ?? new Date()
  const base = input.baseCurrency.trim().toUpperCase()
  const target = input.targetCurrency.trim().toUpperCase()

  for (const code of [base, target]) {
    if (!isCompanionFxCurrency(code)) {
      return fxUnavailable(
        base,
        target,
        companionErrors.unsupportedCurrency(code)
      )
    }
  }

  try {
    let resolved: ResolvedRate | null
    if (base === target) {
      resolved = { rate: 1, derivation: "direct", via: null, fetchedAt: now }
    } else {
      const store = input.store ?? (await loadDefaultFxStore())
      const rows = await store.readRates(candidateRateIds(base, target))
      resolved = resolveRate(base, target, rows)
    }

    if (!resolved) {
      return fxUnavailable(
        base,
        target,
        companionErrors.feedUnavailable(
          "exchange rates",
          `no stored rate for ${base}-${target}`
        )
      )
    }

    const ageHours = roundHours(now.getTime() - resolved.fetchedAt.getTime())
    if (ageHours > FX_MAX_USABLE_AGE_HOURS) {
      return fxUnavailable(
        base,
        target,
        companionErrors.staleRecord(
          `exchange rate ${base}-${target}`,
          `${resolved.fetchedAt.toISOString()} (age ${ageHours} hours)`
        )
      )
    }

    const stale = ageHours > FX_STALE_AFTER_HOURS
    const fetchedAt = resolved.fetchedAt.toISOString()
    const identity = base === target
    const updated = formatUtcTimestamp(resolved.fetchedAt)
    const label = identity
      ? `1 ${base} is 1 ${target}.`
      : stale
        ? `1 ${base} is about ${formatRate(resolved.rate)} ${target} (${FX_SOURCE.name}, last updated ${formatAge(ageHours)} ago, ${updated}). The rate may be out of date; check it with your bank or card provider.`
        : `1 ${base} is about ${formatRate(resolved.rate)} ${target} (${FX_SOURCE.name}, updated ${updated}). Your bank or card rate will differ.`

    return fxRateSchema.parse({
      kind: "rate",
      base_currency: base,
      target_currency: target,
      rate: resolved.rate,
      derivation: identity ? "identity" : resolved.derivation,
      via_currency: resolved.via,
      provider: FX_SOURCE.name,
      source_url: FX_SOURCE.url,
      fetched_at: fetchedAt,
      as_of: fetchedAt,
      age_hours: ageHours,
      stale: identity ? false : stale,
      stale_after_hours: FX_STALE_AFTER_HOURS,
      label
    })
  } catch (error) {
    logFeedFailure("exchange rates", error)
    return fxUnavailable(
      base,
      target,
      toCompanionError("exchange rates", error)
    )
  }
}
