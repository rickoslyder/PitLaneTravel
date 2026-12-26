import type {
  RaceCompanionData,
  CompanionNotes
} from "@/lib/companion/race-companion"
import type { Source } from "@/lib/companion/provenance"
import type { CircuitNote } from "@/lib/companion/schemas"
import type { RaceTicketPrices } from "@/data/race-ticket-status"
import { formatRaceWeekendLabel } from "@/lib/race-datetime"
import { ticketKeyFact } from "@/lib/race-key-facts"
import {
  officialSellerHref,
  officialTicketStatusEntry
} from "@/lib/public-ticket-status"
import { SITE_ORIGIN } from "@/lib/site-metadata"
import type { RaceWithCircuitAndSeries } from "@/types/database"

export const RACE_TWIN_SCHEMA_VERSION = 1

export type RaceTwinRaceInput = RaceWithCircuitAndSeries & {
  slug: string
  circuit: NonNullable<RaceWithCircuitAndSeries["circuit"]>
}

export type RaceTwinSource = Source & {
  /** Day the fact that cites this source was last checked. */
  checked_on: string
  /** Fact groups that cite this source. */
  applies_to: string[]
}

export type RaceTwinCheckedOn = {
  race_record: string
  ticket_status: string | null
  country: string | null
  plugs: string | null
  packing: string | null
  bag_policy: string | null
  climate: string | null
  weather: string | null
  exchange_rates: string | null
}

export type RaceTwinTicketStatus = {
  status: string
  label: string
  checked_on: string
  seller: { name: string; url: string } | null
  on_sale_date: string | null
  single_day_on_sale_date: string | null
  prices: RaceTicketPrices | null
}

export type RaceTwinCompanion = {
  country: RaceCompanionData["country"]
  plugs: RaceCompanionData["plugs"]
  practicalities: { notes: CompanionNotes }
  packing: RaceCompanionData["packing"]
  bag_policy: NonNullable<CircuitNote["bag_policy"]> | null
  circuit_notes: RaceCompanionData["circuitNotes"]
  weather: RaceCompanionData["weather"] | null
  exchange_rates: RaceCompanionData["rates"]
}

export type RaceTwin = {
  schema_version: typeof RACE_TWIN_SCHEMA_VERSION
  generated_at: string
  updated_at: string
  canonical_url: string
  json_url: string
  race: {
    id: string
    slug: string
    name: string
    series: {
      slug: string
      name: string
      short_name: string
    } | null
    season: number
    round: number | null
    status: string
    dates: {
      date: string
      weekend_start: string | null
      weekend_end: string | null
      label: string
    }
    circuit: {
      id: string
      name: string
      location: string | null
      country: string | null
      timezone_id: string | null
      latitude: number | null
      longitude: number | null
    } | null
  }
  ticket_status: RaceTwinTicketStatus | null
  companion: RaceTwinCompanion
  checked_on: RaceTwinCheckedOn
  sources: RaceTwinSource[]
}

function dayOf(value: string | null | undefined): string | null {
  if (!value) return null
  const day = value.slice(0, 10)
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null
}

function emptyNotes(): CompanionNotes {
  return { money: [], connectivity: [], apps: [] }
}

function collectSources(companion: RaceCompanionData | null): RaceTwinSource[] {
  const sources = new Map<string, RaceTwinSource>()
  const add = (field: string, list: readonly Source[], checkedOn: string) => {
    for (const source of list) {
      const key = `${source.url}|${checkedOn}`
      const existing = sources.get(key)
      if (existing) {
        if (!existing.applies_to.includes(field))
          existing.applies_to.push(field)
        continue
      }
      sources.set(key, {
        ...source,
        checked_on: checkedOn,
        applies_to: [field]
      })
    }
  }
  if (!companion) return []

  if (companion.country) {
    add("country", companion.country.sources, companion.country.verified_at)
  }
  if (companion.plugs) {
    add("plugs", companion.plugs.sources, companion.plugs.verified_at)
  }
  if (companion.packing) {
    add(
      "race_calendar",
      companion.packing.race.sources,
      companion.packing.race.verified_at
    )
    add(
      "packing",
      companion.packing.list.sources,
      companion.packing.list.verified_at
    )
    add(
      "climate",
      companion.packing.climate.sources,
      companion.packing.climate.verified_at
    )
  }
  if (companion.circuitNotes) {
    add(
      "circuit_notes",
      companion.circuitNotes.sources,
      companion.circuitNotes.verified_at
    )
    const policy = companion.circuitNotes.bag_policy
    if (policy) {
      add("bag_policy", [policy.source], policy.verified_at)
    }
  }
  for (const note of [
    ...companion.notes.money,
    ...companion.notes.connectivity,
    ...companion.notes.apps
  ]) {
    add("practicalities", note.sources, note.verified_at)
  }
  if (companion.weather.kind === "climatology") {
    add("weather", companion.weather.sources, companion.weather.verified_at)
  }
  return [...sources.values()].sort(
    (a, b) =>
      a.url.localeCompare(b.url) || a.checked_on.localeCompare(b.checked_on)
  )
}

function ticketStatus(slug: string): RaceTwinTicketStatus | null {
  const entry = officialTicketStatusEntry(slug)
  if (!entry) return null
  const sellerUrl = officialSellerHref(entry)
  const fact = ticketKeyFact(slug)
  return {
    status: entry.status,
    label: fact?.label ?? entry.label ?? entry.status.replace(/_/g, " "),
    checked_on: entry.checkedOn,
    seller: sellerUrl ? { name: entry.sellerName, url: sellerUrl } : null,
    on_sale_date: entry.onSaleDate ?? null,
    single_day_on_sale_date: entry.singleDayOnSaleDate ?? null,
    prices: entry.prices ?? null
  }
}

/**
 * The JSON twin of one race page. One schema for every series: race identity,
 * dates and circuit, the checked ticket status, the companion record the page
 * renders, per-fact checked dates and the flattened source list.
 */
export function buildRaceTwin(input: {
  race: RaceTwinRaceInput
  companion: RaceCompanionData | null
  now: Date
}): RaceTwin {
  const { race, companion, now } = input
  const slug = race.slug
  const circuit = race.circuit
  const ticket = ticketStatus(slug)
  const weather = companion?.weather ?? null
  const rates = companion?.rates ?? []
  const oldestRate = rates.reduce<string | null>((oldest, rate) => {
    const fetched = rate.fetched_at
    if (!oldest || fetched < oldest) return fetched
    return oldest
  }, null)

  return {
    schema_version: RACE_TWIN_SCHEMA_VERSION,
    generated_at: now.toISOString(),
    updated_at: race.updated_at,
    canonical_url: `${SITE_ORIGIN}/races/${slug}`,
    json_url: `${SITE_ORIGIN}/races/${slug}.json`,
    race: {
      id: race.id,
      slug,
      name: race.name,
      series: race.series
        ? {
            slug: race.series.slug,
            name: race.series.name,
            short_name: race.series.short_name
          }
        : null,
      season: race.season,
      round: race.round ?? null,
      status: race.status,
      dates: {
        date: race.date,
        weekend_start: race.weekend_start,
        weekend_end: race.weekend_end,
        label: formatRaceWeekendLabel(race)
      },
      circuit: {
        id: circuit.id,
        name: circuit.name,
        location: circuit.location ?? null,
        country: circuit.country ?? null,
        timezone_id: circuit.timezone_id ?? null,
        latitude: Number.isFinite(circuit.latitude) ? circuit.latitude : null,
        longitude: Number.isFinite(circuit.longitude) ? circuit.longitude : null
      }
    },
    ticket_status: ticket,
    companion: {
      country: companion?.country ?? null,
      plugs: companion?.plugs ?? null,
      practicalities: {
        notes: companion?.notes ?? emptyNotes()
      },
      packing: companion?.packing ?? null,
      bag_policy: companion?.circuitNotes?.bag_policy ?? null,
      circuit_notes: companion?.circuitNotes ?? null,
      weather,
      exchange_rates: rates
    },
    checked_on: {
      race_record: dayOf(race.updated_at) ?? race.updated_at.slice(0, 10),
      ticket_status: ticket?.checked_on ?? null,
      country: companion?.country?.verified_at ?? null,
      plugs: companion?.plugs?.verified_at ?? null,
      packing: companion?.packing?.list.verified_at ?? null,
      bag_policy: companion?.circuitNotes?.bag_policy?.verified_at ?? null,
      climate:
        companion?.packing?.climate.verified_at ??
        (weather?.kind === "climatology" ? weather.verified_at : null),
      weather:
        weather?.kind === "forecast"
          ? dayOf(weather.fetched_at)
          : weather?.kind === "climatology"
            ? weather.verified_at
            : null,
      exchange_rates: dayOf(oldestRate)
    },
    sources: collectSources(companion)
  }
}
