import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { createTableRelationsHelpers, type Relation } from "drizzle-orm"
import { getTableConfig } from "drizzle-orm/pg-core"
import {
  NEWSLETTER_POSTAL_ADDRESS_LINES,
  NEWSLETTER_RESEND_DAILY_CAP
} from "@/config/newsletter"
import {
  nlConsentsRelations,
  nlConsentsTable,
  nlGateResultsRelations,
  nlIssueKindEnum,
  nlIssueStatusEnum,
  nlItemsRelations,
  nlIssuesRelations,
  nlPreferencesRelations,
  nlPreferencesTable,
  nlSendSliceEnum,
  nlSendsRelations,
  nlSettingsTable,
  nlSubscribersRelations,
  nlSubscribersTable,
  nlTokensRelations
} from "./newsletter-schema"

const NL_TABLES = [
  "nl_subscribers",
  "nl_consents",
  "nl_preferences",
  "nl_tokens",
  "nl_items",
  "nl_issues",
  "nl_issue_items",
  "nl_sends",
  "nl_gate_results",
  "nl_settings",
  "nl_suppressions"
] as const

function readMigrationSql(): string {
  return readFileSync(
    path.join(process.cwd(), "db", "migrations", "0012_newsletter_phase1.sql"),
    "utf8"
  )
}

describe("newsletter migration (static)", () => {
  const sql = readMigrationSql()

  it("enables RLS on every nl_* table", () => {
    for (const table of NL_TABLES) {
      expect(sql).toContain(
        `ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY`
      )
    }
  })

  it("revokes privileges from anon and authenticated", () => {
    expect(sql).toContain("REVOKE ALL ON TABLE")
    expect(sql).toContain("'anon'")
    expect(sql).toContain("'authenticated'")
  })

  it("contains no DROP statements", () => {
    expect(sql).not.toMatch(/DROP\s+(TABLE|TYPE|TRIGGER|FUNCTION|SCHEMA)/i)
  })

  it("is additive (CREATE ... IF NOT EXISTS) and seeds the settings row idempotently", () => {
    expect(sql).toContain("CREATE TABLE IF NOT EXISTS")
    expect(sql).toContain('ON CONFLICT ("id") DO NOTHING')
    expect(sql).not.toMatch(/POSTAL\s+ADDRESS\s+PENDING/i)
    expect(sql).toContain(
      `"daily_send_cap" integer NOT NULL DEFAULT ${NEWSLETTER_RESEND_DAILY_CAP}`
    )
    for (const line of NEWSLETTER_POSTAL_ADDRESS_LINES) {
      expect(sql).toContain(line)
    }
  })
})

describe("newsletter enums", () => {
  it("uses dry_run and drops the ramp approval state", () => {
    expect(nlIssueStatusEnum.enumValues).toContain("dry_run")
    expect(nlIssueStatusEnum.enumValues).not.toContain("ramp_awaiting_richard")
    expect(nlIssueStatusEnum.enumValues).not.toContain("shadow")
  })

  it("offers weekly, monthly and instant issue kinds", () => {
    expect([...nlIssueKindEnum.enumValues].sort()).toEqual([
      "instant",
      "monthly",
      "weekly"
    ])
  })

  it("sends only canary and main slices (no ramp_test)", () => {
    expect([...nlSendSliceEnum.enumValues].sort()).toEqual(["canary", "main"])
  })
})

describe("newsletter tables", () => {
  it("enforces the topic-key format and value checks on preferences", () => {
    const config = getTableConfig(nlPreferencesTable)
    const names = config.checks.map(c => c.name)
    expect(names).toContain("nl_preferences_topic_key_format")
    expect(names).toContain("nl_preferences_topic_key_type_value")
    expect(names).toContain("nl_preferences_topic_key_series_value")
  })

  it("gives subscribers a case-insensitive unique email index", () => {
    const config = getTableConfig(nlSubscribersTable)
    expect(config.indexes.map(i => i.config.name)).toContain(
      "nl_subscribers_lower_email_idx"
    )
  })

  it("keeps nl_consents append-only (no updated_at column)", () => {
    const config = getTableConfig(nlConsentsTable)
    const names = config.columns.map(c => c.name)
    expect(names).toContain("occurred_at")
    expect(names).not.toContain("updated_at")
  })

  it("keeps the settings row a single row with the dry-run counter", () => {
    const config = getTableConfig(nlSettingsTable)
    expect(config.checks.map(c => c.name)).toContain("nl_settings_singleton")
    const names = config.columns.map(c => c.name)
    expect(names).toContain("sending_enabled")
    expect(names).toContain("dry_run_issues_remaining")
    expect(names).not.toContain("ramp_issues_remaining")
    expect(names).not.toContain("shadow_mode")
    expect(names).toContain("postal_address")
  })
})

function resolveRelations(rel: unknown): Record<string, Relation> {
  const { table, config } = rel as {
    table: Parameters<typeof createTableRelationsHelpers>[0]
    config: (
      helpers: ReturnType<typeof createTableRelationsHelpers>
    ) => Record<string, Relation>
  }
  return config(createTableRelationsHelpers(table))
}

describe("newsletter relations", () => {
  it("defines an inverse relation for every child table", () => {
    const subscribers = resolveRelations(nlSubscribersRelations)
    const consents = resolveRelations(nlConsentsRelations)
    const preferences = resolveRelations(nlPreferencesRelations)
    const tokens = resolveRelations(nlTokensRelations)
    const sends = resolveRelations(nlSendsRelations)
    const issues = resolveRelations(nlIssuesRelations)
    const gateResults = resolveRelations(nlGateResultsRelations)
    const items = resolveRelations(nlItemsRelations)

    expect(subscribers.consents.referencedTableName).toBe("nl_consents")
    expect(consents.subscriber.referencedTableName).toBe("nl_subscribers")

    expect(subscribers.preferences.referencedTableName).toBe("nl_preferences")
    expect(preferences.subscriber.referencedTableName).toBe("nl_subscribers")

    expect(subscribers.tokens.referencedTableName).toBe("nl_tokens")
    expect(tokens.subscriber.referencedTableName).toBe("nl_subscribers")

    expect(subscribers.sends.referencedTableName).toBe("nl_sends")
    expect(sends.subscriber.referencedTableName).toBe("nl_subscribers")
    expect(sends.issue.referencedTableName).toBe("nl_issues")

    expect(issues.sends.referencedTableName).toBe("nl_sends")
    expect(issues.gateResults.referencedTableName).toBe("nl_gate_results")
    expect(gateResults.issue.referencedTableName).toBe("nl_issues")
    expect(gateResults.item.referencedTableName).toBe("nl_items")
    expect(items.gateResults.referencedTableName).toBe("nl_gate_results")
  })
})
