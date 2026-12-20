-- Migration day, group 2: account and safety (#37, #36, #54, #65)
-- Generated from the PR branches by the CTO (see ops/tech/migration-day.md).
-- Every statement is safe to run twice. Run it in the Supabase SQL editor.

-- ===== 20261219110000_push_subscriptions_rls.sql =====
-- Close push_subscriptions to Supabase's public API.
--
-- Every other table has row-level security on with no policies, so only the
-- server (DATABASE_URL, the table owner) can read or write it. The App
-- Phase 1 migration created push_subscriptions without it, which would let
-- anyone holding the project's public "anon" key read each device's push
-- address and keys, and so send notifications to members. No rows existed
-- when this was found (2026-12-19). The site itself is unaffected: it
-- connects as the table owner, which row-level security does not restrict.

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

-- ===== 20261219120000_referral_counts.sql =====
-- Private referral count (owner decision 2026-12-19; spec in
-- ops/marketing/channels.md). One row per Singapore day per link label
-- (ig, fb, tiktok, ...): how many visits arrived with ?from=<label>, and how
-- many of those signed up in the same browser tab. Totals only: no user,
-- IP, cookie or device column, by design.
--
-- Row-level security on with no policies: only the server (DATABASE_URL)
-- can read or write it, not the public Supabase API.

BEGIN;

CREATE TABLE IF NOT EXISTS referral_daily (
  day DATE NOT NULL,
  label VARCHAR(20) NOT NULL,
  visits INT NOT NULL DEFAULT 0,
  signups INT NOT NULL DEFAULT 0,
  PRIMARY KEY (day, label)
);
ALTER TABLE referral_daily ENABLE ROW LEVEL SECURITY;

COMMIT;

-- Weekly totals for the GM's status note:
--   SELECT label, SUM(visits) AS visits, SUM(signups) AS signups
--     FROM referral_daily WHERE day > CURRENT_DATE - 7
--    GROUP BY label ORDER BY visits DESC;

-- ===== 20261220000000_reviewer_on_delete.sql =====
-- Let a member delete their account (Google Play requirement) even if they
-- reviewed other people's contributions as a custodian. Today
-- contributions.reviewer_id has no ON DELETE rule, so deleting such a member
-- fails. The review decision stays; only who made it is cleared.

BEGIN;
ALTER TABLE contributions DROP CONSTRAINT IF EXISTS contributions_reviewer_id_fkey;
ALTER TABLE contributions
  ADD CONSTRAINT contributions_reviewer_id_fkey
  FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE SET NULL;
COMMIT;

-- ===== 20261220010000_birth_month_year.sql =====
-- Neutral age screen (Google Play Families policy; owner decision via the GM,
-- 2026-12-20). We keep the birth month and year only, never the day.
-- Members who joined earlier are asked once on their next visit; until then
-- the site treats their age as unknown (falling back to the old `age` field
-- where they typed one).

BEGIN;
ALTER TABLE users ADD COLUMN IF NOT EXISTS birth_year SMALLINT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS birth_month SMALLINT
  CHECK (birth_month BETWEEN 1 AND 12);
COMMIT;
