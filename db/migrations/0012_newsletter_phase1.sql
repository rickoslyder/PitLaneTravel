-- Phase-1 newsletter schema (nl_* tables): subscribers, double opt-in
-- consents, topic preferences, single-purpose tokens, candidate items,
-- issues, sends, gate results, control settings and suppressions.
--
-- Additive and idempotent: every CREATE TABLE / CREATE TYPE is guarded with
-- IF NOT EXISTS, the single settings row is inserted with ON CONFLICT DO
-- NOTHING, and every nl_* table is RLS-enabled with zero policies (all access
-- goes through server code, matching 0010_p0_rls_enable_and_revoke_stripe_fts).
--
-- Topic keys (per the Dec 13 amendment) replace the earlier topic/series
-- enums: preferences and item tags use text keys "series:<slug>",
-- "circuit:<slug>" and "type:<slug>"; "race:<slug>" tags items only and is
-- never a saved preference. Circuit slugs are validated in application code
-- against the site's circuits, not in SQL.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nl_subscriber_status') THEN
    CREATE TYPE "nl_subscriber_status" AS ENUM (
      'pending', 'active', 'unsubscribed', 'bounced', 'complained', 'suppressed'
    );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nl_consent_event') THEN
    CREATE TYPE "nl_consent_event" AS ENUM (
      'signup', 'confirm', 'preferences_change', 'unsubscribe', 'resubscribe', 'complaint'
    );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nl_token_purpose') THEN
    CREATE TYPE "nl_token_purpose" AS ENUM (
      'confirm', 'preferences', 'unsubscribe'
    );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nl_confidence') THEN
    CREATE TYPE "nl_confidence" AS ENUM (
      'high', 'medium', 'low'
    );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nl_item_status') THEN
    CREATE TYPE "nl_item_status" AS ENUM (
      'candidate', 'verified', 'page_updated', 'held', 'published', 'retracted'
    );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nl_issue_kind') THEN
    CREATE TYPE "nl_issue_kind" AS ENUM (
      'weekly', 'monthly', 'instant'
    );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nl_issue_status') THEN
    CREATE TYPE "nl_issue_status" AS ENUM (
      'draft', 'gated', 'held', 'dry_run',
      'canary_sending', 'canary_wait', 'sending', 'sent', 'paused', 'aborted'
    );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nl_send_slice') THEN
    CREATE TYPE "nl_send_slice" AS ENUM (
      'canary', 'main'
    );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nl_send_status') THEN
    CREATE TYPE "nl_send_status" AS ENUM (
      'queued', 'sent', 'delivered', 'bounced', 'complained', 'failed', 'suppressed', 'skipped'
    );
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "nl_subscribers" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" text NOT NULL,
  "user_id" text,
  "status" "nl_subscriber_status" NOT NULL DEFAULT 'pending',
  "confirmed_at" timestamptz,
  "unsubscribed_at" timestamptz,
  "frequency_instant" boolean NOT NULL DEFAULT false,
  "frequency_weekly" boolean NOT NULL DEFAULT false,
  "frequency_monthly" boolean NOT NULL DEFAULT false,
  "canary_bucket" smallint,
  "country_hint" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

-- Emails are stored lower-cased and trimmed by the application; uniqueness is
-- enforced case-insensitively on lower(email).
CREATE UNIQUE INDEX IF NOT EXISTS "nl_subscribers_lower_email_idx"
  ON "nl_subscribers" (lower("email"));

-- Append-only consent record: UPDATE and DELETE are rejected by the trigger at
-- the bottom of this file, so no updated_at column (matching the
-- ticket_price_observation tables). Kept as proof of consent.
CREATE TABLE IF NOT EXISTS "nl_consents" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "subscriber_id" uuid NOT NULL REFERENCES "nl_subscribers"("id") ON DELETE CASCADE,
  "event" "nl_consent_event" NOT NULL,
  "consent_text" text NOT NULL,
  "consent_version" text,
  "source_url" text,
  "ip_hash" text,
  "user_agent" text,
  "occurred_at" timestamptz NOT NULL DEFAULT now(),
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "nl_preferences" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "subscriber_id" uuid NOT NULL REFERENCES "nl_subscribers"("id") ON DELETE CASCADE,
  "topic_key" text NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "nl_preferences_subscriber_topic_key" UNIQUE ("subscriber_id", "topic_key"),
  CONSTRAINT "nl_preferences_topic_key_format" CHECK (
    "topic_key" ~ '^(series|circuit|type):[a-z0-9]+(-[a-z0-9]+)*$'
  ),
  CONSTRAINT "nl_preferences_topic_key_type_value" CHECK (
    "topic_key" !~ '^type:'
    OR "topic_key" IN (
      'type:date-moved', 'type:cancelled', 'type:on-sale', 'type:sale-ending',
      'type:grandstands', 'type:transport', 'type:hospitality-price'
    )
  ),
  CONSTRAINT "nl_preferences_topic_key_series_value" CHECK (
    "topic_key" !~ '^series:'
    OR "topic_key" IN (
      'series:f1', 'series:motogp', 'series:formula-e', 'series:indycar', 'series:wec'
    )
  )
);

CREATE TABLE IF NOT EXISTS "nl_tokens" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "subscriber_id" uuid NOT NULL REFERENCES "nl_subscribers"("id") ON DELETE CASCADE,
  "purpose" "nl_token_purpose" NOT NULL,
  "token_hash" text NOT NULL,
  "expires_at" timestamptz,
  "used_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS "nl_tokens_token_hash_idx"
  ON "nl_tokens" ("token_hash");

CREATE TABLE IF NOT EXISTS "nl_items" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "change_type" text NOT NULL,
  "series_key" text,
  "circuit_key" text,
  "race_key" text,
  "headline" text,
  "body" text,
  "fact_key" text,
  "fact_value" jsonb,
  "page_path" text,
  "official_source_url" text,
  "secondary_source_url" text,
  "source_checked_at" timestamptz,
  "confidence" "nl_confidence" NOT NULL,
  "status" "nl_item_status" NOT NULL DEFAULT 'candidate',
  "hold_reason" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "nl_items_change_type_value" CHECK (
    "change_type" IN (
      'date-moved', 'cancelled', 'on-sale', 'sale-ending',
      'grandstands', 'transport', 'hospitality-price'
    )
  ),
  CONSTRAINT "nl_items_series_key_format" CHECK (
    "series_key" IS NULL OR "series_key" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  ),
  CONSTRAINT "nl_items_circuit_key_format" CHECK (
    "circuit_key" IS NULL OR "circuit_key" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  ),
  CONSTRAINT "nl_items_race_key_format" CHECK (
    "race_key" IS NULL OR "race_key" ~ '^(race:)?[a-z0-9]+(-[a-z0-9]+)*$'
  )
);

CREATE TABLE IF NOT EXISTS "nl_issues" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "kind" "nl_issue_kind" NOT NULL,
  "issue_key" text NOT NULL,
  "status" "nl_issue_status" NOT NULL DEFAULT 'draft',
  "scheduled_for" timestamptz,
  "sent_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS "nl_issues_issue_key_idx"
  ON "nl_issues" ("issue_key");

CREATE TABLE IF NOT EXISTS "nl_issue_items" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "issue_id" uuid NOT NULL REFERENCES "nl_issues"("id") ON DELETE CASCADE,
  "item_id" uuid NOT NULL REFERENCES "nl_items"("id") ON DELETE CASCADE,
  "position" integer NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "nl_issue_items_issue_item_key" UNIQUE ("issue_id", "item_id")
);

CREATE TABLE IF NOT EXISTS "nl_sends" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "issue_id" uuid NOT NULL REFERENCES "nl_issues"("id") ON DELETE CASCADE,
  "subscriber_id" uuid NOT NULL REFERENCES "nl_subscribers"("id") ON DELETE CASCADE,
  "variant_hash" text,
  "slice" "nl_send_slice" NOT NULL,
  "resend_email_id" text,
  "status" "nl_send_status" NOT NULL DEFAULT 'queued',
  "sent_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "nl_sends_issue_subscriber_key" UNIQUE ("issue_id", "subscriber_id")
);

CREATE TABLE IF NOT EXISTS "nl_gate_results" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "issue_id" uuid NOT NULL REFERENCES "nl_issues"("id") ON DELETE CASCADE,
  "item_id" uuid REFERENCES "nl_items"("id") ON DELETE CASCADE,
  "gate" text NOT NULL,
  "passed" boolean NOT NULL,
  "detail" jsonb,
  "run_at" timestamptz NOT NULL DEFAULT now(),
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

-- Single-row control flags. The CHECK (id = 1) and the default id enforce one
-- row; the seed INSERT below creates it idempotently.
CREATE TABLE IF NOT EXISTS "nl_settings" (
  "id" integer PRIMARY KEY DEFAULT 1 CHECK ("id" = 1),
  "sending_enabled" boolean NOT NULL DEFAULT false,
  "dry_run_issues_remaining" integer NOT NULL DEFAULT 3,
  "daily_send_cap" integer NOT NULL DEFAULT 100,
  "canary_percent" integer NOT NULL DEFAULT 5,
  "canary_min" integer NOT NULL DEFAULT 20,
  "canary_max" integer NOT NULL DEFAULT 200,
  "canary_wait_minutes" integer NOT NULL DEFAULT 60,
  "bounce_pause_pct" numeric(5,2) NOT NULL DEFAULT 2,
  "complaint_pause_pct" numeric(5,2) NOT NULL DEFAULT 0.1,
  "complaint_stop_pct" numeric(5,2) NOT NULL DEFAULT 0.3,
  "max_alerts_per_subscriber_per_day" integer NOT NULL DEFAULT 1,
  "postal_address" text NOT NULL DEFAULT E'Richard Bankole\nPit Lane Travel\n447 Sutter St\nSte 506 - 1160\nSan Francisco, CA 94108',
  "sender_name" text NOT NULL DEFAULT 'PitLane Travel',
  "sender_address" text NOT NULL DEFAULT 'updates@notifications.pitlanetravel.com',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "nl_suppressions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" text NOT NULL,
  "reason" text NOT NULL,
  "resend_event_id" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS "nl_suppressions_lower_email_idx"
  ON "nl_suppressions" (lower("email"));

-- ---------------------------------------------------------------------------
-- Seed: the single settings row, idempotent.
-- ---------------------------------------------------------------------------

INSERT INTO "nl_settings" ("id") VALUES (1)
ON CONFLICT ("id") DO NOTHING;

-- ---------------------------------------------------------------------------
-- Append-only consent record.
-- ---------------------------------------------------------------------------

-- nl_consents is the proof-of-consent record and must never be edited or
-- deleted through the app. A BEFORE UPDATE OR DELETE trigger rejects those
-- mutations for every role, so the append-only guarantee does not depend on
-- the calling role having the right grants. (No RLS policy grants write
-- access to any nl_* table anyway.)
CREATE OR REPLACE FUNCTION "reject_nl_consents_mutation"()
RETURNS trigger
LANGUAGE plpgsql
AS $fn$
BEGIN
  RAISE EXCEPTION 'nl_consents is append-only: UPDATE and DELETE are rejected';
END;
$fn$;

CREATE OR REPLACE TRIGGER "nl_consents_append_only"
BEFORE UPDATE OR DELETE ON "nl_consents"
FOR EACH ROW EXECUTE FUNCTION "reject_nl_consents_mutation"();

-- ---------------------------------------------------------------------------
-- Row-level security: every nl_* table is locked down with zero policies, so
-- PostgREST (anon / authenticated) can neither read nor write them. All access
-- goes through server code using the service connection.
-- ---------------------------------------------------------------------------

ALTER TABLE public.nl_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nl_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nl_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nl_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nl_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nl_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nl_issue_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nl_sends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nl_gate_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nl_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nl_suppressions ENABLE ROW LEVEL SECURITY;

-- Revoke everything from the API roles. Local CI Postgres may not have the
-- anon / authenticated roles, so missing roles are ignored.
DO $$
DECLARE
  tbl text;
  role_name text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'nl_subscribers', 'nl_consents', 'nl_preferences', 'nl_tokens',
    'nl_items', 'nl_issues', 'nl_issue_items', 'nl_sends',
    'nl_gate_results', 'nl_settings', 'nl_suppressions'
  ]
  LOOP
    FOREACH role_name IN ARRAY ARRAY['anon', 'authenticated']
    LOOP
      BEGIN
        EXECUTE format('REVOKE ALL ON TABLE public.%I FROM %I', tbl, role_name);
      EXCEPTION
        WHEN undefined_object THEN NULL;
      END;
    END LOOP;
  END LOOP;
END $$;
