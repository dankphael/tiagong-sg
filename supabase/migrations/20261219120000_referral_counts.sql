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
