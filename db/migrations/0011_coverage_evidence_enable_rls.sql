-- Enable Row Level Security on public.coverage_evidence with zero policies
-- and no FORCE ROW LEVEL SECURITY, matching the PostgREST lockdown posture of
-- all other production tables (see 0010_p0_rls_enable_and_revoke_stripe_fts.sql).
--
-- Idempotent and CI-safe: guarded by to_regclass('public.coverage_evidence') IS NOT NULL,
-- and ENABLE ROW LEVEL SECURITY is a no-op if already enabled. Do not add CREATE POLICY,
-- public SELECT, or FORCE RLS.
--
-- Production deployment: must be applied manually by the database owner after
-- 0008_coverage.sql so public.coverage_evidence is never exposed via PostgREST.
--
-- Rollback (only applicable if no rows exist in public.coverage_evidence):
--   DROP TABLE IF EXISTS public.coverage_evidence;
--   DROP TYPE IF EXISTS public.coverage_review_state;
--   DROP TYPE IF EXISTS public.coverage_evidence_kind;

DO $$
BEGIN
  IF to_regclass('public.coverage_evidence') IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.coverage_evidence ENABLE ROW LEVEL SECURITY';
  END IF;
END $$;
