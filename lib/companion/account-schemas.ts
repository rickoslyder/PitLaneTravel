import { z } from "zod"
import { ADAPTER_ORIGINS } from "@/lib/companion/plug-guidance"

/**
 * Typed room for accounts, saved trips and alerts. Shapes only: nothing here
 * reads or writes a database, and there are no runtime auth changes. They
 * exist so later threads build against one contract.
 */

const idSchema = z.string().min(1)
const isoDateTimeSchema = z.string().datetime({ offset: true })
const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const countryCodeSchema = z.string().regex(/^[A-Z]{2}$/)

export const userAccountSchema = z
  .object({
    id: idSchema,
    /** Link to the existing Clerk user, when there is one. */
    clerk_user_id: idSchema.optional(),
    status: z.enum(["active", "closed"]),
    created_at: isoDateTimeSchema
  })
  .strict()

export const IDENTITY_PROVIDERS = [
  "clerk",
  "chatgpt",
  "claude",
  "google"
] as const

export const identityLinkSchema = z
  .object({
    id: idSchema,
    user_id: idSchema,
    provider: z.enum(IDENTITY_PROVIDERS),
    provider_subject: idSchema,
    linked_at: isoDateTimeSchema,
    unlinked_at: isoDateTimeSchema.optional()
  })
  .strict()

export const savedTripSchema = z
  .object({
    id: idSchema,
    user_id: idSchema,
    race_slug: slugSchema,
    circuit_slug: slugSchema.optional(),
    travellers: z.number().int().min(1).max(20),
    created_at: isoDateTimeSchema,
    updated_at: isoDateTimeSchema
  })
  .strict()

export const tripPreferenceSchema = z
  .object({
    user_id: idSchema,
    origin_country_code: countryCodeSchema,
    plug_origin: z.enum(ADAPTER_ORIGINS).optional(),
    home_currency: z
      .string()
      .regex(/^[A-Z]{3}$/)
      .optional(),
    distance_unit: z.enum(["miles", "kilometres"]).optional()
  })
  .strict()

export const CONNECTOR_KINDS = ["chatgpt", "claude", "calendar", "mcp"] as const

export const connectorGrantSchema = z
  .object({
    id: idSchema,
    user_id: idSchema,
    connector: z.enum(CONNECTOR_KINDS),
    scopes: z.array(z.string().min(1)).min(1),
    granted_at: isoDateTimeSchema,
    expires_at: isoDateTimeSchema.optional(),
    revoked_at: isoDateTimeSchema.optional()
  })
  .strict()

// ---------------------------------------------------------------------------
// alert_subscription: condition, format, channels and suppression are
// first-class fields, never buried in prose.
// ---------------------------------------------------------------------------

export const ALERT_CHANNELS = [
  "email",
  "push",
  "sms",
  "whatsapp",
  "telegram"
] as const

export const alertConditionSchema = z.discriminatedUnion("type", [
  z
    .object({
      type: z.literal("weather_threshold"),
      race_slug: slugSchema,
      metric: z.enum(["precipitation_probability", "temperature_max_c"]),
      operator: z.enum(["gte", "lte"]),
      value: z.number()
    })
    .strict(),
  z
    .object({
      type: z.literal("schedule_change"),
      race_slug: slugSchema
    })
    .strict(),
  z
    .object({
      type: z.literal("ticket_availability"),
      race_slug: slugSchema
    })
    .strict(),
  z
    .object({
      type: z.literal("exchange_rate_move"),
      base_currency: z.string().regex(/^[A-Z]{3}$/),
      quote_currency: z.string().regex(/^[A-Z]{3}$/),
      percent_change: z.number().positive()
    })
    .strict()
])

export const alertSuppressionSchema = z
  .object({
    /** Never send twice inside this window for the same condition. */
    min_interval_minutes: z.number().int().min(1),
    max_per_day: z.number().int().min(1).max(24),
    quiet_hours: z
      .object({
        start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
        end: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
        time_zone: z.string().min(1)
      })
      .strict()
      .optional()
  })
  .strict()

export const alertSubscriptionSchema = z
  .object({
    id: idSchema,
    user_id: idSchema,
    condition: alertConditionSchema,
    format: z.enum(["plain_text", "digest", "rich"]),
    channels: z
      .array(z.enum(ALERT_CHANNELS))
      .min(1)
      .refine(
        list => new Set(list).size === list.length,
        "channels must be unique"
      ),
    suppression: alertSuppressionSchema,
    status: z.enum(["active", "paused", "cancelled"]),
    created_at: isoDateTimeSchema
  })
  .strict()

export type UserAccount = z.infer<typeof userAccountSchema>
export type IdentityLink = z.infer<typeof identityLinkSchema>
export type SavedTrip = z.infer<typeof savedTripSchema>
export type TripPreference = z.infer<typeof tripPreferenceSchema>
export type ConnectorGrant = z.infer<typeof connectorGrantSchema>
export type AlertCondition = z.infer<typeof alertConditionSchema>
export type AlertSubscription = z.infer<typeof alertSubscriptionSchema>
