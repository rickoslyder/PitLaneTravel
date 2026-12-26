import { z } from "zod"
import { API_BASE_PATH } from "@/lib/api/v1/constants"
import type { EndpointDef } from "@/lib/api/v1/endpoint"
import { errors } from "@/lib/api/v1/errors"
import { recordProvenance } from "@/lib/api/v1/provenance"
import {
  racePackingDataSchema,
  racePracticalitiesDataSchema,
  raceDetailDataSchema,
  raceListDataSchema,
  raceSummarySchema,
  seriesSchema,
  type RaceSummary
} from "@/lib/api/v1/schemas"
import { isoDateSchema, todayIso } from "@/lib/companion/dates"
import { normalizeCountryCode } from "@/lib/companion/country-normaliser"
import {
  getCompanionCountry,
  getCompanionDataset,
  tryCompanion
} from "@/lib/companion/loader"
import { getCircuitNotes, getRacePackingList } from "@/lib/companion/packing"
import { getRacePlugPracticalities } from "@/lib/companion/plugs"
import { notesFor } from "@/lib/companion/race-companion"
import type { RaceCalendarEntry } from "@/lib/companion/schemas"

/** The race slug in the path. Unknown slugs answer 404, not 400. */
export const slugParamsSchema = z
  .object({
    slug: z
      .string()
      .min(1)
      .max(160)
      .describe("Race slug, as returned by GET /api/v1/races.")
  })
  .strict()

export function findRace(slug: string): RaceCalendarEntry {
  const entry = getCompanionDataset().race_calendar.find(
    race => race.race_slug === slug
  )
  if (!entry) throw errors.raceNotFound(slug)
  return entry
}

export function toRaceSummary(entry: RaceCalendarEntry): RaceSummary {
  const country = tryCompanion(() => getCompanionCountry(entry.country_code))
  const base = `${API_BASE_PATH}/races/${entry.race_slug}`
  return raceSummarySchema.parse({
    slug: entry.race_slug,
    series: entry.series,
    event: entry.event,
    season: Number(entry.start.slice(0, 4)),
    circuit_slug: entry.circuit_slug,
    country_code: entry.country_code,
    country_name: country.ok ? country.value.name : null,
    start: entry.start,
    end: entry.end,
    links: {
      self: base,
      practicalities: `${base}/practicalities`,
      packing: `${base}/packing`,
      weather: `${base}/weather`
    },
    sources: entry.sources,
    verified_at: entry.verified_at,
    review_by: entry.review_by
  })
}

function raceRef(entry: RaceCalendarEntry) {
  return {
    label: `race ${entry.race_slug}`,
    sources: entry.sources,
    verified_at: entry.verified_at,
    review_by: entry.review_by
  }
}

// ---------------------------------------------------------------------------
// GET /api/v1/races
// ---------------------------------------------------------------------------

const listQuerySchema = z
  .object({
    series: seriesSchema.optional(),
    season: z.coerce
      .number()
      .int()
      .min(2000)
      .max(2100)
      .optional()
      .describe("Calendar year the race weekend starts in."),
    country: z
      .string()
      .min(2)
      .max(60)
      .optional()
      .describe(
        "Host country: an ISO 3166-1 alpha-2 code such as GB, or a common name such as United Kingdom."
      ),
    from: isoDateSchema
      .optional()
      .describe("Races whose weekend ends on or after this day, YYYY-MM-DD."),
    to: isoDateSchema
      .optional()
      .describe(
        "Races whose weekend starts on or before this day, YYYY-MM-DD."
      ),
    limit: z.coerce.number().int().min(1).max(100).default(50),
    offset: z.coerce.number().int().min(0).default(0)
  })
  .strict()

export const listRaces: EndpointDef<
  z.ZodObject<Record<string, never>, "strict">,
  typeof listQuerySchema,
  typeof raceListDataSchema
> = {
  operationId: "listRaces",
  path: `${API_BASE_PATH}/races`,
  summary: "List and find races",
  description:
    "Race weekends on the calendar, earliest first. Filter by series, season, host country and date range.",
  tags: ["Races"],
  pathParams: z.object({}).strict(),
  query: listQuerySchema,
  data: raceListDataSchema,
  example: { params: {}, query: { series: "f1", season: "2027", limit: "2" } },
  errors: [],
  async run({ query, now }) {
    const { series, season, from, to, limit, offset } = query
    let country: string | null = null
    if (query.country !== undefined) {
      country = normalizeCountryCode(query.country)
      if (!country) {
        throw errors.invalidParameters([
          {
            parameter: "country",
            message:
              "Not a recognised country. Use an ISO 3166-1 alpha-2 code such as GB, or a common name."
          }
        ])
      }
    }
    if (from !== undefined && to !== undefined && to < from) {
      throw errors.invalidParameters([
        { parameter: "to", message: "`to` must not be earlier than `from`." }
      ])
    }

    const calendar = getCompanionDataset().race_calendar
    const matches = calendar
      .filter(
        race =>
          (series === undefined || race.series === series) &&
          (season === undefined || Number(race.start.slice(0, 4)) === season) &&
          (country === null || race.country_code === country) &&
          (from === undefined || race.end >= from) &&
          (to === undefined || race.start <= to)
      )
      .sort(
        (a, b) =>
          a.start.localeCompare(b.start) ||
          a.race_slug.localeCompare(b.race_slug)
      )
    const page = matches.slice(offset, offset + limit)
    // An empty page still says which calendar it was read from.
    const behind = page.length > 0 ? page : calendar
    const next = offset + page.length

    return {
      data: {
        races: page.map(toRaceSummary),
        filters: {
          series: series ?? null,
          season: season ?? null,
          country,
          from: from ?? null,
          to: to ?? null
        }
      },
      provenance: recordProvenance(behind.map(raceRef), todayIso(now)),
      pagination: {
        total: matches.length,
        count: page.length,
        limit,
        offset,
        next_offset: next < matches.length ? next : null
      }
    }
  }
}

// ---------------------------------------------------------------------------
// GET /api/v1/races/{slug} and its sub-resources
// ---------------------------------------------------------------------------

const noQuerySchema = z.object({}).strict()

export const getRace: EndpointDef<
  typeof slugParamsSchema,
  typeof noQuerySchema,
  typeof raceDetailDataSchema
> = {
  operationId: "getRace",
  path: `${API_BASE_PATH}/races/{slug}`,
  summary: "Get one race",
  description: "One race weekend with its host country basics.",
  tags: ["Races"],
  pathParams: slugParamsSchema,
  query: noQuerySchema,
  data: raceDetailDataSchema,
  example: { params: { slug: "bahrain-grand-prix-2027-f1-2027" }, query: {} },
  errors: ["race_not_found"],
  async run({ params, now }) {
    const entry = findRace(params.slug)
    const found = tryCompanion(() => getCompanionCountry(entry.country_code))
    const country = found.ok ? found.value : null
    return {
      data: {
        race: toRaceSummary(entry),
        country: country
          ? {
              code: country.code,
              name: country.name,
              currency: country.currency,
              time_zones: country.time_zones
            }
          : null
      },
      provenance: recordProvenance(
        [
          raceRef(entry),
          ...(country
            ? [{ label: `country ${country.code}`, ...pick(country) }]
            : [])
        ],
        todayIso(now)
      )
    }
  }
}

export const getRacePracticalities: EndpointDef<
  typeof slugParamsSchema,
  typeof noQuerySchema,
  typeof racePracticalitiesDataSchema
> = {
  operationId: "getRacePracticalities",
  path: `${API_BASE_PATH}/races/{slug}/practicalities`,
  summary: "Country facts, plugs, connectivity and venue notes",
  description:
    "Host country facts, sockets and adapter guidance for UK, US and EU travellers, money, connectivity and app notes, and the venue's notes where verified. Anything not sourced is left out.",
  tags: ["Race companion"],
  pathParams: slugParamsSchema,
  query: noQuerySchema,
  data: racePracticalitiesDataSchema,
  example: { params: { slug: "bahrain-grand-prix-2027-f1-2027" }, query: {} },
  errors: ["race_not_found"],
  async run({ params, now }) {
    const entry = findRace(params.slug)
    const today = todayIso(now)
    const countryRead = tryCompanion(() =>
      getCompanionCountry(entry.country_code)
    )
    const plugsRead = tryCompanion(() =>
      getRacePlugPracticalities(entry.country_code)
    )
    const country = countryRead.ok ? countryRead.value : null
    const plugs = plugsRead.ok ? plugsRead.value : null
    const notes = notesFor(
      entry.circuit_slug,
      entry.country_code,
      entry.race_slug,
      today
    )
    const venue = getCircuitNotes(entry.circuit_slug)

    return {
      data: {
        race: toRaceSummary(entry),
        country,
        plugs: plugs && {
          ...plugs,
          verification: {
            ...plugs.verification,
            cross_check: plugs.verification.cross_check ?? null
          }
        },
        notes,
        venue
      },
      provenance: recordProvenance(
        [
          raceRef(entry),
          ...(country
            ? [{ label: `country ${country.code}`, ...pick(country) }]
            : []),
          ...(plugs ? [{ label: `plugs ${plugs.code}`, ...pick(plugs) }] : []),
          ...[...notes.money, ...notes.connectivity, ...notes.apps].map(
            note => ({ label: `note ${note.id}`, ...pick(note) })
          ),
          ...(venue
            ? [{ label: `venue ${venue.circuit_slug}`, ...pick(venue) }]
            : [])
        ],
        today
      )
    }
  }
}

export const getRacePacking: EndpointDef<
  typeof slugParamsSchema,
  typeof noQuerySchema,
  typeof racePackingDataSchema
> = {
  operationId: "getRacePacking",
  path: `${API_BASE_PATH}/races/{slug}/packing`,
  summary: "Packing list for a race",
  description:
    "The composed packing list with a reason for every item, and the climate normals it was built from. A `draft` list has not been reviewed yet.",
  tags: ["Race companion"],
  pathParams: slugParamsSchema,
  query: noQuerySchema,
  data: racePackingDataSchema,
  example: { params: { slug: "bahrain-grand-prix-2027-f1-2027" }, query: {} },
  errors: ["race_not_found"],
  async run({ params, now }) {
    const entry = findRace(params.slug)
    const { list, climate } = getRacePackingList(entry.race_slug)
    return {
      data: { race: toRaceSummary(entry), list, climate },
      provenance: recordProvenance(
        [
          raceRef(entry),
          { label: `packing list ${list.id}`, ...pick(list) },
          { label: `climate ${climate.circuit_slug}`, ...pick(climate) }
        ],
        todayIso(now)
      )
    }
  }
}

/** The provenance fields of a sourced record. */
function pick(record: {
  sources: RaceCalendarEntry["sources"]
  verified_at: string
  review_by: string
}) {
  return {
    sources: record.sources,
    verified_at: record.verified_at,
    review_by: record.review_by
  }
}
