import { z } from "zod"
import { isoDateSchema } from "@/lib/companion/dates"
import {
  ADAPTER_ORIGINS,
  PLUG_LETTERS,
  deriveAdapterGuidance
} from "@/lib/companion/plug-guidance"
import {
  provenanceShape,
  reviewNotBeforeVerified,
  sourceSchema
} from "@/lib/companion/provenance"

/**
 * Companion entities: slow-moving, sourced facts that live in typed repo files.
 * Every schema is `.strict()`. Every factual record carries `sources`,
 * `verified_at` and `review_by` (see provenance.ts). Machine-written series
 * (weather, exchange rates) and user rows stay in the database.
 */

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const countryCodeSchema = z.string().regex(/^[A-Z]{2}$/)
const nonEmpty = z.string().min(1)

const plugLetterSchema = z.enum(PLUG_LETTERS)

const ianaTimeZoneSchema = z.string().refine(value => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value })
    return value.includes("/") || value === "UTC"
  } catch {
    return false
  }
}, "must be an IANA time zone such as Europe/Brussels")

// ---------------------------------------------------------------------------
// plug_type
// ---------------------------------------------------------------------------

const pinSchema = z
  .object({
    role: z.enum(["line_neutral", "line", "neutral", "earth"]),
    /** How many pins of this kind the plug has. */
    count: z.number().int().min(1).max(2),
    shape: z.enum(["round", "flat_blade", "rect_blade"]),
    /** Round pins only. Null when the source does not publish it. */
    diameter_mm_min: z.number().positive().nullable(),
    diameter_mm_max: z.number().positive().nullable(),
    /** Blade pins only. Null when the source does not publish it. */
    width_mm: z.number().positive().nullable(),
    length_mm: z.number().positive().nullable()
  })
  .strict()

export const plugTypeSchema = z
  .object({
    letter: plugLetterSchema,
    /** Parametric geometry for the SVG generator. Null means "not published". */
    geometry: z
      .object({
        pins: z.array(pinSchema).min(1).max(4),
        pin_centre_distance_mm: z.number().positive().nullable(),
        earth: z.enum([
          "none",
          "socket_pin_hole",
          "side_clips",
          "plug_pin",
          "plug_blade"
        ])
      })
      .strict(),
    rated_current_a: z.number().positive().nullable(),
    /** Mains seen where this plug is used. Null when the source gives none. */
    typical_mains: z
      .object({
        voltage_v: z.array(z.number().int().positive()).min(1),
        frequency_hz: z.array(z.union([z.literal(50), z.literal(60)])).min(1)
      })
      .strict()
      .nullable(),
    common_origins: z
      .object({
        country_codes: z.array(countryCodeSchema),
        note: nonEmpty.nullable()
      })
      .strict(),
    ...provenanceShape
  })
  .strict()
  .superRefine(reviewNotBeforeVerified)

export type PlugType = z.infer<typeof plugTypeSchema>

// ---------------------------------------------------------------------------
// country
// ---------------------------------------------------------------------------

const voltageSchema = z
  .object({
    /** The `world_plugs` strings as received, one per distinct value. */
    raw: z.array(nonEmpty).min(1),
    nominal_v: z.array(z.number().int().min(90).max(480)).min(1),
    min_v: z.number().int(),
    max_v: z.number().int()
  })
  .strict()

const frequencySchema = z
  .object({
    raw: z.array(nonEmpty).min(1),
    hz: z.array(z.union([z.literal(50), z.literal(60)])).min(1)
  })
  .strict()

const adapterGuidanceSchema = z
  .object({
    adapter_needed: z.boolean(),
    adapter_plug_types: z.array(plugLetterSchema),
    voltage: z.enum(["same", "check_device_rating"]),
    frequency: z.enum(["same", "check_device_rating"])
  })
  .strict()

export const countrySchema = z
  .object({
    code: countryCodeSchema,
    name: nonEmpty,
    aliases: z.array(nonEmpty),
    plugs: z
      .object({
        plug_types: z.array(plugLetterSchema).min(1),
        voltage: voltageSchema,
        frequency: frequencySchema
      })
      .strict(),
    adapter_guidance: z
      .object(
        Object.fromEntries(
          ADAPTER_ORIGINS.map(origin => [origin, adapterGuidanceSchema])
        ) as Record<
          (typeof ADAPTER_ORIGINS)[number],
          typeof adapterGuidanceSchema
        >
      )
      .strict(),
    currency: z
      .object({
        code: z.string().regex(/^[A-Z]{3}$/),
        name: nonEmpty,
        symbol: nonEmpty
      })
      .strict(),
    time_zones: z.array(ianaTimeZoneSchema).min(1),
    emergency: z
      .object({
        general: z.string().regex(/^\d{3,4}$/),
        police: z
          .string()
          .regex(/^\d{3,4}$/)
          .optional(),
        ambulance: z
          .string()
          .regex(/^\d{3,4}$/)
          .optional(),
        fire: z
          .string()
          .regex(/^\d{3,4}$/)
          .optional()
      })
      .strict(),
    /**
     * Optional until each one has an official source. A missing value means
     * "not yet sourced", never "unknown to the traveller".
     */
    languages: z.array(nonEmpty).min(1).optional(),
    driving_side: z.enum(["left", "right"]).optional(),
    payment_norms: z.array(nonEmpty).min(1).optional(),
    ...provenanceShape
  })
  .strict()
  .superRefine(reviewNotBeforeVerified)
  .superRefine((country, ctx) => {
    const derived = deriveAdapterGuidance({
      plugTypes: country.plugs.plug_types,
      nominalVoltages: country.plugs.voltage.nominal_v,
      frequenciesHz: country.plugs.frequency.hz
    })
    if (JSON.stringify(derived) !== JSON.stringify(country.adapter_guidance)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["adapter_guidance"],
        message: "adapter_guidance must match the plugs, voltage and frequency"
      })
    }
    const { voltage } = country.plugs
    if (
      voltage.min_v !== Math.min(...voltage.nominal_v) ||
      voltage.max_v !== Math.max(...voltage.nominal_v)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["plugs", "voltage"],
        message: "min_v and max_v must match nominal_v"
      })
    }
  })

export type Country = z.infer<typeof countrySchema>

// ---------------------------------------------------------------------------
// country_plugs: electricity facts for every country (218 from world_plugs)
// ---------------------------------------------------------------------------

/**
 * An independent official reading of the same country, kept next to the
 * curated record. `note` is required exactly when the two disagree.
 */
const plugCrossCheckSchema = z
  .object({
    edition_year: z.number().int().min(1990).max(2100),
    plug_types: z.array(plugLetterSchema).min(1),
    frequency_hz: z.array(z.union([z.literal(50), z.literal(60)])).min(1),
    note: nonEmpty.optional()
  })
  .strict()

const countryPlugsSchema = z
  .object({
    code: countryCodeSchema,
    name: nonEmpty,
    plug_types: z.array(plugLetterSchema).min(1),
    voltage: voltageSchema,
    frequency: frequencySchema,
    /**
     * `world_plugs_mirror`: normalised from the `world_plugs` rows only, so
     * `verified_at` is the day the strings were parsed and checked, not the day
     * a person read an official source. `cross_checked`: also read against an
     * independent official source, recorded in `cross_check`.
     */
    basis: z.enum(["world_plugs_mirror", "cross_checked"]),
    cross_check: plugCrossCheckSchema.optional(),
    /** Plug letters added by an official source that the mirror lacks. */
    curated_additions: z.array(plugLetterSchema).optional(),
    ...provenanceShape
  })
  .strict()
  .superRefine(reviewNotBeforeVerified)
  .superRefine((record, ctx) => {
    const issue = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: z.ZodIssueCode.custom, path, message })
    const sorted = [...record.plug_types].sort()
    if (
      sorted.some((letter, i) => letter === sorted[i + 1]) ||
      sorted.join("") !== record.plug_types.join("")
    ) {
      issue(["plug_types"], "plug_types must be unique and sorted")
    }
    const { voltage } = record
    if (
      voltage.min_v !== Math.min(...voltage.nominal_v) ||
      voltage.max_v !== Math.max(...voltage.nominal_v)
    ) {
      issue(["voltage"], "min_v and max_v must match nominal_v")
    }
    for (const letter of record.curated_additions ?? []) {
      if (!record.plug_types.includes(letter)) {
        issue(["curated_additions"], `${letter} is not in plug_types`)
      }
    }
    if (
      (record.basis === "cross_checked") !==
      (record.cross_check !== undefined)
    ) {
      issue(
        ["cross_check"],
        "cross_check is required exactly when basis is cross_checked"
      )
    }
    const check = record.cross_check
    if (check) {
      const same =
        [...check.plug_types].sort().join("") === record.plug_types.join("") &&
        [...check.frequency_hz].sort().join() ===
          [...record.frequency.hz].sort().join()
      if (same && check.note !== undefined) {
        issue(
          ["cross_check", "note"],
          "note must be absent when the sources agree"
        )
      }
      if (!same && check.note === undefined) {
        issue(
          ["cross_check", "note"],
          "note is required when the sources disagree"
        )
      }
    }
  })

export type CountryPlugs = z.infer<typeof countryPlugsSchema>

// ---------------------------------------------------------------------------
// circuit
// ---------------------------------------------------------------------------

const monthClimateSchema = z
  .object({
    month: z.number().int().min(1).max(12),
    mean_c: z.number(),
    mean_max_c: z.number(),
    mean_min_c: z.number(),
    precipitation_mm: z.number().min(0),
    rain_days_1mm: z.number().min(0).max(31),
    rain_days_10mm: z.number().min(0).max(31)
  })
  .strict()
  .refine(
    m => m.mean_min_c <= m.mean_c && m.mean_c <= m.mean_max_c,
    "mean_min_c <= mean_c <= mean_max_c"
  )
  .refine(
    m => m.rain_days_10mm <= m.rain_days_1mm,
    "rain_days_10mm must not exceed rain_days_1mm"
  )

const bagSizeLimitSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("none_published") }).strict(),
  z
    .object({
      status: z.literal("limit"),
      max_length_cm: z.number().positive(),
      max_width_cm: z.number().positive(),
      max_height_cm: z.number().positive()
    })
    .strict()
])

export const circuitSchema = z
  .object({
    slug: slugSchema,
    name: nonEmpty,
    country_code: countryCodeSchema,
    coordinates: z
      .object({
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180)
      })
      .strict(),
    time_zone: ianaTimeZoneSchema,
    climate: z
      .object({
        reference_period: z.string().regex(/^\d{4}-\d{4}$/),
        /** Where the normals were measured, in the publisher's words. */
        station: nonEmpty,
        months: z.array(monthClimateSchema).length(12)
      })
      .strict()
      .refine(
        climate => climate.months.every((m, i) => m.month === i + 1),
        "climate months must run 1 to 12 in order"
      ),
    connectivity: z
      .object({
        /** Null means the organiser does not say. */
        free_wifi_on_site: z.boolean().nullable(),
        notes: z.array(nonEmpty)
      })
      .strict(),
    bag_policy: z
      .object({
        /** The event the published rules apply to. */
        event_scope: nonEmpty,
        size_limit: bagSizeLimitSchema,
        prohibited_items: z.array(nonEmpty).min(1),
        allowed_items: z.array(nonEmpty)
      })
      .strict(),
    ...provenanceShape
  })
  .strict()
  .superRefine(reviewNotBeforeVerified)

export type Circuit = z.infer<typeof circuitSchema>

// ---------------------------------------------------------------------------
// practicality_note, packing_list, race companion overlay
// ---------------------------------------------------------------------------

const noteScopeSchema = z.discriminatedUnion("type", [
  z
    .object({ type: z.literal("country"), country_code: countryCodeSchema })
    .strict(),
  z.object({ type: z.literal("circuit"), circuit_slug: slugSchema }).strict(),
  z.object({ type: z.literal("race"), race_slug: slugSchema }).strict()
])

const PRACTICALITY_KINDS = [
  "apps",
  "money",
  "connectivity",
  "entry",
  "advisory"
] as const

export const practicalityNoteSchema = z
  .object({
    id: slugSchema,
    kind: z.enum(PRACTICALITY_KINDS),
    scope: noteScopeSchema,
    /** Travellers this applies to. Omit when it applies to everyone. */
    applies_to_origins: z.array(z.enum(ADAPTER_ORIGINS)).min(1).optional(),
    title: nonEmpty,
    body: nonEmpty,
    /** Hard stop for notes tied to a date, such as a travel advisory. */
    expires_on: isoDateSchema.optional(),
    ...provenanceShape
  })
  .strict()
  .superRefine(reviewNotBeforeVerified)
  .superRefine((note, ctx) => {
    if (note.expires_on !== undefined && note.expires_on < note.verified_at) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["expires_on"],
        message: "expires_on must not be earlier than verified_at"
      })
    }
  })

export type PracticalityNote = z.infer<typeof practicalityNoteSchema>

const PACKING_CATEGORIES = [
  "clothing",
  "weather",
  "tickets_and_documents",
  "electronics",
  "money",
  "comfort",
  "health"
] as const

const packingItemSchema = z
  .object({
    category: z.enum(PACKING_CATEGORIES),
    name: nonEmpty,
    /** Why this is on the list, tied to a sourced fact. */
    reason: nonEmpty,
    /** Which layer of the composed list the item came from. */
    origin: z
      .enum(["universal", "climate", "circuit", "bag_policy", "country"])
      .optional(),
    /**
     * `sourced`: the reason rests on a fact in this layer's sources.
     * `general_advice`: sensible guidance with no source of its own.
     */
    basis: z.enum(["sourced", "general_advice"]).optional()
  })
  .strict()

export const packingListSchema = z
  .object({
    id: slugSchema,
    scope: z.discriminatedUnion("type", [
      z
        .object({
          type: z.literal("circuit_month"),
          circuit_slug: slugSchema,
          month: z.number().int().min(1).max(12)
        })
        .strict(),
      z.object({ type: z.literal("race"), race_slug: slugSchema }).strict()
    ]),
    review_status: z.enum(["draft", "reviewed"]),
    items: z.array(packingItemSchema).min(1),
    ...provenanceShape
  })
  .strict()
  .superRefine(reviewNotBeforeVerified)

export type PackingList = z.infer<typeof packingListSchema>

/** Race-level overlay that ties a race to its circuit, country and extras. */
export const raceCompanionSchema = z
  .object({
    race_slug: slugSchema,
    circuit_slug: slugSchema,
    country_code: countryCodeSchema,
    packing_list_id: slugSchema.optional(),
    practicality_note_ids: z.array(slugSchema),
    ...provenanceShape
  })
  .strict()
  .superRefine(reviewNotBeforeVerified)

export type RaceCompanion = z.infer<typeof raceCompanionSchema>

// ---------------------------------------------------------------------------
// Packing support: circuit climate, circuit notes, race calendar, base list
// ---------------------------------------------------------------------------

/**
 * Monthly historical climate normals for one circuit. Never a forecast.
 * `station_normals` are computed from a named weather station's daily records;
 * `modelled_reanalysis` are modelled values for a grid cell and carry a caveat.
 */
export const circuitClimateSchema = z
  .object({
    circuit_slug: slugSchema,
    basis: z.enum(["station_normals", "modelled_reanalysis"]),
    reference_period: z.string().regex(/^\d{4}-\d{4}$/),
    station: z
      .object({
        id: nonEmpty,
        name: nonEmpty,
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180),
        elevation_m: z.number(),
        /** Distance from the circuit to the station or grid-cell centre. */
        distance_km: z.number().min(0)
      })
      .strict(),
    /** Fewest complete years behind any month's normal. */
    min_years_per_month: z.number().int().min(1).max(60),
    months: z
      .array(monthClimateSchema)
      .length(12)
      .refine(
        months => months.every((m, i) => m.month === i + 1),
        "climate months must run 1 to 12 in order"
      ),
    caveat: nonEmpty.optional(),
    ...provenanceShape
  })
  .strict()
  .superRefine(reviewNotBeforeVerified)
  .superRefine((record, ctx) => {
    if (record.basis === "modelled_reanalysis" && record.caveat === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["caveat"],
        message: "modelled climate must carry a caveat"
      })
    }
  })

export type CircuitClimate = z.infer<typeof circuitClimateSchema>

const circuitNoteTopics = [
  "terrain",
  "walking",
  "shade_and_shelter",
  "signal",
  "other"
] as const

/**
 * What an official circuit or promoter page says about getting in and around:
 * an optional dated bag policy plus short sourced notes. A circuit with no
 * verifiable official bag policy has no `bag_policy`; the gap is reported by
 * the packing coverage list, never filled by guesswork.
 */
export const circuitNoteSchema = z
  .object({
    circuit_slug: slugSchema,
    bag_policy: z
      .object({
        /** The event and edition the published rules apply to. */
        event_scope: nonEmpty,
        /** Year of the edition the page covers, when it says. */
        edition_year: z.number().int().min(2015).max(2100).nullable(),
        size_limit: bagSizeLimitSchema,
        /** Bag rules that are not a three-way size limit, in short sentences. */
        other_rules: z.array(nonEmpty),
        prohibited_items: z.array(nonEmpty).min(1),
        allowed_items: z.array(nonEmpty),
        /** The official page the rules were read on. */
        source: sourceSchema,
        /** Day the page was read. */
        verified_at: isoDateSchema,
        /** Day the rules must be read again. */
        review_by: isoDateSchema
      })
      .strict()
      .superRefine(reviewNotBeforeVerified)
      .optional(),
    notes: z.array(
      z
        .object({
          topic: z.enum(circuitNoteTopics),
          text: nonEmpty,
          source: sourceSchema
        })
        .strict()
    ),
    ...provenanceShape
  })
  .strict()
  .superRefine(reviewNotBeforeVerified)

export type CircuitNote = z.infer<typeof circuitNoteSchema>

/** One race of the season with the circuit it runs at, for packing and trips. */
export const raceCalendarEntrySchema = z
  .object({
    race_slug: slugSchema,
    series: z.enum(["f1", "wec", "motogp", "formula-e", "indycar", "nascar"]),
    event: nonEmpty,
    circuit_slug: slugSchema,
    country_code: countryCodeSchema,
    /** First and last day of the race weekend, `YYYY-MM-DD`. */
    start: isoDateSchema,
    end: isoDateSchema,
    ...provenanceShape
  })
  .strict()
  .superRefine(reviewNotBeforeVerified)
  .superRefine((entry, ctx) => {
    if (entry.end < entry.start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["end"],
        message: "end must not be earlier than start"
      })
    }
  })

export type RaceCalendarEntry = z.infer<typeof raceCalendarEntrySchema>

/** The universal base packing list: every race trip starts from it. */
export const universalPackingListSchema = z
  .object({
    id: slugSchema,
    items: z.array(packingItemSchema).min(1),
    ...provenanceShape
  })
  .strict()
  .superRefine(reviewNotBeforeVerified)

export type UniversalPackingList = z.infer<typeof universalPackingListSchema>

/** Everything one companion data file may export. */
export const companionDatasetSchema = z
  .object({
    countries: z.array(countrySchema),
    country_plugs: z.array(countryPlugsSchema),
    plug_types: z.array(plugTypeSchema),
    circuits: z.array(circuitSchema),
    practicality_notes: z.array(practicalityNoteSchema),
    packing_lists: z.array(packingListSchema),
    race_companions: z.array(raceCompanionSchema),
    circuit_climates: z.array(circuitClimateSchema),
    circuit_notes: z.array(circuitNoteSchema),
    race_calendar: z.array(raceCalendarEntrySchema),
    universal_packing_lists: z.array(universalPackingListSchema)
  })
  .strict()

export type CompanionDataset = z.infer<typeof companionDatasetSchema>
