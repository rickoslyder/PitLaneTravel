/*
<ai_context>
Phase-1 newsletter schema (nl_* tables). Subscribers, double opt-in consents,
topic preferences, single-purpose tokens, candidate items, issues, sends,
gate results, control settings and suppressions.

Topic keys replace the earlier topic/series enums: preferences and item tags use
text keys of the form "series:<slug>", "circuit:<slug>" and "type:<slug>" (plus
"race:<slug>" only for tagging items). Keys are lowercase and stable. See
lib/newsletter/topic-keys.ts for the matching rule and helpers.

Every table is RLS-enabled with zero policies in the matching SQL migration
(0012_newsletter_phase1.sql); all access goes through server code. nl_consents
is append-only (rejected UPDATE/DELETE by trigger in the migration).
</ai_context>
*/

import { relations, sql } from "drizzle-orm"
import {
  boolean,
  check,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid
} from "drizzle-orm/pg-core"
import {
  NEWSLETTER_POSTAL_ADDRESS,
  NEWSLETTER_RESEND_DAILY_CAP
} from "@/config/newsletter"

export const nlSubscriberStatusEnum = pgEnum("nl_subscriber_status", [
  "pending",
  "active",
  "unsubscribed",
  "bounced",
  "complained",
  "suppressed"
])

export const nlConsentEventEnum = pgEnum("nl_consent_event", [
  "signup",
  "confirm",
  "preferences_change",
  "unsubscribe",
  "resubscribe",
  "complaint"
])

export const nlTokenPurposeEnum = pgEnum("nl_token_purpose", [
  "confirm",
  "preferences",
  "unsubscribe"
])

export const nlConfidenceEnum = pgEnum("nl_confidence", [
  "high",
  "medium",
  "low"
])

export const nlItemStatusEnum = pgEnum("nl_item_status", [
  "candidate",
  "verified",
  "page_updated",
  "held",
  "published",
  "retracted"
])

export const nlIssueKindEnum = pgEnum("nl_issue_kind", [
  "weekly",
  "monthly",
  "instant"
])

export const nlIssueStatusEnum = pgEnum("nl_issue_status", [
  "draft",
  "gated",
  "held",
  "dry_run",
  "canary_sending",
  "canary_wait",
  "sending",
  "sent",
  "paused",
  "aborted"
])

export const nlSendSliceEnum = pgEnum("nl_send_slice", ["canary", "main"])

export const nlSendStatusEnum = pgEnum("nl_send_status", [
  "queued",
  "sent",
  "delivered",
  "bounced",
  "complained",
  "failed",
  "suppressed",
  "skipped"
])

export const nlSubscribersTable = pgTable(
  "nl_subscribers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull(),
    userId: text("user_id"),
    status: nlSubscriberStatusEnum("status").default("pending").notNull(),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    unsubscribedAt: timestamp("unsubscribed_at", { withTimezone: true }),
    frequencyInstant: boolean("frequency_instant").default(false).notNull(),
    frequencyWeekly: boolean("frequency_weekly").default(false).notNull(),
    frequencyMonthly: boolean("frequency_monthly").default(false).notNull(),
    canaryBucket: smallint("canary_bucket"),
    countryHint: text("country_hint"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date())
  },
  table => ({
    lowerEmailUnique: uniqueIndex("nl_subscribers_lower_email_idx").on(
      sql`lower(${table.email})`
    )
  })
)

export const nlConsentsTable = pgTable("nl_consents", {
  id: uuid("id").defaultRandom().primaryKey(),
  subscriberId: uuid("subscriber_id")
    .references(() => nlSubscribersTable.id, { onDelete: "cascade" })
    .notNull(),
  event: nlConsentEventEnum("event").notNull(),
  consentText: text("consent_text").notNull(),
  consentVersion: text("consent_version"),
  sourceUrl: text("source_url"),
  ipHash: text("ip_hash"),
  userAgent: text("user_agent"),
  occurredAt: timestamp("occurred_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  // Append-only: no updated_at, matching the ticket_price_observation tables.
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull()
})

export const nlPreferencesTable = pgTable(
  "nl_preferences",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    subscriberId: uuid("subscriber_id")
      .references(() => nlSubscribersTable.id, { onDelete: "cascade" })
      .notNull(),
    topicKey: text("topic_key").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date())
  },
  table => ({
    subscriberTopicUnique: unique("nl_preferences_subscriber_topic_key").on(
      table.subscriberId,
      table.topicKey
    ),
    topicKeyFormat: check(
      "nl_preferences_topic_key_format",
      sql`${table.topicKey} ~ '^(series|circuit|type):[a-z0-9]+(-[a-z0-9]+)*$'`
    ),
    topicKeyTypeValue: check(
      "nl_preferences_topic_key_type_value",
      sql`${table.topicKey} !~ '^type:' OR ${table.topicKey} IN ('type:date-moved','type:cancelled','type:on-sale','type:sale-ending','type:grandstands','type:transport','type:hospitality-price')`
    ),
    topicKeySeriesValue: check(
      "nl_preferences_topic_key_series_value",
      sql`${table.topicKey} !~ '^series:' OR ${table.topicKey} IN ('series:f1','series:motogp','series:formula-e','series:indycar','series:wec','series:nascar')`
    )
  })
)

export const nlTokensTable = pgTable(
  "nl_tokens",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    subscriberId: uuid("subscriber_id")
      .references(() => nlSubscribersTable.id, { onDelete: "cascade" })
      .notNull(),
    purpose: nlTokenPurposeEnum("purpose").notNull(),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date())
  },
  table => ({
    tokenHashUnique: uniqueIndex("nl_tokens_token_hash_idx").on(table.tokenHash)
  })
)

export const nlItemsTable = pgTable(
  "nl_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    changeType: text("change_type").notNull(),
    seriesKey: text("series_key"),
    circuitKey: text("circuit_key"),
    raceKey: text("race_key"),
    headline: text("headline"),
    body: text("body"),
    factKey: text("fact_key"),
    factValue: jsonb("fact_value"),
    pagePath: text("page_path"),
    officialSourceUrl: text("official_source_url"),
    secondarySourceUrl: text("secondary_source_url"),
    sourceCheckedAt: timestamp("source_checked_at", { withTimezone: true }),
    confidence: nlConfidenceEnum("confidence").notNull(),
    status: nlItemStatusEnum("status").default("candidate").notNull(),
    holdReason: text("hold_reason"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date())
  },
  table => ({
    changeTypeValue: check(
      "nl_items_change_type_value",
      sql`${table.changeType} IN ('date-moved','cancelled','on-sale','sale-ending','grandstands','transport','hospitality-price')`
    ),
    seriesKeyFormat: check(
      "nl_items_series_key_format",
      sql`${table.seriesKey} IS NULL OR ${table.seriesKey} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`
    ),
    circuitKeyFormat: check(
      "nl_items_circuit_key_format",
      sql`${table.circuitKey} IS NULL OR ${table.circuitKey} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`
    ),
    raceKeyFormat: check(
      "nl_items_race_key_format",
      sql`${table.raceKey} IS NULL OR ${table.raceKey} ~ '^(race:)?[a-z0-9]+(-[a-z0-9]+)*$'`
    )
  })
)

export const nlIssuesTable = pgTable(
  "nl_issues",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    kind: nlIssueKindEnum("kind").notNull(),
    issueKey: text("issue_key").notNull(),
    status: nlIssueStatusEnum("status").default("draft").notNull(),
    scheduledFor: timestamp("scheduled_for", { withTimezone: true }),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    holdReason: text("hold_reason"),
    dryRunReport: jsonb("dry_run_report"),
    resumeAfter: timestamp("resume_after", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date())
  },
  table => ({
    issueKeyUnique: uniqueIndex("nl_issues_issue_key_idx").on(table.issueKey)
  })
)

export const nlIssueItemsTable = pgTable(
  "nl_issue_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    issueId: uuid("issue_id")
      .references(() => nlIssuesTable.id, { onDelete: "cascade" })
      .notNull(),
    itemId: uuid("item_id")
      .references(() => nlItemsTable.id, { onDelete: "cascade" })
      .notNull(),
    position: integer("position").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date())
  },
  table => ({
    issueItemUnique: unique("nl_issue_items_issue_item_key").on(
      table.issueId,
      table.itemId
    )
  })
)

export const nlSendsTable = pgTable(
  "nl_sends",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    issueId: uuid("issue_id")
      .references(() => nlIssuesTable.id, { onDelete: "cascade" })
      .notNull(),
    subscriberId: uuid("subscriber_id")
      .references(() => nlSubscribersTable.id, { onDelete: "cascade" })
      .notNull(),
    variantHash: text("variant_hash"),
    slice: nlSendSliceEnum("slice").notNull(),
    resendEmailId: text("resend_email_id"),
    status: nlSendStatusEnum("status").default("queued").notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date())
  },
  table => ({
    issueSubscriberUnique: unique("nl_sends_issue_subscriber_key").on(
      table.issueId,
      table.subscriberId
    )
  })
)

export const nlGateResultsTable = pgTable("nl_gate_results", {
  id: uuid("id").defaultRandom().primaryKey(),
  issueId: uuid("issue_id")
    .references(() => nlIssuesTable.id, { onDelete: "cascade" })
    .notNull(),
  itemId: uuid("item_id").references(() => nlItemsTable.id, {
    onDelete: "cascade"
  }),
  gate: text("gate").notNull(),
  passed: boolean("passed").notNull(),
  detail: jsonb("detail"),
  runAt: timestamp("run_at", { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date())
})

export const nlSettingsTable = pgTable(
  "nl_settings",
  {
    id: integer("id").primaryKey().default(1),
    sendingEnabled: boolean("sending_enabled").default(false).notNull(),
    dryRunIssuesRemaining: integer("dry_run_issues_remaining")
      .default(3)
      .notNull(),
    dailySendCap: integer("daily_send_cap")
      .default(NEWSLETTER_RESEND_DAILY_CAP)
      .notNull(),
    canaryPercent: integer("canary_percent").default(5).notNull(),
    canaryMin: integer("canary_min").default(20).notNull(),
    canaryMax: integer("canary_max").default(200).notNull(),
    canaryWaitMinutes: integer("canary_wait_minutes").default(60).notNull(),
    bouncePausePct: numeric("bounce_pause_pct", { precision: 5, scale: 2 })
      .default("2")
      .notNull(),
    complaintPausePct: numeric("complaint_pause_pct", {
      precision: 5,
      scale: 2
    })
      .default("0.1")
      .notNull(),
    complaintStopPct: numeric("complaint_stop_pct", {
      precision: 5,
      scale: 2
    })
      .default("0.3")
      .notNull(),
    maxAlertsPerSubscriberPerDay: integer("max_alerts_per_subscriber_per_day")
      .default(1)
      .notNull(),
    postalAddress: text("postal_address")
      .default(NEWSLETTER_POSTAL_ADDRESS)
      .notNull(),
    senderName: text("sender_name").default("PitLane Travel").notNull(),
    senderAddress: text("sender_address")
      .default("updates@notifications.pitlanetravel.com")
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date())
  },
  table => ({
    singleton: check("nl_settings_singleton", sql`${table.id} = 1`)
  })
)

export const nlSuppressionsTable = pgTable(
  "nl_suppressions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull(),
    reason: text("reason").notNull(),
    resendEventId: text("resend_event_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date())
  },
  table => ({
    lowerEmailUnique: uniqueIndex("nl_suppressions_lower_email_idx").on(
      sql`lower(${table.email})`
    )
  })
)

export const nlSubscribersRelations = relations(
  nlSubscribersTable,
  ({ many }) => ({
    consents: many(nlConsentsTable),
    preferences: many(nlPreferencesTable),
    tokens: many(nlTokensTable),
    sends: many(nlSendsTable)
  })
)

export const nlItemsRelations = relations(nlItemsTable, ({ many }) => ({
  issueItems: many(nlIssueItemsTable),
  gateResults: many(nlGateResultsTable)
}))

export const nlIssuesRelations = relations(nlIssuesTable, ({ many }) => ({
  issueItems: many(nlIssueItemsTable),
  sends: many(nlSendsTable),
  gateResults: many(nlGateResultsTable)
}))

export const nlIssueItemsRelations = relations(
  nlIssueItemsTable,
  ({ one }) => ({
    issue: one(nlIssuesTable, {
      fields: [nlIssueItemsTable.issueId],
      references: [nlIssuesTable.id]
    }),
    item: one(nlItemsTable, {
      fields: [nlIssueItemsTable.itemId],
      references: [nlItemsTable.id]
    })
  })
)

// Inverse one() relations so Drizzle's relational query builder can resolve
// every many() above (foreign keys alone do not supply this metadata).
export const nlConsentsRelations = relations(nlConsentsTable, ({ one }) => ({
  subscriber: one(nlSubscribersTable, {
    fields: [nlConsentsTable.subscriberId],
    references: [nlSubscribersTable.id]
  })
}))

export const nlPreferencesRelations = relations(
  nlPreferencesTable,
  ({ one }) => ({
    subscriber: one(nlSubscribersTable, {
      fields: [nlPreferencesTable.subscriberId],
      references: [nlSubscribersTable.id]
    })
  })
)

export const nlTokensRelations = relations(nlTokensTable, ({ one }) => ({
  subscriber: one(nlSubscribersTable, {
    fields: [nlTokensTable.subscriberId],
    references: [nlSubscribersTable.id]
  })
}))

export const nlSendsRelations = relations(nlSendsTable, ({ one }) => ({
  issue: one(nlIssuesTable, {
    fields: [nlSendsTable.issueId],
    references: [nlIssuesTable.id]
  }),
  subscriber: one(nlSubscribersTable, {
    fields: [nlSendsTable.subscriberId],
    references: [nlSubscribersTable.id]
  })
}))

export const nlGateResultsRelations = relations(
  nlGateResultsTable,
  ({ one }) => ({
    issue: one(nlIssuesTable, {
      fields: [nlGateResultsTable.issueId],
      references: [nlIssuesTable.id]
    }),
    item: one(nlItemsTable, {
      fields: [nlGateResultsTable.itemId],
      references: [nlItemsTable.id]
    })
  })
)

export type InsertNlSubscriber = typeof nlSubscribersTable.$inferInsert
export type SelectNlSubscriber = typeof nlSubscribersTable.$inferSelect
export type InsertNlConsent = typeof nlConsentsTable.$inferInsert
export type SelectNlConsent = typeof nlConsentsTable.$inferSelect
export type InsertNlPreference = typeof nlPreferencesTable.$inferInsert
export type SelectNlPreference = typeof nlPreferencesTable.$inferSelect
export type InsertNlToken = typeof nlTokensTable.$inferInsert
export type SelectNlToken = typeof nlTokensTable.$inferSelect
export type InsertNlItem = typeof nlItemsTable.$inferInsert
export type SelectNlItem = typeof nlItemsTable.$inferSelect
export type InsertNlIssue = typeof nlIssuesTable.$inferInsert
export type SelectNlIssue = typeof nlIssuesTable.$inferSelect
export type InsertNlIssueItem = typeof nlIssueItemsTable.$inferInsert
export type SelectNlIssueItem = typeof nlIssueItemsTable.$inferSelect
export type InsertNlSend = typeof nlSendsTable.$inferInsert
export type SelectNlSend = typeof nlSendsTable.$inferSelect
export type InsertNlGateResult = typeof nlGateResultsTable.$inferInsert
export type SelectNlGateResult = typeof nlGateResultsTable.$inferSelect
export type InsertNlSetting = typeof nlSettingsTable.$inferInsert
export type SelectNlSetting = typeof nlSettingsTable.$inferSelect
export type InsertNlSuppression = typeof nlSuppressionsTable.$inferInsert
export type SelectNlSuppression = typeof nlSuppressionsTable.$inferSelect
