-- Weekly-issue run state (NL-13 canary/dry-run). Adds three nullable columns
-- to nl_issues so the weekly job can hold an issue (hold_reason), store a dry
-- run's rendered output and gate report (dry_run_report) and record the
-- canary_wait resumption time (resume_after).
--
-- Additive and idempotent: each ADD COLUMN is guarded with IF NOT EXISTS. RLS
-- is already enabled on nl_issues by 0012_newsletter_phase1.sql and is not
-- re-applied here.

ALTER TABLE public.nl_issues
  ADD COLUMN IF NOT EXISTS "hold_reason" text;

ALTER TABLE public.nl_issues
  ADD COLUMN IF NOT EXISTS "dry_run_report" jsonb;

ALTER TABLE public.nl_issues
  ADD COLUMN IF NOT EXISTS "resume_after" timestamptz;
