-- Migration day, group 4: public credit name (#117, also in #128)
-- Generated from the PR branches by the CTO (see ops/tech/migration-day.md).
-- Every statement is safe to run twice. Run it in the Supabase SQL editor.

-- ===== 20261221000000_public_credit_name.sql =====
-- How a member's name shows in public credits (activity feed, leaderboards,
-- Founding Contributors, recording and comment credits, member page).
--   first : first name only (the default, for existing members too)
--   full  : first and last name
--   alias : credit_alias, a nickname the member chooses
--   none  : no name; shown as "A community member" / "A contributor"
-- The credit itself is permanent; only the name shown changes.
-- Code reads these through to_jsonb(u), so it works before this is applied.
ALTER TABLE users ADD COLUMN IF NOT EXISTS credit_name_mode TEXT NOT NULL DEFAULT 'first';
ALTER TABLE users ADD COLUMN IF NOT EXISTS credit_alias VARCHAR(40);
DO $$ BEGIN
  ALTER TABLE users ADD CONSTRAINT users_credit_name_mode_check
    CHECK (credit_name_mode IN ('first', 'full', 'alias', 'none'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
