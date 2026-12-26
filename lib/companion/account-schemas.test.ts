import { describe, expect, it } from "vitest"
import {
  alertSubscriptionSchema,
  connectorGrantSchema,
  identityLinkSchema,
  savedTripSchema,
  tripPreferenceSchema,
  userAccountSchema
} from "@/lib/companion/account-schemas"

const at = "2026-12-24T10:00:00Z"

const alert = {
  id: "alert_1",
  user_id: "user_1",
  condition: {
    type: "weather_threshold",
    race_slug: "belgian-grand-prix-2027-f1-2027",
    metric: "precipitation_probability",
    operator: "gte",
    value: 60
  },
  format: "plain_text",
  channels: ["email", "push"],
  suppression: { min_interval_minutes: 360, max_per_day: 2 },
  status: "active",
  created_at: at
}

describe("alert_subscription", () => {
  it("makes condition, format, channels and suppression first-class", () => {
    expect(alertSubscriptionSchema.safeParse(alert).success).toBe(true)
    for (const key of [
      "condition",
      "format",
      "channels",
      "suppression"
    ] as const) {
      const { [key]: _dropped, ...rest } = alert
      expect(alertSubscriptionSchema.safeParse(rest).success).toBe(false)
    }
  })

  it("enumerates channels and rejects duplicates or empty lists", () => {
    expect(
      alertSubscriptionSchema.safeParse({
        ...alert,
        channels: ["carrier-pigeon"]
      }).success
    ).toBe(false)
    expect(
      alertSubscriptionSchema.safeParse({
        ...alert,
        channels: ["email", "email"]
      }).success
    ).toBe(false)
    expect(
      alertSubscriptionSchema.safeParse({ ...alert, channels: [] }).success
    ).toBe(false)
  })

  it("rejects prose in place of a typed condition and bad suppression", () => {
    expect(
      alertSubscriptionSchema.safeParse({
        ...alert,
        condition: "tell me if it rains"
      }).success
    ).toBe(false)
    expect(
      alertSubscriptionSchema.safeParse({
        ...alert,
        suppression: { min_interval_minutes: 0, max_per_day: 2 }
      }).success
    ).toBe(false)
    expect(
      alertSubscriptionSchema.safeParse({
        ...alert,
        suppression: {
          min_interval_minutes: 60,
          max_per_day: 2,
          quiet_hours: {
            start: "25:00",
            end: "07:00",
            time_zone: "Europe/London"
          }
        }
      }).success
    ).toBe(false)
  })

  it("accepts the other condition types", () => {
    for (const condition of [
      { type: "schedule_change", race_slug: "x-1" },
      { type: "ticket_availability", race_slug: "x-1" },
      {
        type: "exchange_rate_move",
        base_currency: "GBP",
        quote_currency: "EUR",
        percent_change: 2
      }
    ]) {
      expect(
        alertSubscriptionSchema.safeParse({ ...alert, condition }).success
      ).toBe(true)
    }
  })
})

describe("account-side shapes", () => {
  it("accept minimal valid rows and reject unknown keys", () => {
    const rows: Array<
      [
        { safeParse: (v: unknown) => { success: boolean } },
        Record<string, unknown>
      ]
    > = [
      [userAccountSchema, { id: "u1", status: "active", created_at: at }],
      [
        identityLinkSchema,
        {
          id: "i1",
          user_id: "u1",
          provider: "assistant",
          provider_subject: "sub",
          linked_at: at
        }
      ],
      [
        savedTripSchema,
        {
          id: "t1",
          user_id: "u1",
          race_slug: "r-1",
          travellers: 2,
          created_at: at,
          updated_at: at
        }
      ],
      [
        tripPreferenceSchema,
        { user_id: "u1", origin_country_code: "GB", plug_origin: "UK" }
      ],
      [
        connectorGrantSchema,
        {
          id: "g1",
          user_id: "u1",
          connector: "assistant",
          scopes: ["read:trips"],
          granted_at: at
        }
      ]
    ]
    for (const [schema, row] of rows) {
      expect(schema.safeParse(row).success).toBe(true)
      expect(schema.safeParse({ ...row, surprise: true }).success).toBe(false)
    }
  })

  it("rejects bad enums and empty scopes", () => {
    expect(
      identityLinkSchema.safeParse({
        id: "i1",
        user_id: "u1",
        provider: "myspace",
        provider_subject: "s",
        linked_at: at
      }).success
    ).toBe(false)
    expect(
      connectorGrantSchema.safeParse({
        id: "g1",
        user_id: "u1",
        connector: "assistant",
        scopes: [],
        granted_at: at
      }).success
    ).toBe(false)
    expect(
      savedTripSchema.safeParse({
        id: "t1",
        user_id: "u1",
        race_slug: "r-1",
        travellers: 0,
        created_at: at,
        updated_at: at
      }).success
    ).toBe(false)
  })
})
