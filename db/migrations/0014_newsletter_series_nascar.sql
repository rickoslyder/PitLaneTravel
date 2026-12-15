-- Newsletter: allow NASCAR as a followable series topic ("series:nascar").
--
-- The series CHECK on nl_preferences listed the original five series, so a
-- saved "series:nascar" preference would be refused. This drops that one
-- constraint and adds it back with the sixth series. Existing rows stay valid
-- because the new list only adds a value.
--
-- Idempotent: DROP CONSTRAINT IF EXISTS then ADD, so running it twice leaves
-- the same constraint. Authored for review; it is applied by the normal
-- migration run, never by hand against a shared database.

ALTER TABLE public.nl_preferences
  DROP CONSTRAINT IF EXISTS "nl_preferences_topic_key_series_value";

ALTER TABLE public.nl_preferences
  ADD CONSTRAINT "nl_preferences_topic_key_series_value" CHECK (
    "topic_key" !~ '^series:'
    OR "topic_key" IN (
      'series:f1', 'series:motogp', 'series:formula-e', 'series:indycar', 'series:wec', 'series:nascar'
    )
  );
