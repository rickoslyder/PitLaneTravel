import { z } from "zod"
import { SCHEMA_VERSION } from "@/lib/api/v1/constants"
import { isoDateSchema } from "@/lib/companion/dates"
import { ADAPTER_ORIGINS, PLUG_LETTERS } from "@/lib/companion/plug-guidance"
import { sourceSchema } from "@/lib/companion/provenance"
import {
  circuitNoteSchema,
  countrySchema,
  packingListSchema,
  practicalityNoteSchema
} from "@/lib/companion/schemas"
import {
  climatologyWeatherSchema,
  forecastWeatherSchema,
  fxRateSchema
} from "@/lib/companion/weather-fx"

/**
 * Response schemas for `/api/v1`. Every body is checked against these before
 * it leaves the server, and the OpenAPI document is generated from them, so
 * the two cannot drift apart.
 */

export const SERIES = [
  "f1",
  "wec",
  "motogp",
  "formula-e",
  "indycar",
  "nascar"
] as const
export const seriesSchema = z
  .enum(SERIES)
  .describe("Series slug: f1, wec, motogp, formula-e, indycar or nascar.")

const timestampSchema = z.string().datetime()

// ---------------------------------------------------------------------------
// Provenance and freshness: on every success body
// ---------------------------------------------------------------------------

/** Curated records read from the repository's sourced companion files. */
export const recordProvenanceSchema = z
  .object({
    kind: z.literal("record"),
    sources: z.array(sourceSchema).min(1),
    /** The oldest `verified_at` among the records behind this answer. */
    verified_at: isoDateSchema,
    /** The earliest `review_by` among them. */
    review_by: isoDateSchema,
    /** True when any record is past its `review_by` date. */
    stale: z.boolean(),
    /** Which records are past `review_by`, empty when `stale` is false. */
    stale_records: z.array(z.string())
  })
  .strict()

/** Machine-written feeds (forecast, exchange rate), with their own timestamps. */
export const liveFeedProvenanceSchema = z
  .object({
    kind: z.literal("live_feed"),
    provider: z.string().min(1),
    source_url: z.string().url(),
    fetched_at: timestampSchema,
    as_of: timestampSchema,
    age_hours: z.number().min(0),
    stale: z.boolean(),
    stale_after_hours: z.number().positive()
  })
  .strict()

/** Facts read from a venue's own seating and ticket pages on one check day. */
export const checkedPagesProvenanceSchema = z
  .object({
    kind: z.literal("checked_pages"),
    /** The day the venue's pages were read. Null when none were. */
    checked_on: isoDateSchema.nullable(),
    sources: z.array(
      z.object({ label: z.string().min(1), url: z.string().url() }).strict()
    ),
    /** True when the pages were never read or the check is older than `stale_after_days`. */
    stale: z.boolean(),
    stale_after_days: z.number().int().positive(),
    note: z.string().min(1)
  })
  .strict()

export const provenanceSchema = z.discriminatedUnion("kind", [
  recordProvenanceSchema,
  liveFeedProvenanceSchema,
  checkedPagesProvenanceSchema
])

export type Provenance = z.infer<typeof provenanceSchema>

// ---------------------------------------------------------------------------
// Envelope
// ---------------------------------------------------------------------------

export const paginationSchema = z
  .object({
    total: z.number().int().min(0),
    count: z.number().int().min(0),
    limit: z.number().int().min(1),
    offset: z.number().int().min(0),
    next_offset: z.number().int().min(0).nullable()
  })
  .strict()

export type Pagination = z.infer<typeof paginationSchema>

export function successEnvelope<T extends z.ZodTypeAny>(data: T) {
  return z
    .object({
      schema_version: z.literal(SCHEMA_VERSION),
      generated_at: timestampSchema,
      data,
      provenance: provenanceSchema,
      pagination: paginationSchema.optional()
    })
    .strict()
}

// ---------------------------------------------------------------------------
// Races
// ---------------------------------------------------------------------------

export const raceLinksSchema = z
  .object({
    self: z.string(),
    practicalities: z.string(),
    packing: z.string(),
    weather: z.string()
  })
  .strict()

export const raceSummarySchema = z
  .object({
    slug: z.string().min(1),
    series: seriesSchema,
    event: z.string().min(1),
    /** Calendar year the race weekend starts in. */
    season: z.number().int(),
    circuit_slug: z.string().min(1),
    /** ISO 3166-1 alpha-2 code of the host country. */
    country_code: z.string().regex(/^[A-Z]{2}$/),
    country_name: z.string().min(1).nullable(),
    /** First and last day of the race weekend, `YYYY-MM-DD`. */
    start: isoDateSchema,
    end: isoDateSchema,
    links: raceLinksSchema,
    sources: z.array(sourceSchema).min(1),
    verified_at: isoDateSchema,
    review_by: isoDateSchema
  })
  .strict()

export type RaceSummary = z.infer<typeof raceSummarySchema>

export const raceListDataSchema = z
  .object({
    races: z.array(raceSummarySchema),
    filters: z
      .object({
        series: seriesSchema.nullable(),
        season: z.number().int().nullable(),
        country: z
          .string()
          .regex(/^[A-Z]{2}$/)
          .nullable(),
        from: isoDateSchema.nullable(),
        to: isoDateSchema.nullable()
      })
      .strict()
  })
  .strict()

const countryBriefSchema = z
  .object({
    code: z.string().regex(/^[A-Z]{2}$/),
    name: z.string().min(1),
    currency: z
      .object({
        code: z.string().regex(/^[A-Z]{3}$/),
        name: z.string().min(1),
        symbol: z.string().min(1)
      })
      .strict(),
    time_zones: z.array(z.string().min(1)).min(1)
  })
  .strict()

export const raceDetailDataSchema = z
  .object({
    race: raceSummarySchema,
    country: countryBriefSchema.nullable()
  })
  .strict()

// ---------------------------------------------------------------------------
// Practicalities
// ---------------------------------------------------------------------------

const plugLetterSchema = z.enum(PLUG_LETTERS)
const originSchema = z.enum(ADAPTER_ORIGINS)

const adapterGuidanceSchema = z
  .object({
    adapter_needed: z.boolean(),
    adapter_plug_types: z.array(plugLetterSchema),
    voltage: z.enum(["same", "check_device_rating"]),
    frequency: z.enum(["same", "check_device_rating"])
  })
  .strict()

function perOrigin<T extends z.ZodTypeAny>(schema: T) {
  return z
    .object(
      Object.fromEntries(
        ADAPTER_ORIGINS.map(origin => [origin, schema])
      ) as Record<(typeof ADAPTER_ORIGINS)[number], T>
    )
    .strict()
}

export const racePlugsSchema = z
  .object({
    code: z.string().regex(/^[A-Z]{2}$/),
    name: z.string().min(1),
    plug_types: z.array(
      z
        .object({
          letter: plugLetterSchema,
          diagrams: z.object({ socket: z.string(), pair: z.string() }).strict(),
          note: z.string().nullable()
        })
        .strict()
    ),
    voltage: z
      .object({
        raw: z.array(z.string().min(1)).min(1),
        nominal_v: z.array(z.number().int()).min(1),
        min_v: z.number().int(),
        max_v: z.number().int()
      })
      .strict(),
    frequency: z
      .object({
        raw: z.array(z.string().min(1)).min(1),
        hz: z.array(z.union([z.literal(50), z.literal(60)])).min(1)
      })
      .strict(),
    adapter_guidance: perOrigin(adapterGuidanceSchema),
    verification: z
      .object({
        basis: z.enum(["world_plugs_mirror", "cross_checked"]),
        cross_check: z
          .object({
            edition_year: z.number().int(),
            plug_types: z.array(plugLetterSchema).min(1),
            frequency_hz: z
              .array(z.union([z.literal(50), z.literal(60)]))
              .min(1),
            note: z.string().min(1).optional()
          })
          .strict()
          .nullable(),
        /** Origins whose advice would change if the independent reading were right. Show "confirm before you travel". */
        adapter_guidance_disputed_origins: z.array(originSchema),
        curated_additions: z.array(plugLetterSchema)
      })
      .strict(),
    sources: z.array(sourceSchema).min(1),
    verified_at: isoDateSchema,
    review_by: isoDateSchema,
    voltage_text: z.string().min(1),
    frequency_text: z.string().min(1),
    by_origin: perOrigin(
      adapterGuidanceSchema.extend({
        /** One sentence a traveller can act on. */
        headline: z.string().min(1),
        disputed: z.boolean()
      })
    )
  })
  .strict()

export const racePracticalitiesDataSchema = z
  .object({
    race: raceSummarySchema,
    country: countrySchema.nullable(),
    plugs: racePlugsSchema.nullable(),
    notes: z
      .object({
        money: z.array(practicalityNoteSchema),
        connectivity: z.array(practicalityNoteSchema),
        apps: z.array(practicalityNoteSchema)
      })
      .strict(),
    /** Terrain, walking, shade and signal notes, and the organiser's bag policy, when verified. */
    venue: circuitNoteSchema.nullable()
  })
  .strict()

// ---------------------------------------------------------------------------
// Packing
// ---------------------------------------------------------------------------

const monthNormalsSchema = z
  .object({
    month: z.number().int().min(1).max(12),
    mean_c: z.number(),
    mean_max_c: z.number(),
    mean_min_c: z.number(),
    precipitation_mm: z.number().min(0),
    rain_days_1mm: z.number().min(0),
    rain_days_10mm: z.number().min(0)
  })
  .strict()

export const climateProfileSchema = z
  .object({
    circuit_slug: z.string().min(1),
    month: z.number().int().min(1).max(12),
    month_name: z.string().min(1),
    kind: z.literal("historical_normals"),
    disclaimer: z.string().min(1),
    basis: z.enum(["station_normals", "modelled_reanalysis"]),
    reference_period: z.string().regex(/^\d{4}-\d{4}$/),
    station: z
      .object({
        id: z.string().min(1),
        name: z.string().min(1),
        lat: z.number(),
        lng: z.number(),
        elevation_m: z.number(),
        distance_km: z.number().min(0)
      })
      .strict(),
    normals: monthNormalsSchema,
    caveat: z.string().min(1).nullable(),
    sources: z.array(sourceSchema).min(1),
    verified_at: isoDateSchema,
    review_by: isoDateSchema
  })
  .strict()

export const racePackingDataSchema = z
  .object({
    race: raceSummarySchema,
    list: packingListSchema,
    climate: climateProfileSchema
  })
  .strict()

// ---------------------------------------------------------------------------
// Weather
// ---------------------------------------------------------------------------

export const raceWeatherDataSchema = z
  .object({
    race: raceSummarySchema,
    /** The day this outlook is for, `YYYY-MM-DD`. */
    for_date: isoDateSchema,
    /** `weekend_end` when `date` was not given, `requested` when it was. */
    date_basis: z.enum(["weekend_end", "requested"]),
    /** A labelled forecast, or climate normals when no usable forecast exists. */
    weather: z.discriminatedUnion("kind", [
      forecastWeatherSchema,
      climatologyWeatherSchema
    ])
  })
  .strict()

// ---------------------------------------------------------------------------
// Exchange rate
// ---------------------------------------------------------------------------

export const exchangeRateDataSchema = fxRateSchema

// ---------------------------------------------------------------------------
// Grandstands
// ---------------------------------------------------------------------------

const roofSchema = z.enum(["yes", "no", "partly", "unconfirmed"])
const screenSchema = z.enum(["yes", "no", "unconfirmed"])

const officialFactSchema = z
  .object({
    value: z.string().min(1),
    source_url: z.string().url(),
    source_label: z.string().min(1)
  })
  .strict()

export const grandstandSchema = z
  .object({
    slug: z.string().min(1),
    name: z.string().min(1),
    description: z.string().nullable(),
    /** Score out of 5 for the view from this stand, or null. */
    view_rating: z.number().min(0).max(5).nullable(),
    roof: roofSchema,
    big_screen: screenSchema,
    /** Relative band among the stands at this circuit, not a ticket price. */
    price_band: z.string().nullable(),
    sun_exposure: z.string().nullable(),
    best_for: z.string().nullable(),
    views_of: z.array(z.string()).nullable(),
    pros: z.array(z.string()).nullable(),
    cons: z.array(z.string()).nullable(),
    note: z.string().nullable(),
    /** What the venue's own pages say about this stand, when they were read. */
    official: z
      .object({
        official_name: z.string().nullable(),
        location: officialFactSchema.nullable(),
        cover: officialFactSchema.nullable(),
        screen: officialFactSchema.nullable(),
        listed_price: z
          .object({
            amount: z.number().positive(),
            /** ISO 4217 code as the seller shows it. Never converted. */
            currency: z.string().regex(/^[A-Z]{3}$/),
            ticket: z.string().min(1),
            year: z.number().int().nullable(),
            from: z.boolean(),
            edition_note: z.string().nullable(),
            source_url: z.string().url(),
            source_label: z.string().min(1)
          })
          .strict()
          .nullable()
      })
      .strict()
      .nullable(),
    sources: z.array(
      z.object({ label: z.string().min(1), url: z.string().url() }).strict()
    )
  })
  .strict()

const filterOptionSchema = z
  .object({ value: z.string(), label: z.string() })
  .strict()

export const GRANDSTAND_COVER_FILTERS = [
  "covered",
  "partly",
  "uncovered",
  "unconfirmed",
  "shaded",
  "full",
  "morning",
  "afternoon"
] as const
export const GRANDSTAND_PRICE_FILTERS = ["budget", "mid", "premium"] as const

export const grandstandComparisonDataSchema = z
  .object({
    circuit: z
      .object({
        slug: z.string().min(1),
        name: z.string().min(1),
        location: z.string().nullable(),
        country: z.string().nullable()
      })
      .strict(),
    filters: z
      .object({
        cover: z.enum(GRANDSTAND_COVER_FILTERS).nullable(),
        price: z.enum(GRANDSTAND_PRICE_FILTERS).nullable(),
        best_for: z.string().nullable()
      })
      .strict(),
    /** Values the filters accept at this circuit. */
    filter_options: z
      .object({
        cover: z.array(filterOptionSchema),
        price: z.array(filterOptionSchema),
        best_for: z.array(filterOptionSchema)
      })
      .strict(),
    count: z
      .object({
        shown: z.number().int().min(0),
        total: z.number().int().min(0)
      })
      .strict(),
    method_note: z.string().min(1),
    /** Sorted by view rating, best first. */
    stands: z.array(grandstandSchema)
  })
  .strict()
