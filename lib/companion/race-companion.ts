import { todayIso } from "@/lib/companion/dates"
import {
  getCompanionCountry,
  getCompanionDataset,
  tryCompanion
} from "@/lib/companion/loader"
import { getCircuitNotes, getRacePackingList } from "@/lib/companion/packing"
import type { RacePackingList } from "@/lib/companion/packing"
import { getRacePlugPracticalities } from "@/lib/companion/plugs"
import type { RacePlugPracticalities } from "@/lib/companion/plugs"
import type {
  Country,
  CircuitNote,
  PracticalityNote
} from "@/lib/companion/schemas"
import {
  candidateRateIds,
  getCompanionExchangeRate,
  getCompanionRaceWeather,
  loadDefaultFxStore,
  type CompanionWeather,
  type FxRateRow,
  type FxStore,
  type WeatherStore
} from "@/lib/companion/weather-fx"
import { slugify } from "@/lib/series"

/**
 * Everything the race page's "Race weekend essentials" section reads, gathered
 * in one place so the section renders from plain data. Each part is read on its
 * own and degrades on its own: a country with no record, a race with no packing
 * list or a feed that is down leaves that part out and never the page.
 */

/** The three home currencies a visitor is most likely to price a trip in. */
export const COMPANION_RATE_BASES = ["GBP", "USD", "EUR"] as const

export type CompanionRate = Extract<
  Awaited<ReturnType<typeof getCompanionExchangeRate>>,
  { kind: "rate" }
>

export type CompanionNotes = {
  money: PracticalityNote[]
  connectivity: PracticalityNote[]
  apps: PracticalityNote[]
}

export type RaceCompanionData = {
  raceSlug: string | null
  /** Race day, `YYYY-MM-DD`, as the weather and time zone readers took it. */
  raceDay: string
  country: Country | null
  plugs: RacePlugPracticalities | null
  packing: RacePackingList | null
  circuitNotes: CircuitNote | null
  weather: CompanionWeather
  /** Rates into the host currency. Empty when none can be shown. */
  rates: CompanionRate[]
  notes: CompanionNotes
}

export type RaceCompanionInput = {
  raceId: string
  raceSlug: string | null
  /** Race day: a `YYYY-MM-DD` or ISO timestamp. */
  raceDate: string
  /** The circuit's country as the race row stores it. */
  country: string | null
  circuitName: string | null
  /** For tests. Defaults to the current time. */
  now?: Date
  /** For tests. Default to the cached database readers. */
  weatherStore?: WeatherStore
  fxStore?: FxStore
}

export function notesFor(
  circuitSlug: string | null,
  countryCode: string | null,
  raceSlug: string | null,
  today: string
): CompanionNotes {
  const result: CompanionNotes = { money: [], connectivity: [], apps: [] }
  for (const note of getCompanionDataset().practicality_notes) {
    if (note.expires_on !== undefined && note.expires_on < today) continue
    const scope = note.scope
    const applies =
      (scope.type === "country" && scope.country_code === countryCode) ||
      (scope.type === "circuit" && scope.circuit_slug === circuitSlug) ||
      (scope.type === "race" && scope.race_slug === raceSlug)
    if (!applies) continue
    if (
      note.kind === "money" ||
      note.kind === "connectivity" ||
      note.kind === "apps"
    ) {
      result[note.kind].push(note)
    }
  }
  // The venue's own notes come before the country's.
  const venueFirst = (a: PracticalityNote, b: PracticalityNote) =>
    Number(a.scope.type === "country") - Number(b.scope.type === "country")
  for (const list of Object.values(result)) list.sort(venueFirst)
  return result
}

/**
 * A store that answers several rate questions from one read. The first
 * question reads every id the group needs; the rest wait for the same rows.
 * It lives for one call, so nothing is shared between requests.
 */
function sharedFxStore(ids: string[], store: FxStore | undefined): FxStore {
  let rows: Promise<FxRateRow[]> | undefined
  return {
    readRates: async wanted => {
      rows ??= (async () =>
        (store ?? (await loadDefaultFxStore())).readRates(ids))()
      const keep = new Set(wanted)
      return (await rows).filter(row => keep.has(row.id))
    }
  }
}

async function ratesInto(
  currency: string,
  now: Date,
  store: FxStore | undefined
): Promise<CompanionRate[]> {
  const bases = COMPANION_RATE_BASES.filter(base => base !== currency)
  // The reader asks for rates by the trimmed upper-case code.
  const target = currency.trim().toUpperCase()
  const shared = sharedFxStore(
    [...new Set(bases.flatMap(base => candidateRateIds(base, target)))],
    store
  )
  const readings = await Promise.all(
    bases.map(base =>
      getCompanionExchangeRate({
        baseCurrency: base,
        targetCurrency: currency,
        now,
        store: shared
      })
    )
  )
  return readings.filter(
    (reading): reading is CompanionRate => reading.kind === "rate"
  )
}

async function gatherRaceCompanion(
  input: RaceCompanionInput
): Promise<RaceCompanionData | null> {
  const now = input.now ?? new Date()
  const today = todayIso(now)
  const packing = input.raceSlug
    ? tryCompanion(() => getRacePackingList(input.raceSlug as string))
    : null
  const packingValue = packing?.ok ? packing.value : null

  const circuitSlug =
    packingValue?.race.circuit_slug ??
    (input.circuitName ? slugify(input.circuitName) : null)
  const countryKey = packingValue?.race.country_code ?? input.country
  const country = countryKey
    ? tryCompanion(() => getCompanionCountry(countryKey))
    : null
  const countryValue = country?.ok ? country.value : null
  const plugs = countryKey
    ? tryCompanion(() => getRacePlugPracticalities(countryKey))
    : null
  const raceDay = input.raceDate.slice(0, 10)

  const [weather, rates] = await Promise.all([
    circuitSlug
      ? getCompanionRaceWeather({
          circuitSlug,
          raceDate: input.raceDate,
          raceId: input.raceId,
          now,
          store: input.weatherStore
        })
      : Promise.resolve<CompanionWeather>({
          kind: "unavailable",
          race_date: raceDay,
          error: {
            _tag: "CompanionValidationError",
            humanMessage: "This race has no circuit to read weather for.",
            nextAction: "Check the organiser's site for the forecast."
          }
        }),
    countryValue
      ? ratesInto(countryValue.currency.code, now, input.fxStore)
      : Promise.resolve([])
  ])

  const data: RaceCompanionData = {
    raceSlug: input.raceSlug,
    raceDay,
    country: countryValue,
    plugs: plugs?.ok ? plugs.value : null,
    packing: packingValue,
    circuitNotes: circuitSlug ? getCircuitNotes(circuitSlug) : null,
    weather,
    rates,
    notes: notesFor(
      circuitSlug,
      countryValue?.code ?? null,
      input.raceSlug,
      today
    )
  }
  return raceCompanionHasContent(data) ? data : null
}

/**
 * Gathers the essentials for one race. Resolves to `null` when there is nothing
 * to show at all, so the page leaves the section and its jump link out. Never
 * throws: an unexpected failure is logged on the server and the race page
 * renders without the section.
 */
export async function loadRaceCompanion(
  input: RaceCompanionInput
): Promise<RaceCompanionData | null> {
  try {
    return await gatherRaceCompanion(input)
  } catch (error) {
    console.error("[companion] race companion read failed", error)
    return null
  }
}

/** True when at least one part of the section has something to show. */
export function raceCompanionHasContent(data: RaceCompanionData): boolean {
  return Boolean(
    data.country ||
      data.plugs ||
      data.packing ||
      data.weather.kind !== "unavailable" ||
      data.rates.length > 0 ||
      data.notes.money.length ||
      data.notes.connectivity.length ||
      data.notes.apps.length
  )
}
